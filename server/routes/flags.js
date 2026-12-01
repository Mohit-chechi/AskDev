import express from 'express';
import mongoose from 'mongoose';
import Flag from '../models/Flag.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';

const router = express.Router();

// POST /api/flags - Submit a content report
router.post('/', async (req, res) => {
  try {
    const { targetType, targetId, reason, details } = req.body;

    if (!['Question', 'Answer'].includes(targetType)) {
      return res.status(400).json({ error: 'targetType must be Question or Answer' });
    }
    if (!['spam', 'harassment', 'inappropriate', 'duplicate', 'other'].includes(reason)) {
      return res.status(400).json({ error: 'Invalid flag reason' });
    }
    if (!targetId) {
      return res.status(400).json({ error: 'targetId is required' });
    }
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ error: 'Invalid targetId format' });
    }

    const TargetModel = targetType === 'Question' ? Question : Answer;
    const target = await TargetModel.findById(targetId);
    if (!target) {
      return res.status(404).json({ error: `${targetType} not found` });
    }

    const flag = await Flag.create({
      targetType,
      targetId,
      reportedBy: req.user._id,
      reason,
      details: details ? String(details).trim() : '',
      status: 'pending'
    });

    res.status(201).json({
      message: 'Report submitted for review',
      flag
    });
  } catch (error) {
    console.error('[Flags POST /] Error:', error);
    res.status(500).json({ error: 'Failed to submit flag' });
  }
});

export default router;
