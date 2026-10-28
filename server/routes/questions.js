import express from 'express';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Vote from '../models/Vote.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';
import { generateUniqueSlug } from '../utils/slug.js';
import { mutationLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// GET /api/questions - List, search, filter by tag, and sort
router.get('/', async (req, res) => {
  try {
    const { search, tag, sort = 'newest', page = 1, limit = 10 } = req.query;

    const query = {};
    let projection = null;
    let sortOption = { createdAt: -1 };

    // Tag filtering
    if (tag && tag.trim()) {
      query.tags = tag.trim().toLowerCase();
    }

    // Unanswered filter
    if (sort === 'unanswered') {
      query.answerCount = 0;
      sortOption = { createdAt: -1 };
    } else if (sort === 'votes') {
      sortOption = { voteScore: -1, createdAt: -1 };
    } else if (sort === 'active') {
      sortOption = { updatedAt: -1, createdAt: -1 };
    } else if (sort === 'newest') {
      sortOption = { createdAt: -1 };
    }

    // Full-text stemmed search
    if (search && search.trim()) {
      query.$text = { $search: search.trim() };
      projection = { score: { $meta: 'textScore' } };
      sortOption = { score: { $meta: 'textScore' }, createdAt: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [questions, total] = await Promise.all([
      Question.find(query, projection)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .populate('authorId', 'name avatarUrl reputation role')
        .lean(),
      Question.countDocuments(query)
    ]);

    res.json({
      questions,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1
      }
    });
  } catch (error) {
    console.error('[Questions GET /] Error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// POST /api/questions - Create new question
router.post('/', mutationLimiter, async (req, res) => {
  try {
    const { title, body, tags } = req.body;

    if (!title || title.trim().length < 5 || title.trim().length > 150) {
      return res.status(400).json({ error: 'Title must be between 5 and 150 characters' });
    }
    if (!body || body.trim().length < 10) {
      return res.status(400).json({ error: 'Body must be at least 10 characters' });
    }

    let parsedTags = [];
    if (Array.isArray(tags)) {
      parsedTags = tags.map(t => String(t).trim().toLowerCase()).filter(Boolean);
    } else if (typeof tags === 'string') {
      parsedTags = tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    }
    parsedTags = [...new Set(parsedTags)].slice(0, 5);

    const slug = await generateUniqueSlug(title);

    const question = await Question.create({
      authorId: req.user._id,
      title: title.trim(),
      slug,
      body: body.trim(),
      tags: parsedTags,
      voteScore: 0,
      answerCount: 0,
      viewCount: 0,
      status: 'open'
    });

    await question.populate('authorId', 'name avatarUrl reputation role');

    res.status(201).json({ question });
  } catch (error) {
    console.error('[Questions POST /] Error:', error);
    res.status(500).json({ error: 'Failed to create question' });
  }
});

// GET /api/questions/:slug - Question detail with answers, comments, and myVote
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const questionDoc = await Question.findOne({ slug })
      .populate('authorId', 'name avatarUrl reputation role')
      .lean();

    if (!questionDoc) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Increment viewCount asynchronously
    await Question.updateOne({ _id: questionDoc._id }, { $inc: { viewCount: 1 } });
    questionDoc.viewCount += 1;

    // Fetch user's vote on this question
    const qVote = await Vote.findOne({
      userId: req.user._id,
      targetType: 'Question',
      targetId: questionDoc._id
    }).lean();
    questionDoc.myVote = qVote ? qVote.value : 0;

    // Fetch question comments
    const questionComments = await Comment.find({
      targetType: 'Question',
      targetId: questionDoc._id
    })
      .sort({ createdAt: 1 })
      .populate('authorId', 'name avatarUrl reputation role')
      .lean();

    // Fetch answers sorted: accepted first, then highest voteScore, then oldest
    const answers = await Answer.find({ questionId: questionDoc._id })
      .sort({ isAccepted: -1, voteScore: -1, createdAt: 1 })
      .populate('authorId', 'name avatarUrl reputation role')
      .lean();

    const answerIds = answers.map(a => a._id);

    // Fetch user votes and comments on answers in parallel
    const [answerVotes, answerComments] = await Promise.all([
      Vote.find({
        userId: req.user._id,
        targetType: 'Answer',
        targetId: { $in: answerIds }
      }).lean(),
      Comment.find({
        targetType: 'Answer',
        targetId: { $in: answerIds }
      })
        .sort({ createdAt: 1 })
        .populate('authorId', 'name avatarUrl reputation role')
        .lean()
    ]);

    const voteMap = new Map();
    answerVotes.forEach(v => voteMap.set(String(v.targetId), v.value));

    const commentsMap = new Map();
    answerIds.forEach(id => commentsMap.set(String(id), []));
    answerComments.forEach(c => {
      const aId = String(c.targetId);
      if (commentsMap.has(aId)) {
        commentsMap.get(aId).push(c);
      }
    });

    const enrichedAnswers = answers.map(ans => ({
      ...ans,
      myVote: voteMap.get(String(ans._id)) || 0,
      comments: commentsMap.get(String(ans._id)) || []
    }));

    res.json({
      question: questionDoc,
      answers: enrichedAnswers,
      comments: questionComments
    });
  } catch (error) {
    console.error('[Questions GET /:slug] Error:', error);
    res.status(500).json({ error: 'Failed to retrieve question detail' });
  }
});

// PUT /api/questions/:id - Edit own question
router.put('/:id', mutationLimiter, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, body, tags } = req.body;

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (!question.authorId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden: You can only edit your own questions' });
    }

    if (title && (title.trim().length < 5 || title.trim().length > 150)) {
      return res.status(400).json({ error: 'Title must be between 5 and 150 characters' });
    }
    if (body && body.trim().length < 10) {
      return res.status(400).json({ error: 'Body must be at least 10 characters' });
    }

    if (title && title.trim() !== question.title) {
      question.title = title.trim();
      question.slug = await generateUniqueSlug(title.trim());
    }
    if (body) {
      question.body = body.trim();
    }
    if (tags !== undefined) {
      let parsedTags = [];
      if (Array.isArray(tags)) {
        parsedTags = tags.map(t => String(t).trim().toLowerCase()).filter(Boolean);
      } else if (typeof tags === 'string') {
        parsedTags = tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
      }
      question.tags = [...new Set(parsedTags)].slice(0, 5);
    }

    await question.save();
    await question.populate('authorId', 'name avatarUrl reputation role');

    res.json({ question });
  } catch (error) {
    console.error('[Questions PUT /:id] Error:', error);
    res.status(500).json({ error: 'Failed to update question' });
  }
});

// DELETE /api/questions/:id - Delete own question with full cascading cleanup
router.delete('/:id', mutationLimiter, async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (!question.authorId.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: You can only delete your own questions' });
    }

    const answers = await Answer.find({ questionId: question._id }).select('_id');
    const answerIds = answers.map(a => a._id);

    // Cascading cleanups
    await Promise.all([
      // Delete votes for question and all child answers
      Vote.deleteMany({ targetType: 'Question', targetId: question._id }),
      Vote.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } }),
      // Delete comments for question and all child answers
      Comment.deleteMany({ targetType: 'Question', targetId: question._id }),
      Comment.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } }),
      // Delete child answers
      Answer.deleteMany({ questionId: question._id }),
      // Delete notifications referencing question or child answers
      Notification.deleteMany({ refId: { $in: [question._id, ...answerIds] } }),
      // Delete question itself
      Question.deleteOne({ _id: question._id })
    ]);

    res.json({ message: 'Question and all associated data deleted successfully' });
  } catch (error) {
    console.error('[Questions DELETE /:id] Error:', error);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

export default router;
