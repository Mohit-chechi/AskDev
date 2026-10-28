import express from 'express';
import Comment from '../models/Comment.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Notification from '../models/Notification.js';

const router = express.Router();

// POST /api/comments - Create comment on Question or Answer
router.post('/', async (req, res) => {
  try {
    const { targetType, targetId, body } = req.body;

    if (!['Question', 'Answer'].includes(targetType)) {
      return res.status(400).json({ error: 'targetType must be Question or Answer' });
    }
    if (!targetId) {
      return res.status(400).json({ error: 'targetId is required' });
    }
    if (!body || body.trim().length < 3 || body.trim().length > 600) {
      return res.status(400).json({ error: 'Comment must be between 3 and 600 characters' });
    }

    let targetDoc = null;
    let questionRefId = targetId;

    if (targetType === 'Question') {
      targetDoc = await Question.findById(targetId);
    } else {
      targetDoc = await Answer.findById(targetId);
      if (targetDoc) {
        questionRefId = targetDoc.questionId;
      }
    }

    if (!targetDoc) {
      return res.status(404).json({ error: `${targetType} not found` });
    }

    const comment = await Comment.create({
      targetType,
      targetId,
      authorId: req.user._id,
      body: body.trim()
    });

    // Notify author if comment is from another user
    if (!targetDoc.authorId.equals(req.user._id)) {
      await Notification.create({
        userId: targetDoc.authorId,
        type: 'comment',
        refId: questionRefId,
        refModel: 'Question',
        message: `${req.user.name} commented on your ${targetType.toLowerCase()}`,
        isRead: false
      });
    }

    await comment.populate('authorId', 'name avatarUrl reputation role');

    res.status(201).json({ comment });
  } catch (error) {
    console.error('[Comments POST /] Error:', error);
    res.status(500).json({ error: 'Failed to post comment' });
  }
});

// DELETE /api/comments/:id - Delete own comment
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (!comment.authorId.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: You can only delete your own comments' });
    }

    await Comment.deleteOne({ _id: comment._id });

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('[Comments DELETE /:id] Error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

export default router;
