import express from 'express';
import mongoose from 'mongoose';
import Question from '../models/Question.js';
import Answer from '../models/Answer.js';
import Vote from '../models/Vote.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';
import Community from '../models/Community.js';
import Bookmark from '../models/Bookmark.js';
import Follow from '../models/Follow.js';
import Repost from '../models/Repost.js';
import { generateUniqueSlug } from '../utils/slug.js';
import { mutationLimiter } from '../middleware/rateLimiter.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/questions - List, search, filter by feed/postType/mediaType/tag, and sort
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      search,
      tag,
      postType,
      mediaType,
      community,
      author,
      bookmarked,
      feed = 'all',
      sort = 'latest',
      cursor,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};
    let projection = null;
    let sortOption = { createdAt: -1 };

    // 1. Tag filtering
    if (tag && tag.trim()) {
      query.tags = tag.trim().toLowerCase();
    }

    // 2. PostType filtering
    if (postType && ['question', 'showdev', 'devtea', 'discussion', 'news', 'poll', 'code', 'media'].includes(postType)) {
      query.postType = postType;
    }

    // 3. MediaType filtering
    if (mediaType && ['none', 'image', 'video', 'gif', 'code', 'poll', 'doc'].includes(mediaType)) {
      query.mediaType = mediaType;
    }

    // 4. Community filtering (by ObjectId or slug)
    if (community && community.trim()) {
      const commVal = community.trim();
      if (mongoose.isValidObjectId(commVal)) {
        query.communityId = commVal;
      } else {
        const commDoc = await Community.findOne({ slug: commVal.toLowerCase().replace(/^r\//, '').replace(/^c\//, '') })
          .select('_id')
          .lean();
        if (commDoc) {
          query.communityId = commDoc._id;
        }
      }
    }

    // 4b. Author filtering (by authorId)
    if (author && author.trim()) {
      const authorVal = author.trim();
      if (mongoose.isValidObjectId(authorVal)) {
        query.authorId = authorVal;
      }
    }

    // 4c. Direct Bookmarks filtering (?bookmarked=true)
    if (bookmarked === 'true') {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required to view bookmarks' });
      }
      const userBookmarks = await Bookmark.find({ userId: req.user._id })
        .select('questionId')
        .lean();
      const bookmarkedIds = userBookmarks.map((b) => b.questionId);
      if (bookmarkedIds.length === 0) {
        const limitVal = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));
        return res.json({
          questions: [],
          pagination: {
            cursor: null,
            hasMore: false,
            total: 0,
            page: Math.max(1, parseInt(page, 10) || 1),
            limit: limitVal,
            pages: 1,
          },
        });
      }
      query._id = { $in: bookmarkedIds };
    }

    // 5. Feed Filtering (feed=following)
    if (feed === 'following' && req.user) {
      const [follows, communities] = await Promise.all([
        Follow.find({ followerId: req.user._id }).select('followeeId').lean(),
        Community.find({ members: req.user._id }).select('_id').lean(),
      ]);

      const followedUserIds = follows
        .map((f) => f.followeeId)
        .filter((id) => id.toString() !== req.user._id.toString());
      const joinedCommunityIds = communities.map((c) => c._id);

      const feedOrConditions = [];
      if (followedUserIds.length > 0) {
        feedOrConditions.push({ authorId: { $in: followedUserIds } });
      }
      if (joinedCommunityIds.length > 0) {
        feedOrConditions.push({
          communityId: { $in: joinedCommunityIds },
          authorId: { $ne: req.user._id },
        });
      }

      if (feedOrConditions.length > 0) {
        query.$or = feedOrConditions;
        query.authorId = { $ne: req.user._id };
      } else {
        // Following nobody and joined no communities
        query._id = new mongoose.Types.ObjectId();
      }
    }

    // 6. Sort Option
    if (sort === 'trending') {
      // Last 7 days by voteScore desc
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      query.createdAt = { ...(query.createdAt || {}), $gte: sevenDaysAgo };
      sortOption = { voteScore: -1, createdAt: -1 };
    } else if (sort === 'unanswered') {
      query.postType = 'question';
      query.answerCount = 0;
      sortOption = { createdAt: -1 };
    } else if (sort === 'votes') {
      sortOption = { voteScore: -1, createdAt: -1 };
    } else if (sort === 'active') {
      sortOption = { updatedAt: -1, createdAt: -1 };
    } else if (sort === 'latest' || sort === 'newest') {
      sortOption = { createdAt: -1 };
    }

    // 7. Full-text stemmed search
    if (search && search.trim()) {
      query.$text = { $search: search.trim() };
      projection = { score: { $meta: 'textScore' } };
      sortOption = { score: { $meta: 'textScore' }, createdAt: -1 };
    }

    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));
    let questions = [];
    let hasMore = false;
    let nextCursor = null;
    let total = null;
    let pageNum = null;

    // 8. Pagination: Cursor vs Offset
    if (cursor) {
      const cursorDate = new Date(cursor);
      if (!isNaN(cursorDate.getTime())) {
        query.createdAt = { ...(query.createdAt || {}), $lt: cursorDate };
      } else if (mongoose.isValidObjectId(cursor)) {
        query._id = { $lt: cursor };
      }

      const items = await Question.find(query, projection)
        .sort(sortOption)
        .limit(limitNum + 1)
        .populate('authorId', 'name avatarUrl reputation role')
        .populate('communityId', 'name slug baseColor topics')
        .lean();

      hasMore = items.length > limitNum;
      questions = hasMore ? items.slice(0, limitNum) : items;
      if (questions.length > 0) {
        nextCursor = questions[questions.length - 1].createdAt.toISOString();
      }
    } else {
      pageNum = Math.max(1, parseInt(page, 10) || 1);
      const skip = (pageNum - 1) * limitNum;

      const [items, count] = await Promise.all([
        Question.find(query, projection)
          .sort(sortOption)
          .skip(skip)
          .limit(limitNum + 1)
          .populate('authorId', 'name avatarUrl reputation role')
          .populate('communityId', 'name slug baseColor topics')
          .lean(),
        Question.countDocuments(query),
      ]);

      total = count;
      hasMore = items.length > limitNum;
      questions = hasMore ? items.slice(0, limitNum) : items;
      if (questions.length > 0) {
        nextCursor = questions[questions.length - 1].createdAt.toISOString();
      }
    }

    // 9. Enrich with isBookmarked, myVote, isReposted, repostCount, and isAuthorFollowed
    let enrichedQuestions = questions;
    if (questions.length > 0) {
      const questionIds = questions.map((q) => q._id);

      const repostCounts = await Repost.aggregate([
        { $match: { questionId: { $in: questionIds } } },
        { $group: { _id: '$questionId', count: { $sum: 1 } } },
      ]);
      const repostCountMap = new Map(repostCounts.map((r) => [r._id.toString(), r.count]));

      let bookmarkSet = new Set();
      let voteMap = new Map();
      let repostSet = new Set();
      let followedUserSet = new Set();

      if (req.user) {
        const [bookmarks, userVotes, userReposts, userFollows] = await Promise.all([
          Bookmark.find({ userId: req.user._id, questionId: { $in: questionIds } })
            .select('questionId')
            .lean(),
          Vote.find({ userId: req.user._id, targetType: 'Question', targetId: { $in: questionIds } })
            .select('targetId value')
            .lean(),
          Repost.find({ userId: req.user._id, questionId: { $in: questionIds } })
            .select('questionId')
            .lean(),
          Follow.find({ followerId: req.user._id })
            .select('followeeId')
            .lean(),
        ]);

        bookmarkSet = new Set(bookmarks.map((b) => b.questionId.toString()));
        voteMap = new Map(userVotes.map((v) => [v.targetId.toString(), v.value]));
        repostSet = new Set(userReposts.map((r) => r.questionId.toString()));
        followedUserSet = new Set(userFollows.map((f) => f.followeeId.toString()));
      }

      enrichedQuestions = questions.map((q) => {
        let userVotedOption = null;
        if (q.votedBy && Array.isArray(q.votedBy) && req.user) {
          const match = q.votedBy.find(
            (v) => (v.userId?._id || v.userId)?.toString() === req.user._id.toString()
          );
          if (match) userVotedOption = match.optionIndex;
        }

        const authorObjId = q.authorId?._id
          ? q.authorId._id.toString()
          : (q.authorId ? q.authorId.toString() : null);

        return {
          ...q,
          isBookmarked: bookmarkSet.has(q._id.toString()),
          myVote: voteMap.get(q._id.toString()) || 0,
          isReposted: repostSet.has(q._id.toString()),
          repostCount: repostCountMap.get(q._id.toString()) || 0,
          isAuthorFollowed: authorObjId ? followedUserSet.has(authorObjId) : false,
          userVotedOption,
        };
      });
    }

    res.json({
      questions: enrichedQuestions,
      pagination: {
        cursor: nextCursor,
        hasMore,
        total: total !== null ? total : undefined,
        page: pageNum !== null ? pageNum : undefined,
        limit: limitNum,
        pages: total !== null ? Math.ceil(total / limitNum) || 1 : undefined,
      },
    });
  } catch (error) {
    console.error('[Questions GET /] Error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// POST /api/questions - Create new question or post
router.post('/', requireAuth, mutationLimiter, async (req, res) => {
  try {
    const {
      title,
      body,
      tags,
      postType = 'question',
      mediaType = 'none',
      mediaUrl = '',
      codeSnippet = '',
      codeLanguage = '',
      pollOptions = [],
      communityId = null,
    } = req.body;

    if (!body || !body.trim()) {
      return res.status(400).json({ error: 'Body is required' });
    }

    let finalTitle = (title && typeof title === 'string' && title.trim()) ? title.trim() : '';
    if (!finalTitle) {
      const firstLine = body.trim().split('\n')[0].replace(/[#*`_]/g, '').trim();
      finalTitle = firstLine.slice(0, 100) || 'Community Thread';
    }
    if (finalTitle.length > 150) {
      finalTitle = finalTitle.slice(0, 150);
    }

    let parsedTags = [];
    if (Array.isArray(tags)) {
      parsedTags = tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
    } else if (typeof tags === 'string') {
      parsedTags = tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    }
    parsedTags = [...new Set(parsedTags)].slice(0, 5);

    // Validate enum fields
    const validPostTypes = ['question', 'showdev', 'devtea', 'discussion', 'news', 'poll', 'code', 'media'];
    const validMediaTypes = ['none', 'image', 'video', 'gif', 'code', 'poll', 'doc'];

    const sanitizedPostType = validPostTypes.includes(postType) ? postType : 'question';
    const sanitizedMediaType = validMediaTypes.includes(mediaType) ? mediaType : 'none';

    // Validate communityId if passed
    let resolvedCommunityId = null;
    if (communityId) {
      if (mongoose.isValidObjectId(communityId)) {
        resolvedCommunityId = communityId;
      } else {
        const comm = await Community.findOne({
          slug: String(communityId).toLowerCase().replace(/^r\//, '').replace(/^c\//, ''),
        }).select('_id');
        if (comm) resolvedCommunityId = comm._id;
      }
    }

    // Format pollOptions
    let formattedPollOptions = [];
    if ((sanitizedMediaType === 'poll' || sanitizedPostType === 'poll') && Array.isArray(pollOptions)) {
      formattedPollOptions = pollOptions
        .filter((opt) => opt && (typeof opt === 'string' || opt.text))
        .map((opt) => ({
          text: (typeof opt === 'string' ? opt : opt.text).trim(),
          votes: typeof opt === 'object' && typeof opt.votes === 'number' ? opt.votes : 0,
        }))
        .filter((opt) => opt.text.length > 0);
    }

    const slug = await generateUniqueSlug(finalTitle);

    const question = await Question.create({
      authorId: req.user._id,
      title: finalTitle,
      slug,
      body: body.trim(),
      tags: parsedTags,
      postType: sanitizedPostType,
      mediaType: sanitizedMediaType,
      mediaUrl: String(mediaUrl || '').trim(),
      codeSnippet: String(codeSnippet || '').trim(),
      codeLanguage: String(codeLanguage || '').trim(),
      pollOptions: formattedPollOptions,
      communityId: resolvedCommunityId,
      voteScore: 0,
      answerCount: 0,
      viewCount: 0,
      status: 'open',
    });

    await question.populate('authorId', 'name avatarUrl reputation role');
    if (question.communityId) {
      await question.populate('communityId', 'name slug baseColor topics');
    }

    res.status(201).json({ question });
  } catch (error) {
    console.error('[Questions POST /] Error:', error);
    res.status(500).json({ error: 'Failed to create question' });
  }
});

// POST /api/questions/:id/bookmark - Bookmark question
router.post('/:id/bookmark', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const bookmark = await Bookmark.findOneAndUpdate(
      { userId: req.user._id, questionId: question._id },
      { $setOnInsert: { userId: req.user._id, questionId: question._id } },
      { upsert: true, new: true }
    );

    res.status(201).json({
      message: 'Question bookmarked successfully',
      isBookmarked: true,
      bookmark,
    });
  } catch (error) {
    console.error('[Questions POST /:id/bookmark] Error:', error);
    res.status(500).json({ error: 'Failed to bookmark question' });
  }
});

// DELETE /api/questions/:id/bookmark - Remove bookmark
router.delete('/:id/bookmark', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await Bookmark.deleteOne({ userId: req.user._id, questionId: id });

    res.json({
      message: 'Bookmark removed successfully',
      isBookmarked: false,
    });
  } catch (error) {
    console.error('[Questions DELETE /:id/bookmark] Error:', error);
    res.status(500).json({ error: 'Failed to remove bookmark' });
  }
});

// POST /api/questions/:id/repost - Repost question (409 if exists)
router.post('/:id/repost', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid question ID' });
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const existing = await Repost.findOne({ userId: req.user._id, questionId: question._id });
    if (existing) {
      return res.status(409).json({ error: 'Already reposted' });
    }

    try {
      await Repost.create({
        userId: req.user._id,
        questionId: question._id,
      });
    } catch (createErr) {
      if (createErr.code === 11000) {
        return res.status(409).json({ error: 'Already reposted' });
      }
      throw createErr;
    }

    const repostCount = await Repost.countDocuments({ questionId: question._id });

    res.status(201).json({
      message: 'Reposted successfully',
      isReposted: true,
      repostCount,
    });
  } catch (error) {
    console.error('[Questions POST /:id/repost] Error:', error);
    res.status(500).json({ error: 'Failed to repost question' });
  }
});

