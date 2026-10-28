import express from 'express';
import Vote from '../models/Vote.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import User from '../models/User.js';
import { mutationLimiter } from '../middleware/rateLimiter.js';
import { REPUTATION_RULES } from '../constants/reputation.js';

const router = express.Router();

// Calculate reputation deltas
function getAuthorRepDelta(targetType, oldVal, newVal) {
  // oldVal: null, 1, or -1
  // newVal: 0 (withdrawn), 1 (up), or -1 (down)
  const isQuestion = targetType === 'Question';
  const upAward = isQuestion ? REPUTATION_RULES.QUESTION_UPVOTE_AUTHOR : REPUTATION_RULES.ANSWER_UPVOTE_AUTHOR;
  const downPenalty = REPUTATION_RULES.DOWNVOTE_AUTHOR; // -2

  if (oldVal === null) {
    // New vote
    return newVal === 1 ? upAward : downPenalty;
  }
  if (newVal === 0) {
    // Withdraw vote
    return oldVal === 1 ? -upAward : -downPenalty;
  }
  // Flip vote
  if (oldVal === 1 && newVal === -1) {
    // up -> down: reverse up, add down
    return -upAward + downPenalty;
  }
  if (oldVal === -1 && newVal === 1) {
    // down -> up: reverse down, add up
    return -downPenalty + upAward;
  }
  return 0;
}

function getVoterRepDelta(oldVal, newVal) {
  // Voter gets -1 on downvote, restores +1 when withdrawing downvote or flipping to upvote
  if (oldVal === null) {
    return newVal === -1 ? REPUTATION_RULES.DOWNVOTE_VOTER : 0;
  }
  if (newVal === 0) {
    return oldVal === -1 ? -REPUTATION_RULES.DOWNVOTE_VOTER : 0;
  }
  if (oldVal === 1 && newVal === -1) {
    return REPUTATION_RULES.DOWNVOTE_VOTER; // -1
  }
  if (oldVal === -1 && newVal === 1) {
    return -REPUTATION_RULES.DOWNVOTE_VOTER; // +1
  }
  return 0;
}

// PUT /api/votes - Cast, flip, or withdraw vote with atomic counters & compensation
router.put('/', mutationLimiter, async (req, res) => {
  try {
    const { targetType, targetId, value } = req.body;

    if (!['Question', 'Answer'].includes(targetType)) {
      return res.status(400).json({ error: 'targetType must be Question or Answer' });
    }
    if (![1, -1].includes(value)) {
      return res.status(400).json({ error: 'value must be 1 (upvote) or -1 (downvote)' });
    }
    if (!targetId) {
      return res.status(400).json({ error: 'targetId is required' });
    }

    const TargetModel = targetType === 'Question' ? Question : Answer;
    const target = await TargetModel.findById(targetId);

    if (!target) {
      return res.status(404).json({ error: `${targetType} not found` });
    }

    // Rule: Self-voting returns 403 Forbidden
    if (target.authorId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden: You cannot vote on your own post' });
    }

    const existingVote = await Vote.findOne({
      userId: req.user._id,
      targetType,
      targetId
    });

    // BRANCH A: New Vote
    if (!existingVote) {
      let voteDoc;
      try {
        voteDoc = await Vote.create({
          userId: req.user._id,
          targetType,
          targetId,
          value
        });
      } catch (err) {
        if (err.code === 11000) {
          // Parallel request created vote in race condition; handle gracefully
          const currentVote = await Vote.findOne({ userId: req.user._id, targetType, targetId });
          const refreshedTarget = await TargetModel.findById(targetId);
          return res.json({
            message: 'Vote processed',
            myVote: currentVote ? currentVote.value : 0,
            voteScore: refreshedTarget ? refreshedTarget.voteScore : target.voteScore
          });
        }
        throw err;
      }

      const scoreDelta = value;
      const authorRepDelta = getAuthorRepDelta(targetType, null, value);
      const voterRepDelta = getVoterRepDelta(null, value);

      try {
        await Promise.all([
          TargetModel.updateOne({ _id: targetId }, { $inc: { voteScore: scoreDelta } }),
          User.updateOne({ _id: target.authorId }, { $inc: { reputation: authorRepDelta } }),
          voterRepDelta !== 0
            ? User.updateOne({ _id: req.user._id }, { $inc: { reputation: voterRepDelta } })
            : Promise.resolve()
        ]);
      } catch (rollbackErr) {
        // Compensating rollback
        console.error('[Vote Engine] Rollback triggered:', rollbackErr);
        await Vote.deleteOne({ _id: voteDoc._id });
        return res.status(500).json({ error: 'Failed to record vote; rolled back.' });
      }

      const updatedTarget = await TargetModel.findById(targetId).select('voteScore');
      return res.json({
        message: 'Vote recorded',
        myVote: value,
        voteScore: updatedTarget.voteScore
      });
    }

    // BRANCH B: Withdraw Vote (clicking active vote again)
    if (existingVote.value === value) {
      const scoreDelta = -value;
      const authorRepDelta = getAuthorRepDelta(targetType, value, 0);
      const voterRepDelta = getVoterRepDelta(value, 0);

      await Vote.deleteOne({ _id: existingVote._id });

      try {
        await Promise.all([
          TargetModel.updateOne({ _id: targetId }, { $inc: { voteScore: scoreDelta } }),
          User.updateOne({ _id: target.authorId }, { $inc: { reputation: authorRepDelta } }),
          voterRepDelta !== 0
            ? User.updateOne({ _id: req.user._id }, { $inc: { reputation: voterRepDelta } })
            : Promise.resolve()
        ]);
      } catch (rollbackErr) {
        console.error('[Vote Engine] Withdraw rollback triggered:', rollbackErr);
        // Re-create the deleted vote document
        await Vote.create({
          userId: req.user._id,
          targetType,
          targetId,
          value
        });
        return res.status(500).json({ error: 'Failed to withdraw vote; rolled back.' });
      }

      const updatedTarget = await TargetModel.findById(targetId).select('voteScore');
      return res.json({
        message: 'Vote withdrawn',
        myVote: 0,
        voteScore: updatedTarget.voteScore
      });
    }

    // BRANCH C: Flip Vote (Up -> Down or Down -> Up)
    const oldValue = existingVote.value;
    const scoreDelta = value - oldValue; // +2 or -2
    const authorRepDelta = getAuthorRepDelta(targetType, oldValue, value);
    const voterRepDelta = getVoterRepDelta(oldValue, value);

    await Vote.updateOne({ _id: existingVote._id }, { $set: { value } });

    try {
      await Promise.all([
        TargetModel.updateOne({ _id: targetId }, { $inc: { voteScore: scoreDelta } }),
        User.updateOne({ _id: target.authorId }, { $inc: { reputation: authorRepDelta } }),
        voterRepDelta !== 0
          ? User.updateOne({ _id: req.user._id }, { $inc: { reputation: voterRepDelta } })
          : Promise.resolve()
      ]);
    } catch (rollbackErr) {
      console.error('[Vote Engine] Flip rollback triggered:', rollbackErr);
      await Vote.updateOne({ _id: existingVote._id }, { $set: { value: oldValue } });
      return res.status(500).json({ error: 'Failed to update vote; rolled back.' });
    }

    const updatedTarget = await TargetModel.findById(targetId).select('voteScore');
    return res.json({
      message: 'Vote updated',
      myVote: value,
      voteScore: updatedTarget.voteScore
    });
  } catch (error) {
    console.error('[Votes PUT /] Error:', error);
    res.status(500).json({ error: 'Failed to process vote' });
  }
});

export default router;
