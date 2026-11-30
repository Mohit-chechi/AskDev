import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
  Bookmark,
  Share2,
  MoreHorizontal,
  Repeat2,
  Link2,
  EyeOff,
  Flag,
  Reply,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react';
import api from '@/api/axios';
import { cn, formatRelativeTime } from '@/lib/utils';
import { toast } from '@/components/ui/Toaster';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { PostMedia } from '@/components/feed/PostMedia';
import { ReportModal } from '@/components/feed/ReportModal';
import { EditPostModal } from '@/components/feed/EditPostModal';
import { ConfirmDeleteModal } from '@/components/feed/ConfirmDeleteModal';

const getInitials = (name) => {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
};

const getHandle = (name) => {
  if (!name) return 'user';
  return name.toLowerCase().replace(/\s+/g, '_');
};

function CommentBodyText({ text }) {
  if (!text) return null;
  const match = text.match(/^(@[a-zA-Z0-9_-]+)\s*(.*)$/s);
  if (match) {
    return (
      <span className="text-slate-700">
        <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[11px] mr-1.5 inline-block">
          {match[1]}
        </span>
        {match[2]}
      </span>
    );
  }
  return <span className="text-slate-700">{text}</span>;
}

export function PostCard({
  post,
  onTagClick,
  onHidePost,
  onBookmarkChange,
  onPostUpdated,
  onPostDeleted,
  activeMenuId,
  onToggleMenu,
}) {
  if (!post) return null;

  const {
    _id,
    title,
    slug,
    body,
    tags = [],
    voteScore = 0,
    answerCount = 0,
    createdAt,
    postType = 'question',
    mediaType = 'none',
    mediaUrl = '',
    codeSnippet = '',
    codeLanguage = '',
    pollOptions = [],
    authorId = {},
    communityId = null,
    isBookmarked: initialBookmarked = false,
    myVote: initialMyVote = 0,
    userVotedOption = null,
  } = post;

  const [currentVote, setCurrentVote] = useState(initialMyVote);
  const [currentScore, setCurrentScore] = useState(voteScore);
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [isVoting, setIsVoting] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);

  // Repost State: Persisted with real backend endpoints & optimistic UI
  const [isReposted, setIsReposted] = useState(Boolean(post.isReposted));
  const [repostCount, setRepostCount] = useState(post.repostCount || 0);
  const [isReposting, setIsReposting] = useState(false);

  useEffect(() => {
    setIsReposted(Boolean(post.isReposted));
    setRepostCount(post.repostCount || 0);
  }, [post.isReposted, post.repostCount]);

  // 3-Dots Dropdown menu state: supports controlled (activeMenuId) or uncontrolled
  const [localMenuOpen, setLocalMenuOpen] = useState(false);
  const isMenuOpen = onToggleMenu ? activeMenuId === _id : localMenuOpen;
  const menuRef = useRef(null);

  const [showReportModal, setShowReportModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();

  // Inline Comments State
  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(answerCount);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false);

  // Top-level comment input
  const [newCommentText, setNewCommentText] = useState('');
  const [isPostingComment, setIsPostingComment] = useState(false);

  // Active reply state
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isPostingReply, setIsPostingReply] = useState(false);

  // Sync per-post & per-user UI state when props or authenticated user changes
  useEffect(() => {
    setCurrentVote(initialMyVote);
    setCurrentScore(voteScore);
    setIsBookmarked(initialBookmarked);
  }, [_id, initialMyVote, voteScore, initialBookmarked, user?._id]);

  // Reset inline comments & open modal/menu state on post or account switch
  useEffect(() => {
    setShowComments(false);
    setComments([]);
    setCommentsLoaded(false);
    setNewCommentText('');
    setActiveReplyId(null);
    setReplyText('');
    setLocalMenuOpen(false);
    setShowReportModal(false);
    setShowEditModal(false);
    setShowDeleteModal(false);
  }, [_id, user?._id]);

  // Keep comment count in sync with prop
  useEffect(() => {
    setCommentCount(answerCount);
  }, [_id, answerCount]);

  // Toggle comments and fetch if not yet loaded
  const handleToggleComments = async () => {
    const nextState = !showComments;
    setShowComments(nextState);

    if (nextState && !commentsLoaded) {
      setLoadingComments(true);
      try {
        const res = await api.get(`/questions/${slug}`);
        const fetchedComments = res.data.comments || [];
        setComments(fetchedComments);
        setCommentsLoaded(true);
        if (res.data.question?.answerCount !== undefined) {
          setCommentCount(Math.max(fetchedComments.length, res.data.question.answerCount));
        } else {
          setCommentCount(Math.max(fetchedComments.length, commentCount));
        }
      } catch (err) {
        console.error('Failed to load comments:', err);
        toast.error('Failed to load discussion comments');
      } finally {
        setLoadingComments(false);
      }
    }
  };

  // Submit top-level comment
  const handlePostTopComment = async (e) => {
    e?.preventDefault();
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to comment on posts.' });
      return;
    }
    if (isPostingComment) return;
    const text = newCommentText.trim();
    if (text.length < 3) {
      toast.error('Comment must be at least 3 characters');
      return;
    }
    if (text.length > 600) {
      toast.error('Comment cannot exceed 600 characters');
      return;
    }

    setIsPostingComment(true);
    try {
      const res = await api.post('/comments', {
        targetType: 'Question',
        targetId: _id,
        body: text,
      });
      const newComment = res.data.comment;

      // Optimistic Prepend
      setComments((prev) => [newComment, ...prev]);
      setCommentCount((c) => c + 1);
      setNewCommentText('');
      toast.success('Comment posted');
    } catch (err) {
      console.error('Failed to post comment:', err);
      toast.error(err.response?.data?.error || 'Failed to post comment');
    } finally {
      setIsPostingComment(false);
    }
  };

  // Submit reply (ONE level under parent comment)
  const handlePostReply = async (parentCommentId, parentAuthor) => {
    if (isPostingReply) return;
    const text = replyText.trim();
    if (text.length < 3) {
      toast.error('Reply must be at least 3 characters');
      return;
    }

    const parentHandle = getHandle(parentAuthor?.name);
    const formattedBody = `@[reply:${parentCommentId}] @${parentHandle} ${text}`;
    if (formattedBody.length > 600) {
      toast.error('Reply exceeds maximum length');
      return;
    }

    setIsPostingReply(true);
    try {
      const res = await api.post('/comments', {
        targetType: 'Question',
        targetId: _id,
        body: formattedBody,
      });
      const createdReply = res.data.comment;

      // Optimistically add to comments
      setComments((prev) => [...prev, createdReply]);
      setCommentCount((c) => c + 1);
      setReplyText('');
      setActiveReplyId(null);
      toast.success('Reply posted');
    } catch (err) {
      console.error('Failed to post reply:', err);
      toast.error(err.response?.data?.error || 'Failed to post reply');
    } finally {
      setIsPostingReply(false);
    }
  };

  // Parse comments into Top-level and Replies
  const { topLevelComments, replyMap } = useMemo(() => {
    const topLevel = [];
    const repliesByParent = new Map();

    comments.forEach((c) => {
      const match = c.body?.match(/^@\[reply:([a-f0-9]+)\]\s*(.*)$/s);
      if (match) {
        const parentId = match[1];
        const displayBody = match[2];
        const replyObj = { ...c, displayBody, parentId };
        if (!repliesByParent.has(parentId)) {
          repliesByParent.set(parentId, []);
        }
        repliesByParent.get(parentId).push(replyObj);
      } else {
        topLevel.push({ ...c, displayBody: c.body });
      }
    });

    // Sort top-level comments: newest first
    topLevel.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Sort replies under each parent: oldest first (conversation order)
    repliesByParent.forEach((list) => {
      list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    });

    // If any replies have a parentId not in topLevel, treat them as top-level so nothing is lost
    const topLevelIds = new Set(topLevel.map((t) => String(t._id)));
    const orphanReplies = [];
    repliesByParent.forEach((list, parentId) => {
      if (!topLevelIds.has(String(parentId))) {
        orphanReplies.push(...list);
      }
    });

    return {
      topLevelComments: [...topLevel, ...orphanReplies],
      replyMap: repliesByParent,
    };
  }, [comments]);

  const currentUserInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  // Close menu on outside click and Escape
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        if (onToggleMenu) {
          onToggleMenu(null);
        } else {
          setLocalMenuOpen(false);
        }
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (onToggleMenu) {
          onToggleMenu(null);
        } else {
          setLocalMenuOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen, onToggleMenu]);

  // Field Mapping
  const authorName = authorId?.name || 'Anonymous';
  const authorAvatar = authorId?.avatarUrl || '';
  const authorHandle = `@${authorName.toLowerCase().replace(/\s+/g, '_')}`;
  const relativeTime = formatRelativeTime(createdAt);
  const authorUserId = authorId?._id || (typeof authorId === 'string' ? authorId : null);
  const currentUserId = user?._id || user?.id;
  const isSelf = Boolean(
    currentUserId &&
      authorUserId &&
      currentUserId.toString() === authorUserId.toString()
  );

  // Follow State: in-feed follow button
  const [isAuthorFollowed, setIsAuthorFollowed] = useState(Boolean(post.isAuthorFollowed));
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  useEffect(() => {
    setIsAuthorFollowed(Boolean(post.isAuthorFollowed));
  }, [post.isAuthorFollowed]);

  const handleFollowToggle = async (e) => {
    e.stopPropagation();
    if (!user) {
      openAuthModal({ mode: 'login', reason: `Sign in to follow ${authorName}.` });
      return;
    }
    if (!authorUserId || isFollowLoading) return;
    const next = !isAuthorFollowed;
    setIsAuthorFollowed(next);
    setIsFollowLoading(true);

    try {
      if (next) {
        await api.post(`/users/${authorUserId}/follow`);
        toast.success(`Following ${authorName}`);
      } else {
        await api.delete(`/users/${authorUserId}/follow`);
        toast.success(`Unfollowed ${authorName}`);
      }
    } catch (err) {
      setIsAuthorFollowed(!next);
      const msg = err.response?.data?.error || 'Failed to update follow';
      toast.error(msg);
    } finally {
      setIsFollowLoading(false);
    }
  };

  // Type badge logic with exception rule
  let badgeLabel = '';
  let badgeStyle = '';

  if (mediaType === 'poll' || postType === 'poll') {
    badgeLabel = 'Poll';
    badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (mediaType === 'code' || postType === 'code') {
    badgeLabel = 'Code';
    badgeStyle = 'bg-indigo-50 text-indigo-700 border-indigo-200';
  } else if (postType === 'media' || mediaType === 'image' || mediaType === 'video') {
    badgeLabel = 'Media';
    badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
  } else {
    switch (postType) {
      case 'question':
        badgeLabel = 'Question';
        badgeStyle = 'bg-sky-50 text-sky-700 border-sky-200';
        break;
      case 'showdev':
        badgeLabel = 'ShowDev';
        badgeStyle = 'bg-purple-50 text-purple-700 border-purple-200';
        break;
      case 'devtea':
        badgeLabel = 'DevTea';
        badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'discussion':
        badgeLabel = 'Discussion';
        badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
        break;
      case 'news':
        badgeLabel = 'News';
        badgeStyle = 'bg-blue-50 text-blue-700 border-blue-200';
        break;
      default:
        badgeLabel = 'Question';
        badgeStyle = 'bg-sky-50 text-sky-700 border-sky-200';
    }
  }

  // Voting action
  const handleVote = async (direction) => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to vote on threads.' });
      return;
    }
    if (isVoting) return;
    const nextVote = currentVote === direction ? 0 : direction;
    const scoreDiff = nextVote - currentVote;

    setCurrentVote(nextVote);
    setCurrentScore((prev) => prev + scoreDiff);
    setIsVoting(true);

    try {
      const res = await api.put('/votes', {
        targetType: 'Question',
        targetId: _id,
        value: nextVote === 0 ? currentVote : direction,
      });
      if (res.data?.voteScore !== undefined) {
        setCurrentScore(res.data.voteScore);
      }
      if (res.data?.myVote !== undefined) {
        setCurrentVote(res.data.myVote);
      }
    } catch (err) {
      setCurrentVote(currentVote);
      setCurrentScore((prev) => prev - scoreDiff);
      const msg = err.response?.data?.error || 'Vote failed to register';
      toast.error(msg);
    } finally {
      setIsVoting(false);
    }
  };

  // Owner Delete Handler
  const handleDeletePost = async () => {
    try {
      await api.delete(`/questions/${_id}`);
      toast.success('Post deleted');
      setShowDeleteModal(false);
      onPostDeleted?.(_id);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete post');
    }
  };

  const closeDropdownMenu = () => {
    if (onToggleMenu) onToggleMenu(null);
    setLocalMenuOpen(false);
  };

  // Bookmark action (shared bookmark state)
  const handleBookmarkToggle = async (e) => {
    if (e) e.stopPropagation();
    if (!user) {
      closeDropdownMenu();
      openAuthModal({ mode: 'login', reason: 'Sign in to save posts to your bookmarks.' });
      return;
    }
    if (isBookmarking) return;

    const nextState = !isBookmarked;
    setIsBookmarked(nextState);
    setIsBookmarking(true);

    try {
      if (nextState) {
        await api.post(`/questions/${_id}/bookmark`);
        toast.success('Post saved to bookmarks');
      } else {
        await api.delete(`/questions/${_id}/bookmark`);
        toast.success('Bookmark removed');
      }
      onBookmarkChange?.(_id, nextState);
    } catch (err) {
      setIsBookmarked(!nextState);
      toast.error('Failed to update bookmark');
    } finally {
      setIsBookmarking(false);
      if (onToggleMenu) onToggleMenu(null);
      setLocalMenuOpen(false);
    }
  };

  // Copy link action (Shared between Share button and 3-dots Copy Link)
  const handleCopyLink = (e) => {
    if (e) e.stopPropagation();
    const url = `${window.location.origin}/questions/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copied');
    if (onToggleMenu) onToggleMenu(null);
    setLocalMenuOpen(false);
  };

  // Repost action with real backend persistence & optimistic updates
  const handleRepostToggle = async (e) => {
    e.stopPropagation();
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to repost threads.' });
      return;
    }
    if (isReposting) return;
    const next = !isReposted;
    setIsReposted(next);
    setRepostCount((prev) => (next ? prev + 1 : Math.max(0, prev - 1)));
    setIsReposting(true);

    try {
      if (next) {
        const res = await api.post(`/questions/${_id}/repost`);
        if (res.data?.repostCount !== undefined) {
          setRepostCount(res.data.repostCount);
        }
        toast.success('Reposted to your feed');
      } else {
        const res = await api.delete(`/questions/${_id}/repost`);
        if (res.data?.repostCount !== undefined) {
          setRepostCount(res.data.repostCount);
        }
        toast.success('Repost removed');
      }
    } catch (err) {
      setIsReposted(!next);
      setRepostCount((prev) => (next ? Math.max(0, prev - 1) : prev + 1));
      const msg = err.response?.data?.error || 'Failed to update repost';
      toast.error(msg);
    } finally {
      setIsReposting(false);
    }
  };

  // Author initials for avatar fallback
  const initials = authorName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <article
      data-testid="post-card"
      className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/90 transition-all hover:border-slate-300 hover:shadow-card-hover relative"
    >
      {/* Post Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
          {/* Avatar */}
          <Link
            to={authorUserId ? `/users/${authorUserId}` : '#'}
            onClick={(e) => e.stopPropagation()}
            className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 ring-2 ring-emerald-500/10 overflow-hidden hover:opacity-90 transition-opacity cursor-pointer"
          >
            {authorAvatar ? (
              <img
                src={authorAvatar}
                alt={authorName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span>{initials || 'U'}</span>
            )}
          </Link>

          {/* Author Name & Handle */}
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            <Link
              to={authorUserId ? `/users/${authorUserId}` : '#'}
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-sm text-slate-900 hover:text-emerald-700 transition-colors"
            >
              {authorName}
            </Link>
            <span className="text-xs text-slate-400 font-normal">{authorHandle}</span>

            {/* Follow Chip: shows "+ Follow" if not followed; flips to "Following" when clicked */}
            {!isSelf && authorUserId && (
              <button
                type="button"
                onClick={handleFollowToggle}
                disabled={isFollowLoading}
                className={cn(
                  'ml-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer',
                  isAuthorFollowed
                    ? 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300'
                )}
                title={isAuthorFollowed ? `Following ${authorName} (click to unfollow)` : `Follow ${authorName}`}
              >
                {isAuthorFollowed ? 'Following' : '+ Follow'}
              </button>
            )}

            {/* Community Chip */}
            {communityId && (
              <>
                <span className="text-slate-300 text-xs">·</span>
                <Link
                  to={`/communities/${communityId.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-all hover:opacity-80"
                  style={{
                    backgroundColor: `${communityId.baseColor || '#10b981'}15`,
                    color: communityId.baseColor || '#059669',
                    borderColor: `${communityId.baseColor || '#10b981'}30`,
                  }}
                >
                  <span>ask/{communityId.slug}</span>
                </Link>
              </>
            )}

            <span className="text-slate-300 text-xs">·</span>
            <span className="text-xs text-slate-400">{relativeTime}</span>
          </div>
        </div>

        {/* Post Type / Media Badge */}
        <span
          className={cn(
            'px-2.5 py-1 text-xs font-semibold rounded-lg border shrink-0',
            badgeStyle
          )}
        >
          {badgeLabel}
        </span>
      </div>

      {/* Post Title */}
      <h2 className="mt-2.5 font-semibold text-base text-slate-900 leading-snug">
        <Link
          to={`/questions/${slug}`}
          className="hover:text-emerald-600 transition-colors line-clamp-2"
        >
          {title}
        </Link>
      </h2>

      {/* Post Body Snippet */}
      {body && (
        <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
          {body}
        </p>
      )}

      {/* Media Renderer */}
      <PostMedia
        questionId={_id}
        slug={slug}
        title={title}
        mediaType={mediaType}
        mediaUrl={mediaUrl}
        codeSnippet={codeSnippet}
        codeLanguage={codeLanguage}
        pollOptions={pollOptions}
        userVotedOption={userVotedOption}
      />

      {/* Tags Row */}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTagClick?.(tag);
              }}
              className="px-2 py-0.5 text-xs font-mono rounded-lg bg-slate-100/90 text-slate-600 hover:bg-slate-200 border border-slate-200/80 transition-colors cursor-pointer"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Footer Action Row */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {/* Votes Pill */}
          <div className="inline-flex items-center bg-slate-100/80 rounded-xl p-0.5 border border-slate-200/60 shadow-2xs">
            <button
              type="button"
              onClick={() => handleVote(1)}
              title="Upvote"
              className={cn(
                'p-1 rounded-lg transition-all active:scale-90 cursor-pointer',
                currentVote === 1
                  ? 'text-emerald-700 bg-emerald-100 font-bold'
                  : 'text-slate-500 hover:text-emerald-700 hover:bg-slate-200/60'
              )}
            >
              <ArrowBigUp className={cn('w-4 h-4', currentVote === 1 && 'fill-emerald-600')} />
            </button>

            <span
              title={`${currentScore} total votes`}
              className={cn(
                'font-mono text-xs font-bold px-1.5 tabular-nums min-w-[2ch] text-center select-all cursor-default',
                currentVote === 1 && 'text-emerald-700',
                currentVote === -1 && 'text-rose-600',
                currentVote === 0 && 'text-slate-800'
              )}
            >
              {currentScore}
            </span>

            <button
              type="button"
              onClick={() => handleVote(-1)}
              title="Downvote"
              className={cn(
                'p-1 rounded-lg transition-all active:scale-90 cursor-pointer',
                currentVote === -1
                  ? 'text-rose-700 bg-rose-100 font-bold'
                  : 'text-slate-500 hover:text-rose-600 hover:bg-slate-200/60'
              )}
            >
              <ArrowBigDown className={cn('w-4 h-4', currentVote === -1 && 'fill-rose-600')} />
            </button>
          </div>

          {/* Comment Count Accordion Toggle Button */}
          <button
            type="button"
            onClick={handleToggleComments}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer',
              showComments
                ? 'text-emerald-700 bg-emerald-50 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            )}
            title={showComments ? 'Collapse discussion' : 'Expand discussion'}
          >
            <MessageSquare className={cn('w-4 h-4', showComments ? 'text-emerald-600' : 'text-slate-400')} />
            <span>{commentCount} {commentCount === 1 ? 'Comment' : 'Comments'}</span>
          </button>

          {/* Repost Button: Optimistic local toggle only per spec */}
          <button
            type="button"
            onClick={handleRepostToggle}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer',
              isReposted
                ? 'text-emerald-700 bg-emerald-50 font-semibold'
                : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-100'
            )}
            title={isReposted ? 'Undo Repost' : 'Repost thread'}
          >
            <Repeat2 className={cn('w-4 h-4', isReposted && 'text-emerald-600 stroke-[2.5]')} />
            <span>{repostCount > 0 ? repostCount : 'Repost'}</span>
          </button>
        </div>

        {/* Right Actions: Bookmark, Share, 3-Dots Menu */}
        <div className="flex items-center gap-1 relative" ref={menuRef}>
          {/* Bookmark Button */}
          <button
            type="button"
            onClick={handleBookmarkToggle}
            className={cn(
              'p-2 rounded-xl transition-colors cursor-pointer',
              isBookmarked
                ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            )}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
          >
            <Bookmark className={cn('w-4 h-4', isBookmarked && 'fill-emerald-600 text-emerald-600')} />
          </button>

          {/* Share Button (Copies Link + toast "Link copied") */}
          <button
            type="button"
            onClick={handleCopyLink}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Share post (Copy Link)"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* 3-Dots Dropdown Trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleMenu) {
                onToggleMenu(isMenuOpen ? null : _id);
              } else {
                setLocalMenuOpen(!localMenuOpen);
              }
            }}
            className={cn(
              'p-2 rounded-xl transition-colors cursor-pointer',
              isMenuOpen
                ? 'bg-slate-100 text-slate-800'
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            )}
            title="More actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {/* 3-Dots Dropdown Menu */}
          {isMenuOpen && (
            <div className="absolute right-0 bottom-full mb-1.5 w-48 bg-white border border-slate-200/90 rounded-2xl shadow-xl py-1.5 z-40 animate-in fade-in-50 zoom-in-95">
              {/* Save Post (shares bookmark state) */}
              <button
                type="button"
                onClick={handleBookmarkToggle}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-left"
              >
                <Bookmark className={cn('w-4 h-4', isBookmarked ? 'fill-emerald-600 text-emerald-600' : 'text-slate-400')} />
                <span>{isBookmarked ? 'Unsave Post' : 'Save Post'}</span>
              </button>

              {/* Copy Link */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-left"
              >
                <Link2 className="w-4 h-4 text-slate-400" />
                <span>Copy Link</span>
              </button>

              {/* Not Interested (Hides post from current list) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onToggleMenu) onToggleMenu(null);
                  setLocalMenuOpen(false);
                  onHidePost?.(_id);
                  toast.success('Post hidden from feed');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-left"
              >
                <EyeOff className="w-4 h-4 text-slate-400" />
                <span>Not Interested</span>
              </button>

              {/* Owner Edit / Delete */}
              {isSelf && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeDropdownMenu();
                      setShowEditModal(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-left"
                  >
                    <Pencil className="w-4 h-4 text-indigo-500" />
                    <span>Edit Post</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeDropdownMenu();
                      setShowDeleteModal(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50/80 transition-colors cursor-pointer text-left"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span>Delete Post</span>
                  </button>
                </>
              )}

              {/* Report */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closeDropdownMenu();
                  if (!user) {
                    openAuthModal({ mode: 'login', reason: 'Sign in to report inappropriate content.' });
                    return;
                  }
                  setShowReportModal(true);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50/80 transition-colors cursor-pointer text-left border-t border-slate-100 mt-1 pt-1.5"
              >
                <Flag className="w-4 h-4 text-rose-500" />
                <span>Report</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* INLINE EXPANDABLE COMMENTS ACCORDION */}
      {showComments && (
        <div
          data-testid="inline-comments-section"
          className="mt-3.5 pt-3.5 border-t border-slate-100/90 space-y-3.5 transition-all animate-in fade-in-50 duration-200"
        >
          {/* Top Add Comment Input */}
          <form onSubmit={handlePostTopComment} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 ring-2 ring-emerald-500/10 overflow-hidden">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span>{currentUserInitials}</span>
              )}
            </div>
            <div className="relative flex-1">
              <input
                type="text"
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handlePostTopComment(e);
                  }
                }}
                placeholder="Add a comment..."
                className="w-full text-xs py-2 px-3.5 pr-16 bg-slate-50 border border-slate-200/90 rounded-full focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 outline-none text-slate-800 placeholder:text-slate-400 transition"
              />
              <button
                type="submit"
                disabled={isPostingComment || !newCommentText.trim() || newCommentText.trim().length < 3}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white text-xs font-semibold rounded-full transition cursor-pointer flex items-center gap-1"
              >
                {isPostingComment ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Post'}
              </button>
            </div>
          </form>

          {/* Loading State */}
          {loadingComments ? (
            <div className="flex items-center justify-center py-5 text-slate-400 gap-2 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>Loading discussion...</span>
            </div>
          ) : topLevelComments.length === 0 ? (
            /* Empty State */
            <div className="py-5 text-center text-slate-400 space-y-1 bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
              <MessageSquare className="w-4 h-4 mx-auto text-slate-300" />
              <p className="text-xs font-medium text-slate-500">No comments yet — start the discussion</p>
            </div>
          ) : (
            /* Comments List */
            <div className="space-y-3.5 pt-1">
              {topLevelComments.map((comment) => {
                const commentAuthor = comment.authorId || {};
                const authorName = commentAuthor.name || 'Anonymous';
                const authorHandle = getHandle(authorName);
                const relativeTime = formatRelativeTime(comment.createdAt);
                const replies = replyMap.get(String(comment._id)) || [];

                return (
                  <div key={comment._id} className="space-y-2 group">
                    <div className="flex items-start gap-2.5">
                      {/* Avatar */}
                      <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-[10px] flex items-center justify-center shrink-0 ring-1 ring-emerald-500/10 overflow-hidden mt-0.5">
                        {commentAuthor.avatarUrl ? (
                          <img src={commentAuthor.avatarUrl} alt={authorName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{getInitials(authorName)}</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Header: Name, Handle, Time */}
                        <div className="flex items-center gap-1.5 flex-wrap text-xs">
                          <span className="font-semibold text-slate-800 text-[12px]">{authorName}</span>
                          <span className="text-[11px] text-slate-400">@{authorHandle}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-[11px] text-slate-400">{relativeTime}</span>
                        </div>

                        {/* Body */}
                        <p className="mt-1 text-xs text-slate-700 leading-relaxed break-words whitespace-pre-wrap">
                          <CommentBodyText text={comment.displayBody || comment.body} />
                        </p>

                        {/* Reply Button */}
                        <div className="mt-1 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveReplyId(activeReplyId === comment._id ? null : comment._id);
                              setReplyText('');
                            }}
                            className="text-[11px] font-medium text-slate-400 hover:text-emerald-700 transition cursor-pointer flex items-center gap-1"
                          >
                            <Reply className="w-3 h-3" />
                            <span>Reply</span>
                          </button>
                        </div>

                        {/* Inline Reply Input */}
                        {activeReplyId === comment._id && (
                          <div className="mt-2.5 flex items-center gap-2">
                            <input
                              type="text"
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  handlePostReply(comment._id, commentAuthor);
                                }
                              }}
                              placeholder={`Reply to @${authorHandle}...`}
                              className="flex-1 text-xs py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-emerald-500 outline-none text-slate-800 placeholder:text-slate-400"
                              autoFocus
                            />
                            <button
                              type="button"
                              disabled={isPostingReply || !replyText.trim() || replyText.trim().length < 3}
                              onClick={() => handlePostReply(comment._id, commentAuthor)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-semibold rounded-lg transition cursor-pointer flex items-center gap-1"
                            >
                              {isPostingReply ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Reply'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveReplyId(null);
                                setReplyText('');
                              }}
                              className="px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}

                        {/* Indented Replies (ONE level) */}
                        {replies.length > 0 && (
                          <div className="ml-2 sm:ml-3 border-l-2 border-slate-100 pl-3 space-y-2.5 mt-2.5">
                            {replies.map((reply) => {
                              const replyAuthor = reply.authorId || {};
                              const replyAuthorName = replyAuthor.name || 'Anonymous';
                              const replyAuthorHandle = getHandle(replyAuthorName);
                              const replyTime = formatRelativeTime(reply.createdAt);

                              return (
                                <div key={reply._id} className="flex items-start gap-2 pt-0.5">
                                  <div className="w-6 h-6 rounded-full bg-slate-900 text-white font-bold text-[9px] flex items-center justify-center shrink-0 ring-1 ring-emerald-500/10 overflow-hidden mt-0.5">
                                    {replyAuthor.avatarUrl ? (
                                      <img src={replyAuthor.avatarUrl} alt={replyAuthorName} className="w-full h-full object-cover" />
                                    ) : (
                                      <span>{getInitials(replyAuthorName)}</span>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                      <span className="font-semibold text-slate-800 text-[11px]">{replyAuthorName}</span>
                                      <span className="text-[10px] text-slate-400">@{replyAuthorHandle}</span>
                                      <span className="text-slate-300">·</span>
                                      <span className="text-[10px] text-slate-400">{replyTime}</span>
                                    </div>
                                    <p className="mt-0.5 text-xs text-slate-700 leading-relaxed break-words whitespace-pre-wrap">
                                      <CommentBodyText text={reply.displayBody || reply.body} />
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {/* Report Modal */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        targetType="Question"
        targetId={_id}
        targetTitle={title}
      />

      {/* Owner Edit Post Modal */}
      <EditPostModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        post={post}
        onUpdated={(updated) => onPostUpdated?.(updated)}
      />

      {/* Owner Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeletePost}
        title="Delete Post"
        description="Are you sure you want to delete this post? All comments, votes, and bookmarks on it will also be removed."
        confirmLabel="Delete Post"
      />
    </article>
  );
}