// DELETE /api/questions/:id/repost - Remove repost
router.delete('/:id/repost', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid question ID' });
    }

    await Repost.deleteOne({ userId: req.user._id, questionId: id });
    const repostCount = await Repost.countDocuments({ questionId: id });

    res.json({
      message: 'Repost removed successfully',
      isReposted: false,
      repostCount,
    });
  } catch (error) {
    console.error('[Questions DELETE /:id/repost] Error:', error);
    res.status(500).json({ error: 'Failed to remove repost' });
  }
});

// PATCH /api/questions/:id/poll - Cast vote on poll
router.patch('/:id/poll', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { optionIndex } = req.body;

    if (optionIndex === undefined || typeof optionIndex !== 'number' || optionIndex < 0) {
      return res.status(400).json({ error: 'Valid optionIndex is required' });
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (question.mediaType !== 'poll' || !question.pollOptions || question.pollOptions.length === 0) {
      return res.status(400).json({ error: 'Question is not a poll or has no options' });
    }

    if (optionIndex >= question.pollOptions.length) {
      return res.status(400).json({ error: 'Option index out of range' });
    }

    // Check if user already voted (One vote per user per poll)
    const existingVote = question.votedBy?.find(
      (v) => (v.userId?._id || v.userId)?.toString() === req.user._id.toString()
    );

    if (existingVote) {
      return res.status(409).json({
        error: 'You have already voted on this poll',
        userVotedOption: existingVote.optionIndex,
        pollOptions: question.pollOptions,
      });
    }

    // Increment option votes and record voter
    question.pollOptions[optionIndex].votes = (question.pollOptions[optionIndex].votes || 0) + 1;
    if (!question.votedBy) question.votedBy = [];
    question.votedBy.push({ userId: req.user._id, optionIndex });

    await question.save();

    res.json({
      message: 'Vote recorded successfully',
      pollOptions: question.pollOptions,
      userVotedOption: optionIndex,
    });
  } catch (error) {
    console.error('[Questions PATCH /:id/poll] Error:', error);
    res.status(500).json({ error: 'Failed to record poll vote' });
  }
});

