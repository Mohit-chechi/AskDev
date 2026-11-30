import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Search,
  Share2,
  Users,
  Layers,
  Globe,
  Plus,
  Flame,
  ThumbsUp,
  Clock,
  HelpCircle,
  MessageSquare,
  RefreshCw,
  Loader2,
  Calendar,
  ArrowLeft,
  X,
  Send,
  Crown,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { PostCard } from '@/components/feed/PostCard';
import { toast } from '@/components/ui/Toaster';
import { cn, formatRelativeTime } from '@/lib/utils';

const SORT_OPTIONS = [
  { id: 'latest', label: 'Latest', icon: Clock, iconClass: 'text-slate-500' },
  { id: 'votes', label: 'Most Voted', icon: ThumbsUp, iconClass: 'text-emerald-600' },
  { id: 'trending', label: 'Trending (7d)', icon: Flame, iconClass: 'text-orange-500' },
  { id: 'unanswered', label: 'Unanswered', icon: HelpCircle, iconClass: 'text-sky-500' },
];

const POST_TYPE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'question', label: 'Questions' },
  { id: 'discussion', label: 'Discussions' },
  { id: 'showdev', label: 'ShowDev' },
  { id: 'devtea', label: 'DevTea' },
  { id: 'news', label: 'News' },
];

const TYPE_META = {
  public: { label: 'Public Community', icon: Globe },
};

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

