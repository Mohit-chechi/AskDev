import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Flame,
  ThumbsUp,
  Clock,
  HelpCircle,
  MessageSquare,
  RefreshCw,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import api from '@/api/axios';
import { cn } from '@/lib/utils';
import { PostCard } from '@/components/feed/PostCard';
import { useAuthStore } from '@/store/useAuthStore';

const SORT_OPTIONS = [
  { id: 'votes', label: 'Most Voted', icon: ThumbsUp, iconClass: 'text-emerald-600' },
  { id: 'latest', label: 'Latest', icon: Clock, iconClass: 'text-slate-500' },
  { id: 'trending', label: 'Trending (7d)', icon: Flame, iconClass: 'text-orange-500' },
  { id: 'unanswered', label: 'Unanswered', icon: HelpCircle, iconClass: 'text-sky-500' },
];

const POST_TYPE_FILTERS = [
  { id: 'all', label: 'All Posts' },
  { id: 'discussion', label: 'Discussions' },
  { id: 'news', label: 'News' },
  { id: 'showdev', label: 'ShowDev' },
  { id: 'devtea', label: 'DevTea' },
  { id: 'question', label: 'Questions' },
];

function PostSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/90 animate-pulse space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0" />
        <div className="space-y-1.5">
          <div className="w-28 h-3.5 bg-slate-200 rounded" />
          <div className="w-20 h-2.5 bg-slate-100 rounded" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="w-3/4 h-5 bg-slate-200 rounded" />
        <div className="w-full h-3 bg-slate-100 rounded" />
      </div>
    </div>
  );
}

export function DiscussionsFeed() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [sortBy, setSortBy] = useState('votes');
  const [postType, setPostType] = useState('all');
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const fetchPosts = useCallback(
    async (targetPage = 1, isInitial = true) => {
      if (isInitial) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      try {
        const params = {
          feed: 'all',
          sort: sortBy,
          page: targetPage,
          limit: 10,
        };

        if (postType !== 'all' && sortBy !== 'unanswered') {
          params.postType = postType;
        }

        const res = await api.get('/questions', { params });
        const fetched = res.data?.questions || [];
        const more = Boolean(res.data?.pagination?.hasMore);
        const totalCount = res.data?.pagination?.total;

        if (isInitial) {
          setPosts(fetched);
          setPage(1);
        } else {
          setPosts((prev) => {
            const seen = new Set(prev.map((p) => p._id));
            return [...prev, ...fetched.filter((p) => !seen.has(p._id))];
          });
          setPage(targetPage);
        }

        setHasMore(more);
        if (typeof totalCount === 'number') {
          setTotal(totalCount);
        }
      } catch (err) {
        console.error('Failed to load discussions stream:', err);
        setError(err.response?.data?.error || 'Failed to load popular discussions');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [sortBy, postType, user?._id]
  );

  useEffect(() => {
    setActiveMenuId(null);
    fetchPosts(1, true);
  }, [fetchPosts]);

  const handleSortChange = (nextSort) => {
    if (nextSort === sortBy) return;
    setActiveMenuId(null);
    setSortBy(nextSort);
  };

  const handleTypeChange = (nextType) => {
    if (nextType === postType) return;
    setActiveMenuId(null);
    if (sortBy === 'unanswered' && nextType !== 'all' && nextType !== 'question') {
      setSortBy('latest');
    }
    setPostType(nextType);
  };

  const handleHidePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const handlePostUpdated = (updated) => {
    if (!updated?._id) return;
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
  };

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-16 space-y-5">
      {/* Page Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-semibold mb-2">
            <Sparkles className="w-3 h-3" />
            <span>Live Popular &amp; Discussions</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Popular Discussions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Top-voted and trending engineering threads directly from the database.
            {typeof total === 'number' && !loading ? ` (${total} matching posts)` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fetchPosts(1, true)}
            className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition cursor-pointer"
            title="Refresh feed"
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin text-emerald-600')} />
          </button>
          <Link
            to="/ask"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Thread</span>
          </Link>
        </div>
      </div>

      {/* Controls: Sort + PostType Filters */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          {SORT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSortChange(opt.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl border text-xs transition flex items-center gap-1.5 cursor-pointer shadow-xs',
                  active
                    ? 'font-semibold text-slate-900 bg-white border-slate-200'
                    : 'font-medium text-slate-600 hover:text-slate-900 hover:bg-white border-transparent'
                )}
              >
                <Icon className={cn('w-3.5 h-3.5', opt.iconClass)} />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {POST_TYPE_FILTERS.map((type) => {
            const active = postType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => handleTypeChange(type.id)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer',
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                )}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Posts Stream */}
      {loading ? (
        <div className="space-y-4">
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-800">{error}</p>
          <button
            type="button"
            onClick={() => fetchPosts(1, true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-white text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200/90 text-center shadow-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No discussions found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No posts match this sort and post type filter. Try switching to Latest or All Posts.
          </p>
          <button
            type="button"
            onClick={() => {
              setSortBy('latest');
              setPostType('all');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onTagClick={(tag) => navigate(`/?tag=${encodeURIComponent(tag)}`)}
              onHidePost={handleHidePost}
              onPostUpdated={handlePostUpdated}
              onPostDeleted={handlePostDeleted}
              activeMenuId={activeMenuId}
              onToggleMenu={setActiveMenuId}
            />
          ))}
        </div>
      )}

      {/* Load More */}
      {hasMore && !loading && (
        <div className="pt-2 text-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => fetchPosts(page + 1, false)}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            {loadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Loading more...</span>
              </>
            ) : (
              <span>Load More</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
export default DiscussionsFeed;