// GET /api/questions/:slug - Question detail with answers, comments, and myVote
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const { slug } = req.params;

    let questionDoc = await Question.findOne({ slug })
      .populate('authorId', 'name avatarUrl reputation role')
      .populate('communityId', 'name slug baseColor topics')
      .lean();

    if (!questionDoc && mongoose.isValidObjectId(slug)) {
      questionDoc = await Question.findById(slug)
        .populate('authorId', 'name avatarUrl reputation role')
        .populate('communityId', 'name slug baseColor topics')
        .lean();
    }

    if (!questionDoc) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Increment viewCount asynchronously
    await Question.updateOne({ _id: questionDoc._id }, { $inc: { viewCount: 1 } });
    questionDoc.viewCount += 1;

    // Fetch user's vote, bookmark, repost, and follow status on this question
    let qVoteVal = 0;
    let isBookmarked = false;
    let isReposted = false;
    let isAuthorFollowed = false;

    const [repostCount, bookmarkDoc, qVote, repostDoc, followDoc] = await Promise.all([
      Repost.countDocuments({ questionId: questionDoc._id }),
      req.user
        ? Bookmark.findOne({ userId: req.user._id, questionId: questionDoc._id }).lean()
        : null,
      req.user
        ? Vote.findOne({ userId: req.user._id, targetType: 'Question', targetId: questionDoc._id }).lean()
        : null,
      req.user
        ? Repost.findOne({ userId: req.user._id, questionId: questionDoc._id }).lean()
        : null,
      req.user && questionDoc.authorId
        ? Follow.findOne({
            followerId: req.user._id,
            followeeId: questionDoc.authorId._id || questionDoc.authorId,
          }).lean()
        : null,
    ]);

    qVoteVal = qVote ? qVote.value : 0;
    isBookmarked = Boolean(bookmarkDoc);
    isReposted = Boolean(repostDoc);
    isAuthorFollowed = Boolean(followDoc);

    questionDoc.myVote = qVoteVal;
    questionDoc.isBookmarked = isBookmarked;
    questionDoc.isReposted = isReposted;
    questionDoc.repostCount = repostCount;
    questionDoc.isAuthorFollowed = isAuthorFollowed;

    // Fetch question comments
    const questionComments = await Comment.find({
      targetType: 'Question',
      targetId: questionDoc._id,
    })
      .sort({ createdAt: 1 })
      .populate('authorId', 'name avatarUrl reputation role')
      .lean();

    // Fetch answers sorted: accepted first, then highest voteScore, then oldest
    const answers = await Answer.find({ questionId: questionDoc._id })
      .sort({ isAccepted: -1, voteScore: -1, createdAt: 1 })
      .populate('authorId', 'name avatarUrl reputation role')
      .lean();

    const answerIds = answers.map((a) => a._id);

    // Fetch user votes and comments on answers in parallel
    const [answerVotes, answerComments] = await Promise.all([
      req.user
        ? Vote.find({
            userId: req.user._id,
            targetType: 'Answer',
            targetId: { $in: answerIds },
          }).lean()
        : [],
      Comment.find({
        targetType: 'Answer',
        targetId: { $in: answerIds },
      })
        .sort({ createdAt: 1 })
        .populate('authorId', 'name avatarUrl reputation role')
        .lean(),
    ]);

    const voteMap = new Map();
    answerVotes.forEach((v) => voteMap.set(String(v.targetId), v.value));

    const commentsMap = new Map();
    answerIds.forEach((id) => commentsMap.set(String(id), []));
    answerComments.forEach((c) => {
      const aId = String(c.targetId);
      if (commentsMap.has(aId)) {
        commentsMap.get(aId).push(c);
      }
    });

    const enrichedAnswers = answers.map((ans) => ({
      ...ans,
      myVote: voteMap.get(String(ans._id)) || 0,
      comments: commentsMap.get(String(ans._id)) || [],
    }));

    res.json({
      question: questionDoc,
      answers: enrichedAnswers,
      comments: questionComments,
    });
  } catch (error) {
    console.error('[Questions GET /:slug] Error:', error);
    res.status(500).json({ error: 'Failed to retrieve question detail' });
  }
});

