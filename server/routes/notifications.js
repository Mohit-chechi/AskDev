import express from 'express';
import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';

const router = express.Router();

// GET /api/notifications - List notifications for current user with unread count and target slugs
router.get('/', async (req, res) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      Notification.countDocuments({ userId: req.user._id, isRead: false }),
    ]);

    const questionRefIds = notifications
      .filter((n) => n.refModel === 'Question' && n.refId)
      .map((n) => n.refId);
    const answerRefIds = notifications
      .filter((n) => n.refModel === 'Answer' && n.refId)
      .map((n) => n.refId);

    const answers = answerRefIds.length
      ? await Answer.find({ _id: { $in: answerRefIds } }).select('questionId').lean()
      : [];
    const answerToQuestionMap = new Map(answers.map((a) => [String(a._id), String(a.questionId)]));

    const allQuestionIds = [
      ...questionRefIds,
      ...answers.map((a) => a.questionId).filter(Boolean),
    ];

    const questions = allQuestionIds.length
      ? await Question.find({ _id: { $in: allQuestionIds } }).select('slug').lean()
      : [];
    const slugMap = new Map(questions.map((q) => [String(q._id), q.slug]));

    const enrichedNotifications = notifications.map((n) => {
      let refSlug = null;
      if (n.refModel === 'Question' && n.refId) {
        refSlug = slugMap.get(String(n.refId)) || null;
      } else if (n.refModel === 'Answer' && n.refId) {
        const qId = answerToQuestionMap.get(String(n.refId));
        if (qId) refSlug = slugMap.get(qId) || null;
      }
      return { ...n, refSlug };
    });

    res.json({
      notifications: enrichedNotifications,
      unreadCount,
    });
  } catch (error) {
    console.error('[Notifications GET /] Error:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// PATCH /api/notifications/read-all - Mark all as read
router.patch('/read-all', async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({
      message: 'All notifications marked as read',
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('[Notifications PATCH /read-all] Error:', error);
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});

// PATCH /api/notifications/:id/read - Mark individual notification as read
router.patch('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid notification ID' });
    }

    const notification = await Notification.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    res.json({
      message: 'Notification marked as read',
      notification
    });
  } catch (error) {
    console.error('[Notifications PATCH /:id/read] Error:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

export default router;
