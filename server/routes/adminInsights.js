import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Comment from '../models/Comment.js';
import Community from '../models/Community.js';
import Flag from '../models/Flag.js';
import AuditLog from '../models/AuditLog.js';
import { recordAudit } from '../utils/audit.js';

// Mounted behind the parent admin router's authentication and role middleware.
const router = express.Router();
const ZONE = 'Asia/Kolkata';
const DAY = 86400000;
const OFFSET = 19800000;
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const demoEmail = /@demo\.askdev\.local$/;

function contributionStages(since) {
  return ['questions', 'answers', 'comments'].flatMap((collection) => [
    { $lookup: {
      from: collection, let: { userId: '$_id' }, as: `${collection}Summary`,
      pipeline: [
        { $match: { $expr: { $eq: ['$authorId', '$$userId'] }, ...(since ? { createdAt: { $gte: since } } : {}) } },
        { $group: { _id: null, count: { $sum: 1 }, latest: { $max: '$createdAt' } } },
      ],
    } },
    { $set: {
      [`${collection}Count`]: { $ifNull: [{ $arrayElemAt: [`$${collection}Summary.count`, 0] }, 0] },
      [`${collection}Latest`]: { $arrayElemAt: [`$${collection}Summary.latest`, 0] },
    } },
  ]).concat([
    { $set: {
      contributions: { $add: ['$questionsCount', '$answersCount', '$commentsCount'] },
      lastContributionAt: { $max: ['$questionsLatest', '$answersLatest', '$commentsLatest'] },
    } },
    { $project: { name: 1, email: 1, role: 1, reputation: 1, avatarUrl: 1, isSuspended: 1, suspendedReason: 1, createdAt: 1,
      questionsCount: 1, answersCount: 1, commentsCount: 1, contributions: 1, lastContributionAt: 1 } },
  ]);
}

