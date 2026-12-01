import express from 'express';
import Question from '../models/Question.js';

const router = express.Router();

// GET /api/tags - Aggregates tags with question counts
router.get('/', async (req, res) => {
  try {
    const rawLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 200) : 100;
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    const pipeline = [{ $unwind: '$tags' }];
    if (rawQuery) {
      const escaped = rawQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\    const tags = await Question.aggregate([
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
    ]);');
      pipeline.push({ $match: { tags: { $regex: escaped, $options: 'i' } } });
    }
    pipeline.push(
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: limit },
      { $project: { _id: 0, tag: '$_id', count: 1 } }
    );

    const tags = await Question.aggregate(pipeline);

    res.json({ tags });
  } catch (error) {
    console.error('[Tags GET /] Error:', error);
    res.status(500).json({ error: 'Failed to aggregate tags' });
  }
});

export default router;