export function CommunityDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();

  const [community, setCommunity] = useState(null);
  const [communityLoading, setCommunityLoading] = useState(true);
  const [communityError, setCommunityError] = useState(null);
  const [togglingJoin, setTogglingJoin] = useState(false);

  // Community Feed State
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [postsError, setPostsError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalPosts, setTotalPosts] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Filters & Sorting
  const [sortBy, setSortBy] = useState('latest');
  const [postType, setPostType] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  // Inline Quick Composer State
  const [showComposer, setShowComposer] = useState(false);
  const [composerTitle, setComposerTitle] = useState('');
  const [composerBody, setComposerBody] = useState('');
  const [composerType, setComposerType] = useState('discussion');
  const [composerTags, setComposerTags] = useState('');
  const [submittingPost, setSubmittingPost] = useState(false);

  // 1. Load real community metadata from DB
  const loadCommunity = useCallback(async () => {
    if (!slug) return;
    setCommunityLoading(true);
    setCommunityError(null);
    setCommunity(null);
    setPosts([]);
    setTotalPosts(null);
    try {
      const cleanSlug = slug.toLowerCase().replace(/^r\//, '').replace(/^c\//, '');
      const res = await api.get(`/communities/${cleanSlug}`);
      setCommunity(res.data?.community || null);
    } catch (err) {
      setCommunityError(err.response?.data?.error || 'Community not found');
    } finally {
      setCommunityLoading(false);
    }
  }, [slug, user?._id]);

  useEffect(() => {
    setActiveMenuId(null);
    setShowComposer(false);
    setComposerTitle('');
    setComposerBody('');
    setComposerTags('');
    loadCommunity();
  }, [loadCommunity]);

  // 2. Load real posts filtered by community._id
  const loadCommunityPosts = useCallback(
    async (targetPage = 1, isInitial = true) => {
      if (!community?._id) return;

      if (isInitial) {
        setPostsLoading(true);
        setPostsError(null);
      } else {
        setLoadingMore(true);
      }

      try {
        const params = {
          community: community._id,
          feed: 'all',
          sort: sortBy,
          page: targetPage,
          limit: 10,
        };

        if (postType !== 'all' && sortBy !== 'unanswered') {
          params.postType = postType;
        }
        if (appliedSearch.trim()) {
          params.search = appliedSearch.trim();
        }

        const res = await api.get('/questions', { params });
        const fetched = res.data?.questions || [];
        const more = Boolean(res.data?.pagination?.hasMore);
        const total = res.data?.pagination?.total;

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
        if (typeof total === 'number') {
          setTotalPosts(total);
        }
      } catch (err) {
        console.error('Failed to load community posts:', err);
        setPostsError(err.response?.data?.error || 'Failed to load community posts');
      } finally {
        setPostsLoading(false);
        setLoadingMore(false);
      }
    },
    [community?._id, sortBy, postType, appliedSearch]
  );

  useEffect(() => {
    if (community?._id) {
      loadCommunityPosts(1, true);
    }
  }, [community?._id, loadCommunityPosts]);

  // Create Post directly inside this Community
  const handleCreateCommunityPost = async (e) => {
    e.preventDefault();
    if (!user) {
      openAuthModal({ mode: 'login', reason: `Sign in to post inside r/${community?.name || 'this community'}.` });
      return;
    }
    if (submittingPost || !community?._id) return;

    if (!composerBody.trim()) {
      toast.error('Post content is required');
      return;
    }

    const parsedTags = composerTags
      .split(',')
      .map((t) => t.trim().replace(/^#/, '').toLowerCase())
      .filter(Boolean)
      .slice(0, 5);

    setSubmittingPost(true);
    try {
      const res = await api.post('/questions', {
        title: composerTitle.trim() || undefined,
        body: composerBody.trim(),
        postType: composerType,
        tags: parsedTags,
        communityId: community._id,
      });

      const created = res.data?.question;
      if (created) {
        setPosts((prev) => [created, ...prev]);
        setTotalPosts((prev) => (typeof prev === 'number' ? prev + 1 : 1));
      }
      setComposerTitle('');
      setComposerBody('');
      setComposerTags('');
      setShowComposer(false);
      toast.success(`Published to r/${community.name}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to publish post');
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Community URL copied to clipboard');
    }
  };

  const handleToggleJoin = async () => {
    if (!user) {
      openAuthModal({ mode: 'login', reason: `Sign in to join r/${community?.name || 'this community'}.` });
      return;
    }
    if (!community?.slug || togglingJoin) return;

    const nextJoined = !community.isJoined;
    setTogglingJoin(true);
    setCommunity((prev) => ({
      ...prev,
      isJoined: nextJoined,
      membersCount: Math.max(0, (prev.membersCount ?? 1) + (nextJoined ? 1 : -1)),
    }));

    try {
      const res = nextJoined
        ? await api.post(`/communities/${community.slug}/join`)
        : await api.delete(`/communities/${community.slug}/join`);
      setCommunity((prev) => ({
        ...prev,
        isJoined: res.data.isJoined,
        membersCount: res.data.membersCount,
      }));
      toast.success(res.data.message);
    } catch (err) {
      setCommunity((prev) => ({
        ...prev,
        isJoined: !nextJoined,
        membersCount: Math.max(0, (prev.membersCount ?? 1) + (nextJoined ? -1 : 1)),
      }));
      toast.error(err.response?.data?.error || 'Failed to update membership');
    } finally {
      setTogglingJoin(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
  };

  if (communityLoading) {
    return (
      <div className="max-w-6xl mx-auto w-full space-y-6 pb-16">
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-card animate-pulse">
          <div className="h-32 bg-slate-200" />
          <div className="p-6 space-y-3">
            <div className="h-7 w-52 bg-slate-200 rounded" />
            <div className="h-4 w-96 bg-slate-100 rounded" />
          </div>
        </div>
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (communityError || !community) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <Layers className="w-7 h-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Community Not Found</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          No community matching <span className="font-mono font-semibold text-slate-700">c/{slug}</span> exists in the database.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Communities</span>
          </Link>
          <button
            type="button"
            data-action="start-community"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create This Community</span>
          </button>
        </div>
      </div>
    );
  }

  const typeInfo = TYPE_META[community.type] || TYPE_META.public;
  const TypeIcon = typeInfo.icon;
  const isUserAdmin = Boolean(
    user &&
      (community.isAdmin ||
        community.admins?.some((a) => String(a._id || a) === String(user._id)) ||
        String(community.creatorId?._id || community.creatorId) === String(user._id))
  );
  const accentColor = community.baseColor || '#10b981';

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 pb-16 animate-in fade-in-50 duration-200">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        <Link to="/explore" className="hover:text-primary transition-colors">
          Communities
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-900 font-semibold font-mono text-[11px] bg-slate-200/60 px-2 py-0.5 rounded">
          r/{community.name}
        </span>
      </nav>

      {/* Community Header Banner */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div
          className="h-28 sm:h-32 w-full relative"
          style={{ backgroundColor: accentColor }}
        >
          <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.6)_0%,transparent_55%)]" />
        </div>

        <div className="px-6 pb-6 pt-0 relative flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-9">
            <div className="flex items-end gap-4 min-w-0">
              <div
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl border-4 border-white shadow-md flex items-center justify-center shrink-0 text-white font-display font-extrabold text-2xl"
                style={{ backgroundColor: accentColor }}
              >
                r/
              </div>

              <div className="pb-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                    r/{community.name}
                  </h1>
                  {isUserAdmin && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                      <Crown className="w-3 h-3 text-amber-600" />
                      <span>Admin</span>
                    </span>
                  )}
                  {community.isMature && (
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-mono text-[10px] font-bold">
                      18+
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 font-mono mt-0.5 flex-wrap">
                  <span>c/{community.slug}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{community.membersCount ?? 1} {(community.membersCount ?? 1) === 1 ? 'member' : 'members'}</span>
                  </span>
                  {typeof totalPosts === 'number' && (
                    <>
                      <span>•</span>
                      <span>{totalPosts} {totalPosts === 1 ? 'post' : 'posts'}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                disabled={togglingJoin}
                onClick={handleToggleJoin}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer',
                  community.isJoined
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                    : 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900'
                )}
              >
                <span>{community.isJoined ? 'Joined' : '+ Join'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowComposer((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{showComposer ? 'Close Composer' : 'New Post'}</span>
              </button>

              <Link
                to={`/ask?community=${encodeURIComponent(community.slug)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition"
              >
                <span>Full Editor</span>
              </Link>

              <button
                type="button"
                onClick={handleShare}
                title="Copy community link"
                className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
            {community.description}
          </p>

          {community.topics && community.topics.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {community.topics.map((topic) => (
                <span
                  key={topic}
                  className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80 font-mono text-[11px]"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Composer + Controls + Community Posts */}
        <div className="lg:col-span-8 space-y-4">
          {/* Inline Community Post Composer */}
          {showComposer && (
            <form
              onSubmit={handleCreateCommunityPost}
              className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-card space-y-3.5 animate-in fade-in-50 duration-150"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  Create post in <span className="text-emerald-700 font-mono">r/{community.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowComposer(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <input
                type="text"
                value={composerTitle}
                onChange={(e) => setComposerTitle(e.target.value)}
                maxLength={150}
                placeholder="Post title (optional, auto-generated if blank)..."
                className="w-full px-3.5 py-2 text-sm font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
              />

              <textarea
                rows={4}
                value={composerBody}
                onChange={(e) => setComposerBody(e.target.value)}
                placeholder={`Share a question, code breakdown, or discussion with r/${community.name}...`}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500 resize-y"
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={composerType}
                  onChange={(e) => setComposerType(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none cursor-pointer"
                >
                  <option value="discussion">Discussion</option>
                  <option value="question">Question</option>
                  <option value="showdev">ShowDev</option>
                  <option value="devtea">DevTea</option>
                  <option value="news">News</option>
                </select>

                <input
                  type="text"
                  value={composerTags}
                  onChange={(e) => setComposerTags(e.target.value)}
                  placeholder="Tags (comma separated, max 5)"
                  className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowComposer(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPost || !composerBody.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 transition cursor-pointer"
                >
                  {submittingPost ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Publish to r/{community.name}</span>
                </button>
              </div>
            </form>
          )}

          {/* Community Search, Sort & Post-Type Filters */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-card space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <form onSubmit={handleSearchSubmit} className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={`Search posts in r/${community.name}...`}
                  className="w-full pl-9 pr-16 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                />
                {appliedSearch ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setAppliedSearch('');
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-slate-200/70 rounded-md cursor-pointer"
                  >
                    Clear
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 rounded-md cursor-pointer"
                  >
                    Search
                  </button>
                )}
              </form>

              <button
                type="button"
                onClick={() => loadCommunityPosts(1, true)}
                className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 self-end sm:self-auto cursor-pointer"
                title="Refresh posts"
              >
                <RefreshCw className={cn('w-4 h-4', postsLoading && 'animate-spin text-emerald-600')} />
              </button>
            </div>

            {/* Sort Row */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {SORT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl border text-xs transition flex items-center gap-1.5 cursor-pointer',
                      active
                        ? 'font-semibold text-slate-900 bg-slate-100 border-slate-300'
                        : 'font-medium text-slate-600 hover:bg-slate-50 border-transparent'
                    )}
                  >
                    <Icon className={cn('w-3.5 h-3.5', opt.iconClass)} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* PostType Chips */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100">
              {POST_TYPE_FILTERS.map((t) => {
                const active = postType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (sortBy === 'unanswered' && t.id !== 'all' && t.id !== 'question') {
                        setSortBy('latest');
                      }
                      setPostType(t.id);
                    }}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer',
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    )}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Community Posts List */}
          {postsLoading ? (
            <div className="space-y-4">
              <PostSkeleton />
              <PostSkeleton />
            </div>
          ) : postsError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-800">{postsError}</p>
              <button
                type="button"
                onClick={() => loadCommunityPosts(1, true)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-white text-rose-700 border border-rose-200 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200/90 text-center shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {appliedSearch || postType !== 'all' || sortBy !== 'latest'
                  ? 'No matching posts in this community'
                  : `No posts in r/${community.name} yet`}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {appliedSearch || postType !== 'all' || sortBy !== 'latest'
                  ? 'Try resetting your community search or filters.'
                  : 'Be the first member to publish a thread in this community.'}
              </p>
              <div className="pt-2 flex items-center justify-center gap-2">
                {(appliedSearch || postType !== 'all' || sortBy !== 'latest') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setAppliedSearch('');
                      setPostType('all');
                      setSortBy('latest');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowComposer(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Write First Post</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onTagClick={(tag) => navigate(`/?tag=${encodeURIComponent(tag)}`)}
                  onHidePost={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
                  onPostUpdated={(updated) =>
                    setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)))
                  }
                  onPostDeleted={(deletedId) => {
                    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
                    setTotalPosts((prev) => (typeof prev === 'number' ? Math.max(0, prev - 1) : prev));
                  }}
                  activeMenuId={activeMenuId}
                  onToggleMenu={setActiveMenuId}
                />
              ))}
            </div>
          )}

          {hasMore && !postsLoading && (
            <div className="pt-2 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => loadCommunityPosts(page + 1, false)}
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

        {/* Right Column: Real Community Info, Rules & Maintainers */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card space-y-3">
            <h2 className="font-display font-bold text-sm text-slate-900">About r/{community.name}</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{community.description}</p>
            <div className="pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <TypeIcon className="w-3.5 h-3.5" />
                  <span>Visibility</span>
                </span>
                <span className="font-semibold text-slate-800">{typeInfo.label}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Created</span>
                </span>
                <span className="font-mono text-slate-800">
                  {community.createdAt ? formatRelativeTime(community.createdAt) : 'Recently'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Users className="w-3.5 h-3.5" />
                  <span>Members</span>
                </span>
                <span className="font-mono font-semibold text-slate-800">{community.membersCount ?? 1}</span>
              </div>
            </div>
          </div>

          {/* Community Rules */}
          {community.rules && community.rules.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card space-y-3">
              <h2 className="font-display font-bold text-sm text-slate-900">Community Rules</h2>
              <ol className="space-y-2 text-xs text-slate-600">
                {community.rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-bold text-emerald-700 shrink-0">{idx + 1}.</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Real Maintainers / Creator */}
          {(community.creatorId || (community.admins && community.admins.length > 0)) && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card space-y-3">
              <h2 className="font-display font-bold text-sm text-slate-900">Maintainers</h2>
              <div className="space-y-2.5">
                {(community.admins && community.admins.length > 0
                  ? community.admins
                  : [community.creatorId]
                )
                  .filter(Boolean)
                  .map((admin) => {
                    const adminId = admin._id || admin;
                    const adminName = admin.name || 'Community Creator';
                    return (
                      <Link
                        key={adminId}
                        to={`/users/${adminId}`}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 border border-slate-100 transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0 overflow-hidden">
                            {admin.avatarUrl ? (
                              <img src={admin.avatarUrl} alt={adminName} className="w-full h-full object-cover" />
                            ) : (
                              adminName.slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <span className="text-xs font-semibold text-slate-800 truncate">{adminName}</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">
                          Admin
                        </span>
                      </Link>
                    );
                  })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default CommunityDetail;