// PUT /api/questions/:id - Edit own question
router.put('/:id', requireAuth, mutationLimiter, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      body,
      tags,
      postType,
      mediaType,
      mediaUrl,
      codeSnippet,
      codeLanguage,
      pollOptions,
    } = req.body;

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (!question.authorId.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: You can only edit your own questions' });
    }

    if (title && (title.trim().length < 5 || title.trim().length > 150)) {
      return res.status(400).json({ error: 'Title must be between 5 and 150 characters' });
    }
    if (body && body.trim().length < 10) {
      return res.status(400).json({ error: 'Body must be at least 10 characters' });
    }

    if (title && title.trim() !== question.title) {
      question.title = title.trim();
      question.slug = await generateUniqueSlug(title.trim());
    }
    if (body) {
      question.body = body.trim();
    }
    if (tags !== undefined) {
      let parsedTags = [];
      if (Array.isArray(tags)) {
        parsedTags = tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
      } else if (typeof tags === 'string') {
        parsedTags = tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
      }
      question.tags = [...new Set(parsedTags)].slice(0, 5);
    }
    if (postType && ['question', 'showdev', 'devtea', 'discussion', 'news'].includes(postType)) {
      question.postType = postType;
    }
    if (mediaType && ['none', 'image', 'video', 'gif', 'code', 'poll', 'doc'].includes(mediaType)) {
      question.mediaType = mediaType;
    }
    if (mediaUrl !== undefined) question.mediaUrl = String(mediaUrl).trim();
    if (codeSnippet !== undefined) question.codeSnippet = String(codeSnippet).trim();
    if (codeLanguage !== undefined) question.codeLanguage = String(codeLanguage).trim();
    if (Array.isArray(pollOptions)) question.pollOptions = pollOptions;

    await question.save();
    await question.populate('authorId', 'name avatarUrl reputation role');
    if (question.communityId) {
      await question.populate('communityId', 'name slug baseColor topics');
    }

    res.json({ question });
  } catch (error) {
    console.error('[Questions PUT /:id] Error:', error);
    res.status(500).json({ error: 'Failed to update question' });
  }
});