router.get('/analytics', async (req, res) => {
  try {
    const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const now = new Date();
    const today = new Date(Math.floor((now.getTime() + OFFSET) / DAY) * DAY - OFFSET);
    const start = new Date(today.getTime() - (days - 1) * DAY);
    const previousStart = new Date(start.getTime() - days * DAY);
    const range = { $gte: start, $lte: now };
    const activityModels = [Question, Answer, Comment];
    const dailyPipeline = [
      { $match: { createdAt: range } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: ZONE } }, count: { $sum: 1 } } },
    ];
    const [totals, dailyGroups, previous, activeGroups, hoursGroups, tags, types, reportStatuses, leaders, recent, demoUsers, demoPosts] = await Promise.all([
      Promise.all([User.countDocuments(), Question.countDocuments(), Community.countDocuments(), Flag.countDocuments({ status: 'pending' })]),
      Promise.all([...activityModels, User].map((Model) => Model.aggregate(dailyPipeline))),
      Promise.all([...activityModels, User].map((Model) => Model.countDocuments({ createdAt: { $gte: previousStart, $lt: start } }))),
      Promise.all(activityModels.map((Model) => Model.distinct('authorId', { createdAt: range }))),
      Promise.all(activityModels.map((Model) => Model.aggregate([
        { $match: { createdAt: range } },
        { $group: { _id: { $hour: { date: '$createdAt', timezone: ZONE } }, count: { $sum: 1 } } },
      ]))),
      Question.aggregate([
        { $match: { createdAt: range } }, { $project: { tags: { $setUnion: ['$tags', []] } } },
        { $unwind: '$tags' }, { $match: { tags: { $ne: 'demo' } } },
        { $group: { _id: '$tags', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }, { $limit: 7 },
      ]),
      Question.aggregate([{ $match: { createdAt: range } }, { $group: { _id: '$postType', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Flag.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.aggregate([...contributionStages(start), { $match: { contributions: { $gt: 0 } } }, { $sort: { contributions: -1, _id: 1 } }, { $limit: 5 }]),
      Question.find({ createdAt: range }).sort({ createdAt: -1, _id: -1 }).limit(5).select('title slug postType createdAt tags').populate('authorId', 'name').lean(),
      User.countDocuments({ email: demoEmail }), Question.countDocuments({ tags: 'demo' }),
    ]);
    const keys = ['posts', 'answers', 'comments', 'signups'];
    const maps = dailyGroups.map((group) => new Map(group.map((row) => [row._id, row.count])));
    const daily = Array.from({ length: days }, (_, index) => {
      const date = new Date(start.getTime() + index * DAY + OFFSET).toISOString().slice(0, 10);
      return { date, ...Object.fromEntries(keys.map((key, i) => [key, maps[i].get(date) || 0])) };
    });
    const period = Object.fromEntries(keys.map((key, i) => [key, {
      current: daily.reduce((sum, row) => sum + row[key], 0), previous: previous[i],
    }]));
    const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, count: hoursGroups.reduce((sum, group) => sum + (group.find((r) => r._id === hour)?.count || 0), 0) }));
    res.json({
      days, timezone: ZONE, generatedAt: now, start, end: now,
      totals: { users: totals[0], posts: totals[1], communities: totals[2], pendingReports: totals[3] },
      period, activeContributors: new Set(activeGroups.flat().map(String)).size,
      daily, hours, tags: tags.map((t) => ({ name: t._id, count: t.count })),
      postTypes: types.map((t) => ({ name: t._id, count: t.count })),
      reports: Object.fromEntries(['pending', 'resolved', 'dismissed'].map((key) => [key, reportStatuses.find((r) => r._id === key)?.count || 0])),
      topContributors: leaders, recentPosts: recent,
      demo: { users: demoUsers, posts: demoPosts },
    });
  } catch (error) {
    console.error('[Admin analytics]', error);
    res.status(500).json({ error: 'Could not load analytics. Please retry.' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 15));
    const search = String(req.query.search || '').trim().slice(0, 100);
    const role = String(req.query.role || 'all');
    const status = String(req.query.status || 'all');
    const match = {};
    if (search) match.$or = ['name', 'email'].map((field) => ({ [field]: { $regex: escapeRegex(search), $options: 'i' } }));
    if (['admin', 'moderator', 'user'].includes(role)) match.role = role;
    if (status === 'suspended') match.isSuspended = true;
    else if (status === 'active') match.isSuspended = { $ne: true };
    const sort = req.query.sort === 'reputation' ? { reputation: -1, _id: 1 }
      : req.query.sort === 'contributions' ? { contributions: -1, _id: 1 } : { createdAt: -1, _id: -1 };
    const [users, total] = await Promise.all([
      User.aggregate([{ $match: match }, ...contributionStages(), { $sort: sort }, { $skip: (page - 1) * limit }, { $limit: limit }]),
      User.countDocuments(match),
    ]);
    res.json({ users, pagination: { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) {
    console.error('[Admin users]', error);
    res.status(500).json({ error: 'Could not load users. Please retry.' });
  }
});

// PATCH /api/admin/users/:id/role - Safely toggle user <-> moderator role
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    if (String(id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot change your own admin role' });
    }
    if (!['user', 'moderator'].includes(role)) {
      return res.status(400).json({ error: 'Role must be user or moderator' });
    }

    const target = await User.findById(id).select('-passwordHash -__v');
    if (!target) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (target.role === 'admin') {
      return res.status(403).json({ error: 'Admin roles cannot be modified here' });
    }

    const previousRole = target.role;
    target.role = role;
    await target.save();

    await recordAudit({
      adminId: req.user._id,
      action: 'update_user_role',
      targetType: 'User',
      targetId: target._id,
      summary: `Changed ${target.name} role from ${previousRole} to ${role}`,
      metadata: { previousRole, nextRole: role },
    });

    res.json({ message: `Updated role to ${role}`, user: target });
  } catch (error) {
    console.error('[Admin PATCH /users/:id/role] Error:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// PATCH /api/admin/users/:id/status - Suspend or restore non-admin accounts
router.patch('/users/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isSuspended, reason = '' } = req.body;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    if (String(id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot suspend your own account' });
    }
    if (typeof isSuspended !== 'boolean') {
      return res.status(400).json({ error: 'isSuspended boolean is required' });
    }

    const target = await User.findById(id).select('-passwordHash -__v');
    if (!target) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (target.role === 'admin') {
      return res.status(403).json({ error: 'Admin accounts cannot be suspended' });
    }

    target.isSuspended = isSuspended;
    target.suspendedReason = isSuspended ? String(reason).trim().slice(0, 300) : '';
    await target.save();

    await recordAudit({
      adminId: req.user._id,
      action: isSuspended ? 'suspend_user' : 'unsuspend_user',
      targetType: 'User',
      targetId: target._id,
      summary: `${isSuspended ? 'Suspended' : 'Restored'} user ${target.name} (${target.email})`,
      metadata: { isSuspended, reason: target.suspendedReason },
    });

    res.json({
      message: isSuspended ? 'User account suspended' : 'User account restored',
      user: target,
    });
  } catch (error) {
    console.error('[Admin PATCH /users/:id/status] Error:', error);
    res.status(500).json({ error: 'Failed to update account status' });
  }
});

