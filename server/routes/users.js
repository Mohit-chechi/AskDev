import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Follow from '../models/Follow.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateAvatarUrl } from '../utils/avatar.js';

const router = express.Router();

// GET /api/users/me - Current authenticated user
router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: req.user,
  });
});

// PATCH /api/users/me - Update own name, bio, and avatarUrl
router.patch('/me', requireAuth, async (req, res) => {
  try {
    const { name, bio, avatarUrl } = req.body;
    const updates = {};

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 2 || cleanName.length > 80) {
        return res.status(400).json({ error: 'Name must be between 2 and 80 characters' });
      }
      updates.name = cleanName;
    }

    if (bio !== undefined) {
      const cleanBio = String(bio).trim();
      if (cleanBio.length > 300) {
        return res.status(400).json({ error: 'Bio must be 300 characters or fewer' });
      }
      updates.bio = cleanBio;
    }

    if (avatarUrl !== undefined) {
      const avatarCheck = validateAvatarUrl(avatarUrl);
      if (!avatarCheck.valid) {
        return res.status(400).json({ error: avatarCheck.error });
      }
      updates.avatarUrl = avatarCheck.value;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Provide name, bio, or avatarUrl to update' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-__v -passwordHash');

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('[Users PATCH /me] Error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// GET /api/users/suggested - Suggest 3 users to follow (highest reputation, not yet followed)
router.get('/suggested', optionalAuth, async (req, res) => {
  try {
    const currentUserId = req.user?._id;
    let excludeIds = [];
    if (currentUserId) {
      excludeIds.push(currentUserId);
      const follows = await Follow.find({ followerId: currentUserId }).select('followeeId').lean();
      excludeIds.push(...follows.map((f) => f.followeeId));
    }

    const users = await User.find({ _id: { $nin: excludeIds } })
      .sort({ reputation: -1, createdAt: -1 })
      .limit(3)
      .select('name avatarUrl reputation role bio createdAt')
      .lean();

    res.json({ users });
  } catch (error) {
    console.error('[Users GET /suggested] Error:', error);
    res.status(500).json({ error: 'Failed to fetch suggested users' });
  }
});

// GET /api/users/:id/profile - Public user profile with stats & counts
router.get('/:id/profile', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(id).select('-__v');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [followerCount, followingCount, postCount, isFollowingDoc] = await Promise.all([
      Follow.countDocuments({ followeeId: user._id }),
      Follow.countDocuments({ followerId: user._id }),
      Question.countDocuments({ authorId: user._id }),
      req.user && !req.user._id.equals(user._id)
        ? Follow.findOne({ followerId: req.user._id, followeeId: user._id }).lean()
        : null,
    ]);

    res.json({
      user,
      followerCount,
      followingCount,
      postCount,
      isFollowing: Boolean(isFollowingDoc),
    });
  } catch (error) {
    console.error('[Users GET /:id/profile] Error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// POST /api/users/:id/follow - Follow user
router.post('/:id/follow', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    if (req.user._id.toString() === id) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    try {
      await Follow.create({
        followerId: req.user._id,
        followeeId: targetUser._id,
      });
    } catch (createErr) {
      if (createErr.code === 11000) {
        return res.status(409).json({ error: 'Already following this user' });
      }
      throw createErr;
    }

    const followerCount = await Follow.countDocuments({ followeeId: targetUser._id });

    res.status(201).json({
      message: `Following ${targetUser.name}`,
      isFollowing: true,
      followerCount,
    });
  } catch (error) {
    console.error('[Users POST /:id/follow] Error:', error);
    res.status(500).json({ error: 'Failed to follow user' });
  }
});

// DELETE /api/users/:id/follow - Unfollow user
router.delete('/:id/follow', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    await Follow.deleteOne({
      followerId: req.user._id,
      followeeId: id,
    });

    const followerCount = await Follow.countDocuments({ followeeId: id });

    res.json({
      message: 'Unfollowed successfully',
      isFollowing: false,
      followerCount,
    });
  } catch (error) {
    console.error('[Users DELETE /:id/follow] Error:', error);
    res.status(500).json({ error: 'Failed to unfollow user' });
  }
});

export default router;