// DELETE /api/questions/:id - Delete own question with full cascading cleanup
router.delete('/:id', requireAuth, mutationLimiter, async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (!question.authorId.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: You can only delete your own questions' });
    }

    const answers = await Answer.find({ questionId: question._id }).select('_id');
    const answerIds = answers.map((a) => a._id);

    // Cascading cleanups
    await Promise.all([
      // Delete votes for question and all child answers
      Vote.deleteMany({ targetType: 'Question', targetId: question._id }),
      Vote.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } }),
      // Delete comments for question and all child answers
      Comment.deleteMany({ targetType: 'Question', targetId: question._id }),
      Comment.deleteMany({ targetType: 'Answer', targetId: { $in: answerIds } }),
      // Delete bookmarks for question
      Bookmark.deleteMany({ questionId: question._id }),
      // Delete reposts for question
      Repost.deleteMany({ questionId: question._id }),
      // Delete child answers
      Answer.deleteMany({ questionId: question._id }),
      // Delete notifications referencing question or child answers
      Notification.deleteMany({ refId: { $in: [question._id, ...answerIds] } }),
      // Delete question itself
      Question.deleteOne({ _id: question._id }),
    ]);

    res.json({ message: 'Question and all associated data deleted successfully' });
  } catch (error) {
    console.error('[Questions DELETE /:id] Error:', error);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

export default router;
