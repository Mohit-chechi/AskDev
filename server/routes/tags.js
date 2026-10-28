import express from 'express';
import Question from '../models/Question.js';

const router = express.Router();

// GET /api/tags - Aggregates tags with question counts
router.get('/', async (req, res) => {
  try {
    const tags = await Question.aggregate([
      { $unwind: '$tags' },
      {
        $group: {
          _id: '$tags',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1, _id: 1 } },
      {
        $project: {
          _id: 0,
          tag: '$_id',
          count: 1
        }
      }
    ]);

    res.json({ tags });
  } catch (error) {
    console.error('[Tags GET /] Error:', error);
    res.status(500).json({ error: 'Failed to aggregate tags' });
  }
});

export default router;
