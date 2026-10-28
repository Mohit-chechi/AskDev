import express from 'express';
import User from '../models/User.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';

const router = express.Router();

// GET /api/users/me - Current demo user
router.get('/me', (req, res) => {
  res.json({
    user: req.user
  });
});

// GET /api/users/:id/profile - Public user profile with their questions and answers
router.get('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-__v');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [questions, answers] = await Promise.all([
      Question.find({ authorId: user._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('title slug voteScore answerCount createdAt tags')
        .lean(),
      Answer.find({ authorId: user._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('questionId', 'title slug')
        .lean()
    ]);

    res.json({
      user,
      questions,
      answers
    });
  } catch (error) {
    console.error('[Users GET /:id/profile] Error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

export default router;