// GET /api/admin/questions/:id - Full post inspection for the admin drawer
router.get('/questions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const question = await Question.findById(id)
      .populate('authorId', 'name email avatarUrl role reputation isSuspended')
      .populate('communityId', 'name slug baseColor')
      .lean();

    if (!question) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const answers = await Answer.find({ questionId: question._id })
      .sort({ isAccepted: -1, voteScore: -1, createdAt: 1 })
      .populate('authorId', 'name email avatarUrl role')
      .lean();

    const answerIds = answers.map((a) => a._id);
    const [comments, flags] = await Promise.all([
      Comment.find({ targetType: 'Question', targetId: question._id })
        .sort({ createdAt: 1 })
        .populate('authorId', 'name avatarUrl role')
        .lean(),
      Flag.find({
        $or: [
          { targetType: 'Question', targetId: question._id },
          { targetType: 'Answer', targetId: { $in: answerIds } },
        ],
      })
        .sort({ createdAt: -1 })
        .populate('reportedBy', 'name email')
        .lean(),
    ]);

    res.json({ question, answers, comments, flags });
  } catch (error) {
    console.error('[Admin GET /questions/:id] Error:', error);
    res.status(500).json({ error: 'Failed to inspect post details' });
  }
});

// GET /api/admin/audit-logs - Paginated admin moderation & governance timeline
router.get('/audit-logs', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('adminId', 'name email role')
        .lean(),
      AuditLog.countDocuments(),
    ]);

    res.json({
      logs,
      pagination: {
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error('[Admin GET /audit-logs] Error:', error);
    res.status(500).json({ error: 'Failed to load audit logs' });
  }
});

router.get('/communities', async (req, res) => {
  try {
    const communities = await Community.aggregate([
      { $lookup: { from: 'questions', let: { communityId: '$_id' }, as: 'postSummary', pipeline: [
        { $match: { $expr: { $eq: ['$communityId', '$$communityId'] } } },
        { $group: { _id: null, count: { $sum: 1 }, latest: { $max: '$createdAt' } } },
      ] } },
      { $lookup: { from: 'users', localField: 'creatorId', foreignField: '_id', as: 'creator', pipeline: [{ $project: { name: 1 } }] } },
      { $project: { name: 1, slug: 1, description: 1, topics: 1, createdAt: 1, baseColor: 1,
        membersCount: { $size: { $ifNull: ['$members', []] } },
        postCount: { $ifNull: [{ $arrayElemAt: ['$postSummary.count', 0] }, 0] },
        lastPostAt: { $arrayElemAt: ['$postSummary.latest', 0] }, creator: { $arrayElemAt: ['$creator', 0] } } },
      { $sort: { postCount: -1, _id: 1 } },
    ]);
    res.json({ communities });
  } catch (error) {
    console.error('[Admin communities]', error);
    res.status(500).json({ error: 'Could not load communities. Please retry.' });
  }
});

export default router;
