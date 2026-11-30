import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Vote from '../models/Vote.js';
import Comment from '../models/Comment.js';
import Bookmark from '../models/Bookmark.js';
import Repost from '../models/Repost.js';
import Notification from '../models/Notification.js';
import Community from '../models/Community.js';
import Flag from '../models/Flag.js';
import { REPUTATION_RULES } from '../constants/reputation.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { recordAudit } from '../utils/audit.js';
import insightsRouter from './adminInsights.js';

const router = express.Router();

// Protect all admin routes with JWT authentication + admin role enforcement
router.use(requireAuth, requireAdmin);
router.use(insightsRouter);

async function cascadeDeleteQuestion(questionId) {
  const answers = await Answer.find({ questionId }).select('_id');
  const answerIds = answers.map((a) => a._id);

  await Promise.all([
    Vote.deleteMany({ targetType: 'Question', targetId: questionId }),
    Vote.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } }),
    Comment.deleteMany({ targetType: 'Question', targetId: questionId }),
    Comment.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } }),
    Bookmark.deleteMany({ questionId }),
    Repost.deleteMany({ questionId }),
    Answer.deleteMany({ questionId }),
    Notification.deleteMany({ refId: { $in: [questionId, ...answerIds] } }),
    Flag.updateMany(
      { targetId: { $in: [questionId, ...answerIds] }, status: 'pending' },
      { $set: { status: 'resolved' } }
    ),
    Question.deleteOne({ _id: questionId }),
  ]);
}

async function cascadeDeleteAnswer(answer) {
  const question = await Question.findById(answer.questionId);
  if (answer.isAccepted && question) {
    await Promise.all([
      Question.updateOne({ _id: question._id }, { $set: { acceptedAnswerId: null } }),
      User.updateOne({ _id: answer.authorId }, { $inc: { reputation: -REPUTATION_RULES.ACCEPT_ANSWER_AUTHOR } }),
      User.updateOne({ _id: question.authorId }, { $inc: { reputation: -REPUTATION_RULES.ACCEPT_ANSWER_ASKER } }),
    ]);
  }
  if (question) {
    await Question.updateOne({ _id: question._id }, { $inc: { answerCount: -1 } });
  }
  await Promise.all([
    Vote.deleteMany({ targetType: 'Answer', targetId: answer._id }),
    Comment.deleteMany({ targetType: 'Answer', targetId: answer._id }),
    Flag.updateMany({ targetId: answer._id, status: 'pending' }, { $set: { status: 'resolved' } }),
    Answer.deleteOne({ _id: answer._id }),
  ]);
}

// GET /api/admin/stats - Real overview counts
router.get('/stats', async (req, res) => {
  try {
    const [users, questions, answers, communities, pendingFlags, totalFlags] = await Promise.all([
      User.countDocuments(),
      Question.countDocuments(),
      Answer.countDocuments(),
      Community.countDocuments(),
      Flag.countDocuments({ status: 'pending' }),
      Flag.countDocuments(),
    ]);

    res.json({
      stats: {
        users,
        questions,
        answers,
        communities,
        pendingFlags,
        totalFlags,
      },
    });
  } catch (error) {
    console.error('[Admin GET /stats] Error:', error);
    res.status(500).json({ error: 'Failed to load admin overview stats' });
  }
});

// GET /api/admin/questions - List posts for moderation
router.get('/questions', async (req, res) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const query = {};
    if (search.trim()) {
      query.$text = { $search: search.trim() };
    }

    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 20));
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const skip = (pageNum - 1) * limitNum;

    const [questions, total] = await Promise.all([
      Question.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('authorId', 'name email role')
        .populate('communityId', 'name slug')
        .lean(),
      Question.countDocuments(query),
    ]);

    const questionIds = questions.map((q) => q._id);
    const flagCounts = await Flag.aggregate([
      { $match: { targetType: 'Question', targetId: { $in: questionIds }, status: 'pending' } },
      { $group: { _id: '$targetId', count: { $sum: 1 } } },
    ]);
    const flagMap = new Map(flagCounts.map((f) => [String(f._id), f.count]));

    const enriched = questions.map((q) => ({
      ...q,
      pendingFlagCount: flagMap.get(String(q._id)) || 0,
    }));

    res.json({
      questions: enriched,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    console.error('[Admin GET /questions] Error:', error);
    res.status(500).json({ error: 'Failed to fetch posts for moderation' });
  }
});

