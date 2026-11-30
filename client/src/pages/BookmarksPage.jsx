import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, RefreshCw, ArrowRight, LogIn, Loader2 } from 'lucide-react';
import api from '@/api/axios';
import { PostCard } from '@/components/feed/PostCard';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { cn } from '@/lib/utils';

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

export function BookmarksPage() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();

  const [bookmarks, setBookmarks] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const loadBookmarks = useCallback(
    async (targetPage = 1, isInitial = true) => {
      if (authLoading) return;
      if (!user) {
        setBookmarks([]);
        setTotal(0);
        setHasMore(false);
        setLoading(false);
        return;
      }

      if (isInitial) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      try {
        const res = await api.get('/questions', {
          params: {
            bookmarked: 'true',
            feed: 'all',
            sort: 'latest',
            page: targetPage,
            limit: 20,
          },
        });
        const batch = res.data?.questions || [];
        const more = Boolean(res.data?.pagination?.hasMore);
        const totalCount = res.data?.pagination?.total;

        if (isInitial) {
          setBookmarks(batch);
          setPage(1);
        } else {
          setBookmarks((prev) => {
            const seen = new Set(prev.map((p) => p._id));
            return [...prev, ...batch.filter((p) => !seen.has(p._id))];
          });
          setPage(targetPage);
        }
        setHasMore(more);
        if (typeof totalCount === 'number') {
          setTotal(totalCount);
        }
      } catch (err) {
        console.error('Failed to load bookmarks:', err);
        setError(err.response?.data?.error || 'Failed to load saved posts');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [user, authLoading]
  );

  useEffect(() => {
    loadBookmarks(1, true);
  }, [loadBookmarks]);

  const handleBookmarkChange = (postId, isNowBookmarked) => {
    if (!isNowBookmarked) {
      setBookmarks((prev) => prev.filter((p) => p._id !== postId));
      setTotal((prev) => Math.max(0, prev - 1));
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-16 space-y-5">
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-semibold mb-2">
            <Bookmark className="w-3 h-3 fill-emerald-600 text-emerald-600" />
            <span>Saved Posts</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Bookmarks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Threads you saved for later reference ({total} saved).
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadBookmarks(1, true)}
          className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition self-start sm:self-auto cursor-pointer"
          title="Refresh bookmarks"
        >
          <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin text-emerald-600')} />
        </button>
      </div>

      {!authLoading && !user ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/90 text-center shadow-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Sign in to see your bookmarks</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Bookmarks are saved per account. Sign in to view posts you saved.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => openAuthModal({ mode: 'login', reason: 'Sign in to access your saved bookmarks.' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              <span>Sign In</span>
            </button>
          </div>
        </div>
      ) : loading ? (
        <div className="space-y-4">
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-800">{error}</p>
          <button
            type="button"
            onClick={() => loadBookmarks(1, true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-white text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/90 text-center shadow-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No saved posts yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the bookmark icon on any post in the feed or post detail page to save it here.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
            >
              <span>Browse Feed</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onTagClick={(tag) => navigate(`/?tag=${encodeURIComponent(tag)}`)}
              onHidePost={(id) => setBookmarks((prev) => prev.filter((p) => p._id !== id))}
              onBookmarkChange={handleBookmarkChange}
              onPostUpdated={(updated) =>
                setBookmarks((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)))
              }
              onPostDeleted={(deletedId) => {
                setBookmarks((prev) => prev.filter((p) => p._id !== deletedId));
                setTotal((prev) => Math.max(0, prev - 1));
              }}
              activeMenuId={activeMenuId}
              onToggleMenu={setActiveMenuId}
            />
          ))}
        </div>
      )}

      {hasMore && !loading && (
        <div className="pt-2 text-center">
          <button
            type="button"
            disabled={loadingMore}
            onClick={() => loadBookmarks(page + 1, false)}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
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

export default BookmarksPage;
