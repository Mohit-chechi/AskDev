import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Eye,
  Clock,
  Sparkles,
  Share2,
  Flag,
  MessageSquare,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Send,
  Flame,
  Bookmark,
  Pencil,
  Trash2,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { Button } from '@/components/ui/Button';
import { VoteControl } from '@/components/ui/VoteControl';
import { TagChip } from '@/components/ui/TagChip';
import { Avatar } from '@/components/ui/Avatar';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { toast } from '@/components/ui/Toaster';
import { formatRelativeTime, formatMetric, cn } from '@/lib/utils';
import { PostMedia } from '@/components/feed/PostMedia';
import { ReportModal } from '@/components/feed/ReportModal';
import { EditPostModal } from '@/components/feed/EditPostModal';
import { ConfirmDeleteModal } from '@/components/feed/ConfirmDeleteModal';

export function QuestionDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [comments, setComments] = useState([]);
  const [answerComments, setAnswerComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Answer sort
  const [answerSort, setAnswerSort] = useState('votes'); // 'votes' | 'newest'

  // Answer submission state
  const [newAnswerBody, setNewAnswerBody] = useState('');
  const [answerTab, setAnswerTab] = useState('write'); // 'write' | 'preview'
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  // Comment submission state: maps targetId -> string
  const [activeCommentForm, setActiveCommentForm] = useState(null); // targetId
  const [commentInputs, setCommentInputs] = useState({});
  const [submittingComment, setSubmittingComment] = useState(false);

  // Bookmark, Report & Owner Edit/Delete State
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);
  const [reportTarget, setReportTarget] = useState(null); // { targetType, targetId, targetTitle }
  const [showEditPostModal, setShowEditPostModal] = useState(false);
  const [showDeletePostModal, setShowDeletePostModal] = useState(false);

  // Answer Edit / Delete State
  const [editingAnswerId, setEditingAnswerId] = useState(null);
  const [editingAnswerBody, setEditingAnswerBody] = useState('');
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [deleteAnswerTargetId, setDeleteAnswerTargetId] = useState(null);

  // Fetch question and details
  const fetchQuestionDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/questions/${slug}`);
      const data = res.data;
      setQuestion(data.question);
      setIsBookmarked(Boolean(data.question?.isBookmarked));
      setAnswers(data.answers || []);
      setComments(data.comments || []);

      const hydratedAnswerComments = {};
      (data.answers || []).forEach((ans) => {
        hydratedAnswerComments[ans._id] = ans.comments || [];
      });
      setAnswerComments(hydratedAnswerComments);
    } catch (err) {
      console.error('Failed to load question detail:', err);
      setError(err.response?.data?.error || 'Question not found');
    } finally {
      setLoading(false);
    }
  }, [slug, user?._id]);

  useEffect(() => {
    setReportTarget(null);
    setShowEditPostModal(false);
    setShowDeletePostModal(false);
    setEditingAnswerId(null);
    setEditingAnswerBody('');
    setDeleteAnswerTargetId(null);
    setActiveCommentForm(null);
    setCommentInputs({});
    fetchQuestionDetail();
  }, [fetchQuestionDetail]);

  // Is current logged in user the author of this question?
  const isQuestionAuthor = Boolean(
    user &&
    question &&
    String(user._id) === String(question.authorId?._id || question.authorId)
  );

  // Vote on Question
  const handleQuestionVote = async (newDirection) => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to vote on this post.' });
      return;
    }
    const oldScore = question.voteScore;
    const oldMyVote = question.myVote || 0;
    const scoreDelta = newDirection - oldMyVote;

    // Optimistic UI update
    setQuestion((prev) => ({
      ...prev,
      voteScore: prev.voteScore + scoreDelta,
      myVote: newDirection,
    }));

    try {
      const res = await api.put('/votes', {
        targetType: 'Question',
        targetId: question._id,
        value: newDirection === 0 ? oldMyVote : newDirection, // Sending same direction toggles off in API
      });
      setQuestion((prev) => ({
        ...prev,
        voteScore: res.data.voteScore,
        myVote: res.data.myVote,
      }));
      toast.success(
        res.data.myVote === 0
          ? 'Vote withdrawn'
          : res.data.myVote === 1
          ? 'Question upvoted (+1)'
          : 'Question downvoted (-1)'
      );
    } catch (err) {
      // Revert optimistic update
      setQuestion((prev) => ({
        ...prev,
        voteScore: oldScore,
        myVote: oldMyVote,
      }));
      toast.error(err.response?.data?.error || 'Failed to submit vote');
    }
  };

  // Vote on Answer
  const handleAnswerVote = async (answerId, newDirection) => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to vote on answers.' });
      return;
    }

    const targetAnswer = answers.find((a) => a._id === answerId);
    if (!targetAnswer) return;

    const oldScore = targetAnswer.voteScore;
    const oldMyVote = targetAnswer.myVote || 0;
    const scoreDelta = newDirection - oldMyVote;

    // Optimistic UI update
    setAnswers((prev) =>
      prev.map((a) =>
        a._id === answerId
          ? { ...a, voteScore: a.voteScore + scoreDelta, myVote: newDirection }
          : a
      )
    );

    try {
      const res = await api.put('/votes', {
        targetType: 'Answer',
        targetId: answerId,
        value: newDirection === 0 ? oldMyVote : newDirection,
      });
      setAnswers((prev) =>
        prev.map((a) =>
          a._id === answerId
            ? { ...a, voteScore: res.data.voteScore, myVote: res.data.myVote }
            : a
        )
      );
      toast.success(
        res.data.myVote === 0
          ? 'Vote withdrawn'
          : res.data.myVote === 1
          ? 'Answer upvoted (+1)'
          : 'Answer downvoted (-1)'
      );
    } catch (err) {
      // Revert optimistic update
      setAnswers((prev) =>
        prev.map((a) =>
          a._id === answerId ? { ...a, voteScore: oldScore, myVote: oldMyVote } : a
        )
      );
      toast.error(err.response?.data?.error || 'Failed to submit vote');
    }
  };

  // Accept / Unaccept Answer (Asker only)
  const handleToggleAccept = async (answerId) => {
    if (!isQuestionAuthor) {
      toast.error('Only the question author can accept an answer');
      return;
    }

    try {
      const res = await api.post(`/answers/${answerId}/accept`);
      const { isAccepted, acceptedAnswerId } = res.data;

      // Update question accepted state
      setQuestion((prev) => ({
        ...prev,
        acceptedAnswerId: acceptedAnswerId,
        isAccepted: Boolean(acceptedAnswerId),
      }));

      // Update answers list accepted flags
      setAnswers((prev) =>
        prev.map((a) => ({
          ...a,
          isAccepted: a._id === answerId ? isAccepted : false,
        }))
      );

      toast.success(
        isAccepted
          ? 'Answer marked as accepted solution (+15 reputation awarded to author)'
          : 'Answer unmarked as accepted solution'
      );
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to toggle accepted state');
    }
  };

  // Submit Answer
  const handlePostAnswer = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to submit an answer.' });
      return;
    }
    if (newAnswerBody.trim().length < 10) {
      toast.error('Answer body must be at least 10 characters');
      return;
    }

    setSubmittingAnswer(true);
    try {
      const res = await api.post(`/questions/${question._id}/answers`, {
        body: newAnswerBody.trim(),
      });
      const newAnswer = res.data.answer;
      setAnswers((prev) => [...prev, newAnswer]);
      setQuestion((prev) => ({ ...prev, answerCount: (prev.answerCount || 0) + 1 }));
      setNewAnswerBody('');
      setAnswerTab('write');
      toast.success('Your answer has been posted!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post answer');
    } finally {
      setSubmittingAnswer(false);
    }
  };

  // Submit Comment (on Question or on Answer)
  const handlePostComment = async (targetType, targetId) => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to post a comment.' });
      return;
    }
    const text = (commentInputs[targetId] || '').trim();
    if (text.length < 5) {
      toast.error('Comment must be at least 5 characters');
      return;
    }

    setSubmittingComment(true);
    try {
      const res = await api.post('/comments', {
        targetType,
        targetId,
        body: text,
      });
      const newComment = res.data.comment;

      if (targetType === 'Question') {
        setComments((prev) => [...prev, newComment]);
      } else {
        setAnswerComments((prev) => ({
          ...prev,
          [targetId]: [...(prev[targetId] || []), newComment],
        }));
      }

      setCommentInputs((prev) => ({ ...prev, [targetId]: '' }));
      setActiveCommentForm(null);
      toast.success('Comment posted');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Question link copied to clipboard!');
    }
  };

  // Toggle Bookmark
  const handleToggleBookmark = async () => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: 'Sign in to save posts to your bookmarks.' });
      return;
    }
    if (!question?._id || isBookmarking) return;
    const nextState = !isBookmarked;
    setIsBookmarked(nextState);
    setIsBookmarking(true);
    try {
      if (nextState) {
        await api.post(`/questions/${question._id}/bookmark`);
        toast.success('Post saved to bookmarks');
      } else {
        await api.delete(`/questions/${question._id}/bookmark`);
        toast.success('Removed from bookmarks');
      }
    } catch (err) {
      setIsBookmarked(!nextState);
      toast.error(err.response?.data?.error || 'Failed to update bookmark');
    } finally {
      setIsBookmarking(false);
    }
  };

  // Post updated callback
  const handlePostUpdated = (updatedQuestion) => {
    if (!updatedQuestion) return;
    setQuestion((prev) => ({ ...prev, ...updatedQuestion }));
    if (updatedQuestion.slug && updatedQuestion.slug !== slug) {
      navigate(`/questions/${updatedQuestion.slug}`, { replace: true });
    }
  };

  // Delete Question
  const handleDeleteQuestion = async () => {
    if (!question?._id) return;
    try {
      await api.delete(`/questions/${question._id}`);
      toast.success('Post deleted');
      setShowDeletePostModal(false);
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete post');
    }
  };

  // Edit Answer
  const handleSaveAnswerEdit = async (answerId) => {
    if (savingAnswer) return;
    if (editingAnswerBody.trim().length < 10) {
      toast.error('Answer body must be at least 10 characters');
      return;
    }
    setSavingAnswer(true);
    try {
      const res = await api.put(`/answers/${answerId}`, { body: editingAnswerBody.trim() });
      const updated = res.data.answer;
      setAnswers((prev) =>
        prev.map((a) => (a._id === answerId ? { ...a, body: updated.body, updatedAt: updated.updatedAt } : a))
      );
      setEditingAnswerId(null);
      setEditingAnswerBody('');
      toast.success('Answer updated');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update answer');
    } finally {
      setSavingAnswer(false);
    }
  };

  // Delete Answer
  const handleDeleteAnswer = async () => {
    if (!deleteAnswerTargetId) return;
    try {
      await api.delete(`/answers/${deleteAnswerTargetId}`);
      const deletedAns = answers.find((a) => a._id === deleteAnswerTargetId);
      setAnswers((prev) => prev.filter((a) => a._id !== deleteAnswerTargetId));
      setQuestion((prev) => ({
        ...prev,
        answerCount: Math.max(0, (prev.answerCount || 1) - 1),
        acceptedAnswerId: deletedAns?.isAccepted ? null : prev.acceptedAnswerId,
      }));
      toast.success('Answer deleted');
      setDeleteAnswerTargetId(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete answer');
    }
  };

  // Delete Comment (own comment)
  const handleDeleteComment = async (targetType, targetId, commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      if (targetType === 'Question') {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      } else {
        setAnswerComments((prev) => ({
          ...prev,
          [targetId]: (prev[targetId] || []).filter((c) => c._id !== commentId),
        }));
      }
      toast.success('Comment deleted');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete comment');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="detail" count={1} />
        <SkeletonLoader type="question-card" count={2} />
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="font-display text-xl font-bold text-slate-900">
          Question Not Found
        </h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          {error || "The question you're looking for doesn't exist or has been removed."}
        </p>
        <Button variant="secondary" onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Feed
        </Button>
      </div>
    );
  }

  // Sorted answers: Accepted answers always first, then by score or date
  const sortedAnswers = [...answers].sort((a, b) => {
    if (a.isAccepted && !b.isAccepted) return -1;
    if (!a.isAccepted && b.isAccepted) return 1;
    if (answerSort === 'newest') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    return (b.voteScore || 0) - (a.voteScore || 0);
  });

  const questionAuthor = question.author || question.authorId || {};
  const hasAccepted = Boolean(question.acceptedAnswerId) || question.isAccepted;
  const resolvedUserVotedOption =
    question.userVotedOption ??
    (() => {
      if (!user?._id || !Array.isArray(question.votedBy)) return null;
      const match = question.votedBy.find(
        (v) => String(v.userId?._id || v.userId) === String(user._id)
      );
      return match ? match.optionIndex : null;
    })();

  return (
    <div className="w-full space-y-6 pb-16">
      {/* Back button */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-primary transition-colors select-none"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Questions</span>
        </Link>
      </div>

      {/* QUESTION HEADER SECTION */}
      <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4">
          <h1 className="font-display font-bold text-xl sm:text-2xl lg:text-[1.75rem] text-slate-900 tracking-tight leading-snug">
            {question.title}
          </h1>

          <div className="shrink-0">
            <Button
              variant="glow"
              size="sm"
              onClick={() => navigate('/ask')}
              className="gap-1.5"
            >
              <span>Ask Question</span>
            </Button>
          </div>
        </div>

        {/* Metadata & Actions Strip */}
        <div className="flex flex-wrap items-center justify-between gap-y-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {/* Status Flair */}
            {question.communityId?.slug && (
              <Link
                to={`/communities/${question.communityId.slug}`}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition hover:opacity-80"
                style={{
                  backgroundColor: `${question.communityId.baseColor || '#10b981'}15`,
                  color: question.communityId.baseColor || '#059669',
                  borderColor: `${question.communityId.baseColor || '#10b981'}35`,
                }}
              >
                <span>r/{question.communityId.name || question.communityId.slug}</span>
              </Link>
            )}
            {hasAccepted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Solved</span>
              </span>
            )}
            {question.voteScore >= 5 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 font-semibold text-[11px]">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>Trending</span>
              </span>
            )}

            <span className="flex items-center gap-1.5 text-slate-600">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span>Asked <strong>{formatRelativeTime(question.createdAt)}</strong></span>
            </span>

            <span className="text-slate-300">•</span>

            <span className="flex items-center gap-1.5 text-slate-600">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              <span>Viewed <strong>{formatMetric(question.viewCount ?? question.views ?? 0)} times</strong></span>
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-primary hover:bg-white text-xs font-medium transition-colors cursor-pointer"
            >
              <Share2 className="w-3 h-3" />
              <span>Share</span>
            </button>
            <button
              type="button"
              disabled={isBookmarking}
              onClick={handleToggleBookmark}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer',
                isBookmarked
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold hover:bg-emerald-100'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-primary hover:bg-white'
              )}
            >
              <Bookmark className={cn('w-3 h-3', isBookmarked && 'fill-emerald-600 text-emerald-600')} />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>
            {isQuestionAuthor && (
              <>
                <button
                  type="button"
                  onClick={() => setShowEditPostModal(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 text-xs font-medium transition-colors cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeletePostModal(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 text-xs font-medium transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* TWO-COLUMN MAIN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT + CENTER COLUMN: Question Body, Answers, Submission (lg:col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
          {/* QUESTION ARTICLE */}
          <article className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 relative">
            {/* Condition 3 Derived: Horizontal vote bar on mobile */}
            <div className="sm:hidden mb-4">
              <VoteControl
                orientation="horizontal"
                voteScore={question.voteScore}
                myVote={question.myVote || 0}
                onVote={handleQuestionVote}
                isAuthor={isQuestionAuthor}
              />
            </div>

            <div className="flex gap-6 items-start">
              {/* Vote gutter (desktop) */}
              <div className="hidden sm:block shrink-0">
                <VoteControl
                  voteScore={question.voteScore}
                  myVote={question.myVote || 0}
                  onVote={handleQuestionVote}
                  isAuthor={isQuestionAuthor}
                />
              </div>

              {/* Main Content */}
              <div className="flex-1 min-w-0 space-y-5">
                {/* Formatted Markdown Body */}
                <MarkdownRenderer content={question.body} />

                {/* Post Attachments (Code, Image, Video, GIF, Poll, Doc) */}
                <PostMedia
                  questionId={question._id}
                  slug={question.slug}
                  title={question.title}
                  mediaType={question.mediaType}
                  mediaUrl={question.mediaUrl}
                  codeSnippet={question.codeSnippet}
                  codeLanguage={question.codeLanguage}
                  pollOptions={question.pollOptions}
                  userVotedOption={resolvedUserVotedOption}
                  onPollUpdated={(pollOptions, userVotedOption) =>
                    setQuestion((prev) => ({ ...prev, pollOptions, userVotedOption }))
                  }
                />

                {/* Tags List */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  {question.tags?.map((tag) => (
                    <TagChip
                      key={typeof tag === 'string' ? tag : tag.name || tag}
                      tag={typeof tag === 'string' ? tag : tag.name || tag}
                      onClick={() => navigate(`/?tag=${encodeURIComponent(typeof tag === 'string' ? tag : tag.name)}`)}
                    />
                  ))}
                </div>

                {/* Footer Meta & Author Card */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="hover:text-primary transition-colors cursor-pointer"
                    >
                      Share
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) {
                          openAuthModal({ mode: 'login', reason: 'Sign in to report inappropriate content.' });
                          return;
                        }
                        setReportTarget({
                          targetType: 'Question',
                          targetId: question._id,
                          targetTitle: question.title,
                        });
                      }}
                      className="inline-flex items-center gap-1 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Flag className="w-3 h-3" />
                      <span>Report</span>
                    </button>
                    {isQuestionAuthor && (
                      <>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => setShowEditPostModal(true)}
                          className="hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => setShowDeletePostModal(true)}
                          className="hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>

                  {/* Author Card */}
                  <Link
                    to={questionAuthor._id ? `/users/${questionAuthor._id}` : '/profile'}
                    className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 p-2.5 px-3.5 rounded-xl transition-colors group/author"
                  >
                    <Avatar
                      src={questionAuthor.avatarUrl}
                      name={questionAuthor.name || 'Anonymous'}
                      size="sm"
                      ring
                    />
                    <div className="flex flex-col text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-xs text-slate-900 group-hover/author:text-indigo-600 transition-colors">
                          {questionAuthor.name || 'Anonymous'}
                        </span>
                        {questionAuthor.role && questionAuthor.role !== 'user' && (
                          <span className="px-1.5 py-0.2 rounded bg-indigo-600 text-white text-[9px] font-bold uppercase">
                            {questionAuthor.role}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="font-mono text-amber-700 font-bold bg-amber-50 px-1 rounded border border-amber-200/60">
                          ✦ {formatMetric(questionAuthor.reputation || 0)}
                        </span>
                        <span>• asked {formatRelativeTime(question.createdAt)}</span>
                      </div>
                    </div>
                  </Link>
                </div>

                {/* Question Comments Section */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  {comments.map((comment) => {
                    const isCommentOwner =
                      user &&
                      String(user._id) === String(comment.authorId?._id || comment.authorId);
                    const cleanBody = comment.body?.replace(/^@\[reply:[a-f0-9]+\]\s*/i, '');
                    return (
                      <div
                        key={comment._id}
                        className="flex items-start gap-2 py-1.5 text-xs text-slate-600 border-b border-slate-100/60 last:border-b-0 group"
                      >
                        <p className="flex-1 leading-snug">
                          {cleanBody}
                          <span className="ml-1.5 text-primary font-medium">
                            — {comment.authorId?.name || 'User'}
                          </span>
                          <span className="ml-1 text-slate-400">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                        </p>
                        {isCommentOwner && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment('Question', question._id, comment._id)}
                            className="text-slate-300 hover:text-rose-600 transition-colors p-0.5 cursor-pointer"
                            title="Delete comment"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {/* Inline Add Comment Form */}
                  {activeCommentForm === question._id ? (
                    <div className="pt-2 flex flex-col gap-2">
                      <input
                        type="text"
                        value={commentInputs[question._id] || ''}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({
                            ...prev,
                            [question._id]: e.target.value,
                          }))
                        }
                        placeholder="Use comments to ask for clarification or suggest improvements (min 5 chars)..."
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-primary focus:bg-white"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          className="h-7 text-xs"
                          isLoading={submittingComment}
                          onClick={() => handlePostComment('Question', question._id)}
                        >
                          Add Comment
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs"
                          onClick={() => setActiveCommentForm(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveCommentForm(question._id)}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-hover font-semibold transition-colors pt-1 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Add a comment</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>

          {/* ANSWERS HEADER */}
          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display font-bold text-xl text-slate-900 tracking-tight">
                {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
              </h2>
              {hasAccepted && (
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-full flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                  <span>1 Accepted</span>
                </span>
              )}
            </div>

            {/* Answer Sort Toolbar */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs text-xs">
              <button
                type="button"
                onClick={() => setAnswerSort('votes')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors cursor-pointer',
                  answerSort === 'votes'
                    ? 'bg-primary text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Highest score
              </button>
              <button
                type="button"
                onClick={() => setAnswerSort('newest')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors cursor-pointer',
                  answerSort === 'newest'
                    ? 'bg-primary text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Date created
              </button>
            </div>
          </div>

          {/* ANSWERS LIST */}
          <div className="space-y-4">
            {sortedAnswers.map((answer) => {
              const isAccepted = Boolean(answer.isAccepted);
              const answerAuthor = answer.author || answer.authorId || {};
              const isAnswerAuthor = Boolean(
                user && String(user._id) === String(answerAuthor._id || answerAuthor)
              );
              const commentsList = answerComments[answer._id] || [];
              const isEditingThisAnswer = editingAnswerId === answer._id;

              return (
                <article
                  key={answer._id}
                  data-testid="answer-card"
                  className={cn(
                    'bg-white rounded-xl p-6 relative transition-all duration-200',
                    isAccepted
                      ? 'border-2 border-emerald-500/80 shadow-md shadow-emerald-500/5'
                      : 'border border-slate-200/80 shadow-sm'
                  )}
                >
                  {/* Emerald left edge accent for accepted answer */}
                  {isAccepted && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-emerald-500 via-teal-500 to-emerald-600 rounded-l-xl" />
                  )}

                  {/* Condition 3 Derived: Horizontal vote bar on mobile */}
                  <div className="sm:hidden mb-4 flex items-center justify-between">
                    <VoteControl
                      orientation="horizontal"
                      voteScore={answer.voteScore}
                      myVote={answer.myVote || 0}
                      onVote={(dir) => handleAnswerVote(answer._id, dir)}
                      isAuthor={isAnswerAuthor}
                    />

                    {/* Accept button on mobile */}
                    {isQuestionAuthor && (
                      <button
                        type="button"
                        onClick={() => handleToggleAccept(answer._id)}
                        className={cn(
                          'p-2 rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold select-none cursor-pointer',
                          isAccepted
                            ? 'bg-emerald-500 text-white shadow-xs shadow-emerald-500/30'
                            : 'bg-slate-100 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50'
                        )}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>{isAccepted ? 'Accepted' : 'Accept'}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex gap-6 items-start">
                    {/* Left Vote Column & Accept Checkmark (desktop) */}
                    <div className="hidden sm:flex flex-col items-center gap-3 shrink-0 select-none">
                      <VoteControl
                        voteScore={answer.voteScore}
                        myVote={answer.myVote || 0}
                        onVote={(dir) => handleAnswerVote(answer._id, dir)}
                        isAuthor={isAnswerAuthor}
                      />

                      {/* Accept Solution Button (Question Author Only) */}
                      {isQuestionAuthor && (
                        <button
                          type="button"
                          onClick={() => handleToggleAccept(answer._id)}
                          title={isAccepted ? 'Unmark as accepted solution' : 'Accept this solution'}
                          className={cn(
                            'p-2 rounded-full transition-all flex flex-col items-center gap-0.5 select-none cursor-pointer group',
                            isAccepted
                              ? 'bg-emerald-500 text-white ring-4 ring-emerald-50 shadow-md shadow-emerald-500/25'
                              : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                          )}
                        >
                          <Check className="w-5 h-5 stroke-[2.5]" />
                        </button>
                      )}

                      {/* If not question author, show static accepted badge if accepted */}
                      {!isQuestionAuthor && isAccepted && (
                        <div
                          className="flex flex-col items-center gap-0.5 text-emerald-600 select-none"
                          title="Accepted by question author"
                        >
                          <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 ring-4 ring-emerald-50">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                          <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-tight mt-1 font-mono">
                            Accepted
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Answer Content */}
                    <div className="flex-1 min-w-0 space-y-4">
                      {/* Accepted Banner */}
                      {isAccepted && (
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold shadow-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Accepted Solution</span>
                          </span>
                        </div>
                      )}

                      {/* Formatted Answer Body / Inline Edit Mode */}
                      {isEditingThisAnswer ? (
                        <div className="space-y-2.5">
                          <textarea
                            rows={5}
                            value={editingAnswerBody}
                            onChange={(e) => setEditingAnswerBody(e.target.value)}
                            className="w-full p-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary font-mono leading-relaxed"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="primary"
                              className="h-7 text-xs"
                              isLoading={savingAnswer}
                              onClick={() => handleSaveAnswerEdit(answer._id)}
                            >
                              Save Answer
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs"
                              onClick={() => {
                                setEditingAnswerId(null);
                                setEditingAnswerBody('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <MarkdownRenderer content={answer.body} />
                      )}

                      {/* Answer Footer & Author Card */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <button
                            type="button"
                            onClick={handleShare}
                            className="hover:text-primary transition-colors cursor-pointer"
                          >
                            Share
                          </button>
                          <span>•</span>
                          <button
                            type="button"
                            onClick={() =>
                              setReportTarget({
                                targetType: 'Answer',
                                targetId: answer._id,
                                targetTitle: `Answer by ${answerAuthor.name || 'User'}`,
                              })
                            }
                            className="hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            Flag
                          </button>
                          {isAnswerAuthor && !isEditingThisAnswer && (
                            <>
                              <span>•</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingAnswerId(answer._id);
                                  setEditingAnswerBody(answer.body || '');
                                }}
                                className="hover:text-indigo-600 transition-colors cursor-pointer"
                              >
                                Edit
                              </button>
                              <span>•</span>
                              <button
                                type="button"
                                onClick={() => setDeleteAnswerTargetId(answer._id)}
                                className="hover:text-rose-600 transition-colors cursor-pointer"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>

                        {/* Author Pill */}
                        <Link
                          to={answerAuthor._id ? `/users/${answerAuthor._id}` : '/profile'}
                          className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 p-2 px-3 rounded-xl transition-colors group/author"
                        >
                          <Avatar
                            src={answerAuthor.avatarUrl}
                            name={answerAuthor.name || 'Anonymous'}
                            size="sm"
                            ring
                          />
                          <div className="flex flex-col text-left">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-xs text-slate-900 group-hover/author:text-indigo-600 transition-colors">
                                {answerAuthor.name || 'Anonymous'}
                              </span>
                              {answerAuthor.role && answerAuthor.role !== 'user' && (
                                <span className="px-1.5 py-0.2 rounded bg-indigo-600 text-white text-[9px] font-bold uppercase">
                                  {answerAuthor.role}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <span className="font-mono text-amber-700 font-bold bg-amber-50 px-1 rounded border border-amber-200/60">
                                ✦ {formatMetric(answerAuthor.reputation || 0)}
                              </span>
                              <span>• answered {formatRelativeTime(answer.createdAt)}</span>
                            </div>
                          </div>
                        </Link>
                      </div>

                      {/* Answer Comments Section */}
                      <div className="pt-2 border-t border-slate-100 space-y-1.5">
                        {commentsList.map((c) => {
                          const isAnsCommentOwner =
                            user &&
                            String(user._id) === String(c.authorId?._id || c.authorId);
                          return (
                            <div
                              key={c._id}
                              className="flex items-start gap-2 py-1 text-xs text-slate-600 border-b border-slate-100/50 last:border-b-0"
                            >
                              <p className="flex-1 leading-snug">
                                {c.body}
                                <span className="ml-1.5 text-primary font-medium">
                                  — {c.authorId?.name || 'User'}
                                </span>
                                <span className="ml-1 text-slate-400">
                                  {formatRelativeTime(c.createdAt)}
                                </span>
                              </p>
                              {isAnsCommentOwner && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment('Answer', answer._id, c._id)}
                                  className="text-slate-300 hover:text-rose-600 transition-colors p-0.5 cursor-pointer"
                                  title="Delete comment"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })}

                        {/* Inline Add Comment on Answer */}
                        {activeCommentForm === answer._id ? (
                          <div className="pt-2 flex flex-col gap-2">
                            <input
                              type="text"
                              value={commentInputs[answer._id] || ''}
                              onChange={(e) =>
                                setCommentInputs((prev) => ({
                                  ...prev,
                                  [answer._id]: e.target.value,
                                }))
                              }
                              placeholder="Add a constructive comment to this answer (min 5 chars)..."
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-primary focus:bg-white"
                            />
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="primary"
                                className="h-7 text-xs"
                                isLoading={submittingComment}
                                onClick={() => handlePostComment('Answer', answer._id)}
                              >
                                Add Comment
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs"
                                onClick={() => setActiveCommentForm(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveCommentForm(answer._id)}
                            className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-hover font-semibold transition-colors pt-1 cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Add a comment</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* ANSWER SUBMISSION FORM */}
          <section className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-display font-bold text-lg text-slate-900">
                Your Answer
              </h3>

              {/* Write vs Preview Tabs */}
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setAnswerTab('write')}
                  className={cn(
                    'px-3 py-1 rounded-md font-medium transition-colors cursor-pointer',
                    answerTab === 'write'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerTab('preview')}
                  className={cn(
                    'px-3 py-1 rounded-md font-medium transition-colors cursor-pointer',
                    answerTab === 'preview'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  Preview
                </button>
              </div>
            </div>

            <form onSubmit={handlePostAnswer} className="space-y-4">
              {answerTab === 'write' ? (
                <div className="space-y-1.5">
                  <textarea
                    rows={8}
                    value={newAnswerBody}
                    onChange={(e) => setNewAnswerBody(e.target.value)}
                    placeholder="Provide a detailed, reproducible answer with code blocks and explanation. Markdown is fully supported..."
                    className="w-full p-4 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 font-mono leading-relaxed"
                  />
                  <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
                    <span>Supports Markdown, GitHub-flavored tables, and syntax code blocks</span>
                    <span>{newAnswerBody.length} characters</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl min-h-[160px]">
                  {newAnswerBody.trim() ? (
                    <MarkdownRenderer content={newAnswerBody} />
                  ) : (
                    <span className="text-xs text-slate-400 italic">
                      Nothing to preview yet. Switch back to Write tab to compose your answer.
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="submit"
                  variant="glow"
                  disabled={newAnswerBody.trim().length < 10 || submittingAnswer}
                  isLoading={submittingAnswer}
                  className="gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Post Your Answer</span>
                </Button>

                <span className="text-xs text-slate-400">
                  Earn +10 reputation if upvoted, +15 if accepted
                </span>
              </div>
            </form>
          </section>
        </div>

        {/* RIGHT COLUMN: Question Stats & Guidelines (lg:col-span-4) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Question Stats Card */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider font-mono">
              Thread Statistics
            </h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-slate-500">
                <span>Asked</span>
                <span className="font-mono text-slate-900 font-semibold">
                  {formatRelativeTime(question.createdAt)}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>Views</span>
                <span className="font-mono text-slate-900 font-semibold">
                  {formatMetric(question.viewCount ?? question.views ?? 0)}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>Active</span>
                <span className="font-mono text-slate-900 font-semibold">
                  {formatRelativeTime(question.updatedAt || question.createdAt)}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-500">
                <span>Score</span>
                <span className="font-mono text-primary font-bold">
                  {question.voteScore >= 0 ? `+${question.voteScore}` : question.voteScore}
                </span>
              </div>
            </div>
          </div>

          {/* Answering Guidelines */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-primary" />
              <h3 className="font-display font-bold text-base text-slate-900">
                How to Answer
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              We appreciate helpful answers. When formulating a solution:
            </p>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Provide a clean, self-contained code example.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Explain <em>why</em> this solution works, not just <em>what</em> to paste.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Highlight edge cases and concurrency implications.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Report Modal */}
      <ReportModal
        isOpen={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType={reportTarget?.targetType || 'Question'}
        targetId={reportTarget?.targetId}
        targetTitle={reportTarget?.targetTitle}
      />

      {/* Owner Edit Post Modal */}
      <EditPostModal
        isOpen={showEditPostModal}
        onClose={() => setShowEditPostModal(false)}
        post={question}
        onUpdated={handlePostUpdated}
      />

      {/* Owner Delete Post Confirmation */}
      <ConfirmDeleteModal
        isOpen={showDeletePostModal}
        onClose={() => setShowDeletePostModal(false)}
        onConfirm={handleDeleteQuestion}
        title="Delete Post"
        description="Are you sure you want to delete this post? All answers, comments, votes, and bookmarks on it will also be permanently removed."
        confirmLabel="Delete Post"
      />

      {/* Owner Delete Answer Confirmation */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteAnswerTargetId)}
        onClose={() => setDeleteAnswerTargetId(null)}
        onConfirm={handleDeleteAnswer}
        title="Delete Answer"
        description="Are you sure you want to delete your answer? Any votes, comments, and acceptance reputation for it will be removed."
        confirmLabel="Delete Answer"
      />
    </div>
  );
}
