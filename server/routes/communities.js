import express from 'express';
import Community from '../models/Community.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Helper to normalize slug
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .replace(/^r\//, '')
    .replace(/^c\//, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

// 1. GET /api/communities - List all communities
router.get('/', optionalAuth, async (req, res) => {
  try {
    const communities = await Community.find()
      .sort({ createdAt: -1 })
      .populate('creatorId', 'name avatarUrl reputation')
      .lean();

    const formatted = communities.map((comm) => ({
      ...comm,
      isAdmin: req.user ? comm.admins?.some((id) => id.toString() === req.user._id.toString()) : false,
      isCreator: req.user ? comm.creatorId?._id?.toString() === req.user._id.toString() : false,
      isJoined: req.user ? comm.members?.some((id) => id.toString() === req.user._id.toString()) : false,
    }));

    res.json({ communities: formatted });
  } catch (error) {
    console.error('[GET /api/communities] Error:', error);
    res.status(500).json({ error: 'Failed to fetch communities' });
  }
});

// 2. GET /api/communities/:slug - Get single community by slug
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const rawSlug = req.params.slug.toLowerCase().replace(/^r\//, '').replace(/^c\//, '');
    const community = await Community.findOne({ slug: rawSlug })
      .populate('creatorId', 'name avatarUrl reputation')
      .populate('admins', 'name avatarUrl reputation')
      .lean();

    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const isAdmin = req.user
      ? community.admins?.some((admin) => (admin._id || admin).toString() === req.user._id.toString()) ||
        (community.creatorId?._id || community.creatorId)?.toString() === req.user._id.toString()
      : false;

    const isJoined = req.user
      ? community.members?.some((m) => (m._id || m).toString() === req.user._id.toString())
      : false;

    res.json({
      community: {
        ...community,
        isAdmin,
        isJoined,
      },
    });
  } catch (error) {
    console.error('[GET /api/communities/:slug] Error:', error);
    res.status(500).json({ error: 'Failed to retrieve community' });
  }
});

// 3. POST /api/communities - Create community
router.post('/', requireAuth, async (req, res) => {
  try {
    const { name, description, topics, type, isMature, baseColor } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Community name is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Community description is required' });
    }

    if (type && type !== 'public') {
      return res.status(400).json({ error: 'Only public communities are supported.' });
    }

    const cleanName = name.trim().replace(/^r\//, '').replace(/^c\//, '');
    if (cleanName.length < 3 || cleanName.length > 21) {
      return res.status(400).json({ error: 'Community name must be between 3 and 21 characters' });
    }
    if (description.trim().length > 500) {
      return res.status(400).json({ error: 'Community description cannot exceed 500 characters' });
    }
    const slug = slugify(cleanName);

    // Check slug collision
    const existing = await Community.findOne({ slug });
    if (existing) {
      return res.status(409).json({ error: `A community with name "${cleanName}" already exists.` });
    }

    const community = new Community({
      name: cleanName,
      slug,
      description: description.trim(),
      topics: Array.isArray(topics) ? topics : [],
      type: 'public',
      isMature: Boolean(isMature),
      baseColor: baseColor || '#eab308',
      creatorId: req.user._id,
      admins: [req.user._id],
      members: [req.user._id],
      membersCount: 1,
      onlineCount: 1,
      weeklyVisitors: 1,
      weeklyContributors: 1,
    });

    await community.save();

    res.status(201).json({
      message: 'Community created successfully',
      community: {
        ...community.toObject(),
        isAdmin: true,
        isCreator: true,
        isJoined: true,
      },
    });
  } catch (error) {
    console.error('[POST /api/communities] Error:', error);
    res.status(500).json({ error: error.message || 'Failed to create community' });
  }
});

// 4. POST /api/communities/:slug/join - Persist community membership
router.post('/:slug/join', requireAuth, async (req, res) => {
  try {
    const rawSlug = req.params.slug.toLowerCase().replace(/^r\//, '').replace(/^c\//, '');
    const updated = await Community.findOneAndUpdate(
      { slug: rawSlug },
      { $addToSet: { members: req.user._id } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Community not found' });
    }

    updated.membersCount = updated.members.length;
    await updated.save();

    res.json({
      message: `Joined r/${updated.name}`,
      isJoined: true,
      membersCount: updated.membersCount,
    });
  } catch (error) {
    console.error('[POST /api/communities/:slug/join] Error:', error);
    res.status(500).json({ error: 'Failed to join community' });
  }
});

// 5. DELETE /api/communities/:slug/join - Leave community
router.delete('/:slug/join', requireAuth, async (req, res) => {
  try {
    const rawSlug = req.params.slug.toLowerCase().replace(/^r\//, '').replace(/^c\//, '');
    const updated = await Community.findOneAndUpdate(
      { slug: rawSlug },
      { $pull: { members: req.user._id } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Community not found' });
    }

    updated.membersCount = updated.members.length;
    await updated.save();

    res.json({
      message: `Left r/${updated.name}`,
      isJoined: false,
      membersCount: updated.membersCount,
    });
  } catch (error) {
    console.error('[DELETE /api/communities/:slug/join] Error:', error);
    res.status(500).json({ error: 'Failed to leave community' });
  }
});

export default router;