// DELETE /api/admin/questions/:id - Admin removes a post with full cascade
router.delete('/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Post not found' });
    }

    await cascadeDeleteQuestion(question._id);
    await recordAudit({
      adminId: req.user._id,
      action: 'remove_post',
      targetType: 'Question',
      targetId: question._id,
      summary: `Removed post "${question.title}"`,
    });
    res.json({ message: 'Post removed and related flags resolved' });
  } catch (error) {
    console.error('[Admin DELETE /questions/:id] Error:', error);
    res.status(500).json({ error: 'Failed to remove post' });
  }
});

// GET /api/admin/flags - List reported items with hydrated target info
router.get('/flags', async (req, res) => {
  try {
    const { status = 'all' } = req.query;
    const query = {};
    if (['pending', 'resolved', 'dismissed'].includes(status)) {
      query.status = status;
    }

    const flags = await Flag.find(query)
      .sort({ status: 1, createdAt: -1 }) // pending sorts alphabetically near 'resolved', handle explicit order below
      .populate('reportedBy', 'name email role')
      .lean();

    // Sort pending first, then newest
    flags.sort((a, b) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const questionIds = flags.filter((f) => f.targetType === 'Question').map((f) => f.targetId);
    const answerIds = flags.filter((f) => f.targetType === 'Answer').map((f) => f.targetId);

    const [questions, answers] = await Promise.all([
      Question.find({ _id: { $in: questionIds } })
        .select('title slug body authorId postType createdAt')
        .populate('authorId', 'name email')
        .lean(),
      Answer.find({ _id: { $in: answerIds } })
        .select('body questionId authorId createdAt')
        .populate('authorId', 'name email')
        .populate('questionId', 'title slug')
        .lean(),
    ]);

    const qMap = new Map(questions.map((q) => [String(q._id), q]));
    const aMap = new Map(answers.map((a) => [String(a._id), a]));

    const hydrated = flags.map((f) => {
      const key = String(f.targetId);
      const targetDoc = f.targetType === 'Question' ? qMap.get(key) : aMap.get(key);
      return {
        ...f,
        target: targetDoc || null,
      };
    });

    res.json({ flags: hydrated });
  } catch (error) {
    console.error('[Admin GET /flags] Error:', error);
    res.status(500).json({ error: 'Failed to load reports' });
  }
});

// PATCH /api/admin/flags/:id - Dismiss, resolve, or remove reported target post/answer
router.patch('/flags/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid flag ID' });
    }
    if (!['dismiss', 'resolve', 'remove_target'].includes(action)) {
      return res.status(400).json({ error: 'action must be dismiss, resolve, or remove_target' });
    }

    const flag = await Flag.findById(id);
    if (!flag) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (action === 'dismiss') {
      flag.status = 'dismissed';
      await flag.save();
      await recordAudit({
        adminId: req.user._id,
        action: 'dismiss_flag',
        targetType: 'Flag',
        targetId: flag._id,
        summary: `Dismissed ${flag.reason} report on ${flag.targetType}`,
      });
      return res.json({ message: 'Report dismissed', flag });
    }

    if (action === 'resolve') {
      flag.status = 'resolved';
      await flag.save();
      await recordAudit({
        adminId: req.user._id,
        action: 'resolve_flag',
        targetType: 'Flag',
        targetId: flag._id,
        summary: `Marked ${flag.reason} report on ${flag.targetType} resolved`,
      });
      return res.json({ message: 'Report marked resolved', flag });
    }

    // action === 'remove_target'
    let removedSummary = `Removed reported ${flag.targetType.toLowerCase()}`;
    if (flag.targetType === 'Question') {
      const targetQ = await Question.findById(flag.targetId);
      if (targetQ) {
        removedSummary = `Removed reported post "${targetQ.title}"`;
        await cascadeDeleteQuestion(targetQ._id);
      }
    } else if (flag.targetType === 'Answer') {
      const targetA = await Answer.findById(flag.targetId);
      if (targetA) {
        removedSummary = `Removed reported answer (${String(targetA._id).slice(-6)})`;
        await cascadeDeleteAnswer(targetA);
      }
    }

    await Flag.updateMany({ targetId: flag.targetId }, { $set: { status: 'resolved' } });
    const updatedFlag = await Flag.findById(flag._id);
    await recordAudit({
      adminId: req.user._id,
      action: flag.targetType === 'Answer' ? 'remove_answer' : 'remove_post',
      targetType: flag.targetType,
      targetId: flag.targetId,
      summary: removedSummary,
      metadata: { flagId: flag._id, reason: flag.reason },
    });

    res.json({
      message: `Reported ${flag.targetType.toLowerCase()} removed and report resolved`,
      flag: updatedFlag,
    });
  } catch (error) {
    console.error('[Admin PATCH /flags/:id] Error:', error);
    res.status(500).json({ error: 'Failed to process moderation action' });
  }
});

export default router;
