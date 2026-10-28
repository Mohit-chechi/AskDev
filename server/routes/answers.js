import express from 'express';
import Answer from '../models/Answer.js';
import Question from '../models/Question.js';
import Vote from '../models/Vote.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { mutationLimiter } from '../middleware/rateLimiter.js';
import { REPUTATION_RULES } from '../constants/reputation.js';

const router = express.Router({ mergeParams: true });

// POST /api/questions/:questionId/answers - Post an answer
router.post('/', mutationLimiter, async (req, res) => {
  try {
    const { questionId } = req.params;
    const { body } = req.body;

    if (!body || body.trim().length < 10) {
      return res.status(400).json({ error: 'Answer body must be at least 10 characters' });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (question.status === 'closed') {
      return res.status(400).json({ error: 'Cannot answer a closed question' });
    }

    const answer = await Answer.create({
      questionId: question._id,
      authorId: req.user._id,
      body: body.trim(),
      voteScore: 0,
      isAccepted: false
    });

    await Question.updateOne(
      { _id: question._id },
      { $inc: { answerCount: 1 } }
    );

    if (!question.authorId.equals(req.user._id)) {
      const truncatedTitle = question.title.length > 40
        ? `${question.title.substring(0, 40)}...`
        : question.title;

      await Notification.create({
        userId: question.authorId,
        type: 'answer',
        refId: question._id,
        refModel: 'Question',
        message: `${req.user.name} answered your question "${truncatedTitle}"`,
        isRead: false
      });
    }

    await answer.populate('authorId', 'name avatarUrl reputation role');

    res.status(201).json({ answer });
  } catch (error) {
    console.error('[Answers POST /] Error:', error);
    res.status(500).json({ error: 'Failed to post answer' });
  }
});

// PUT /api/answers/:id - Edit own answer
router.put('/:id', mutationLimiter, async (req, res) => {
  try {
    const { id } = req.params;
    const { body } = req.body;

    if (!body || body.trim().length < 10) {
      return res.status(400).json({ error: 'Answer body must be at least 10 characters' });
    }

    const answer = await Answer.findById(id);
    if (!answer) {
      return res.status(404).json({ error: 'Answer not found' });
    }

    if (!answer.authorId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden: You can only edit your own answers' });
    }

    answer.body = body.trim();
    await answer.save();
    await answer.populate('authorId', 'name avatarUrl reputation role');

    res.json({ answer });
  } catch (error) {
    console.error('[Answers PUT /:id] Error:', error);
    res.status(500).json({ error: 'Failed to update answer' });
  }
});

// DELETE /api/answers/:id - Delete own answer with cascading cleanup and rep rollback
router.delete('/:id', mutationLimiter, async (req, res) => {
  try {
    const { id } = req.params;

    const answer = await Answer.findById(id);
    if (!answer) {
      return res.status(404).json({ error: 'Answer not found' });
    }

    if (!answer.authorId.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: You can only delete your own answers' });
    }

    const question = await Question.findById(answer.questionId);

    // If accepted answer, rollback acceptance reputation and clear acceptedAnswerId
    if (answer.isAccepted && question) {
      await Promise.all([
        Question.updateOne(
          { _id: question._id },
          { $set: { acceptedAnswerId: null } }
        ),
        User.updateOne(
          { _id: answer.authorId },
          { $inc: { reputation: -REPUTATION_RULES.ACCEPT_ANSWER_AUTHOR } }
        ),
        User.updateOne(
          { _id: question.authorId },
          { $inc: { reputation: -REPUTATION_RULES.ACCEPT_ANSWER_ASKER } }
        )
      ]);
    }

    if (question) {
      await Question.updateOne(
        { _id: question._id },
        { $inc: { answerCount: -1 } }
      );
    }

    await Promise.all([
      Vote.deleteMany({ targetType: 'Answer', targetId: answer._id }),
      Comment.deleteMany({ targetType: 'Answer', targetId: answer._id }),
      Answer.deleteOne({ _id: answer._id })
    ]);

    res.json({ message: 'Answer and associated data deleted successfully' });
  } catch (error) {
    console.error('[Answers DELETE /:id] Error:', error);
    res.status(500).json({ error: 'Failed to delete answer' });
  }
});

// POST /api/answers/:id/accept - Mark or unmark answer as accepted (asker only)
router.post('/:id/accept', mutationLimiter, async (req, res) => {
  try {
    const { id } = req.params;

    const answer = await Answer.findById(id);
    if (!answer) {
      return res.status(404).json({ error: 'Answer not found' });
    }

    const question = await Question.findById(answer.questionId);
    if (!question) {
      return res.status(404).json({ error: 'Parent question not found' });
    }

    // Only the author of the question can accept an answer
    if (!question.authorId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden: Only the question author can accept an answer' });
    }

    // Case A: Toggle off if this answer is already accepted
    if (answer.isAccepted) {
      answer.isAccepted = false;
      question.acceptedAnswerId = null;

      await Promise.all([
        answer.save(),
        question.save(),
        User.updateOne(
          { _id: answer.authorId },
          { $inc: { reputation: -REPUTATION_RULES.ACCEPT_ANSWER_AUTHOR } }
        ),
        User.updateOne(
          { _id: question.authorId },
          { $inc: { reputation: -REPUTATION_RULES.ACCEPT_ANSWER_ASKER } }
        )
      ]);

      return res.json({
        message: 'Answer unaccepted',
        isAccepted: false,
        acceptedAnswerId: null
      });
    }

    // Case B: Switching from another accepted answer or first accept
    let hadPreviousAccepted = false;
    if (question.acceptedAnswerId && !question.acceptedAnswerId.equals(answer._id)) {
      hadPreviousAccepted = true;
      const previousAnswer = await Answer.findById(question.acceptedAnswerId);
      if (previousAnswer) {
        previousAnswer.isAccepted = false;
        await previousAnswer.save();
        await User.updateOne(
          { _id: previousAnswer.authorId },
          { $inc: { reputation: -REPUTATION_RULES.ACCEPT_ANSWER_AUTHOR } }
        );
      }
    }

    answer.isAccepted = true;
    question.acceptedAnswerId = answer._id;

    const updateOps = [
      answer.save(),
      question.save(),
      User.updateOne(
        { _id: answer.authorId },
        { $inc: { reputation: REPUTATION_RULES.ACCEPT_ANSWER_AUTHOR } }
      )
    ];

    if (!hadPreviousAccepted) {
      updateOps.push(
        User.updateOne(
          { _id: question.authorId },
          { $inc: { reputation: REPUTATION_RULES.ACCEPT_ANSWER_ASKER } }
        )
      );
    }

    await Promise.all(updateOps);

    if (!answer.authorId.equals(req.user._id)) {
      await Notification.create({
        userId: answer.authorId,
        type: 'accept',
        refId: question._id,
        refModel: 'Question',
        message: `${req.user.name} marked your answer as accepted (+15 reputation)`,
        isRead: false
      });
    }

    res.json({
      message: 'Answer accepted',
      isAccepted: true,
      acceptedAnswerId: answer._id
    });
  } catch (error) {
    console.error('[Answers POST /:id/accept] Error:', error);
    res.status(500).json({ error: 'Failed to accept answer' });
  }
});

export default router;
