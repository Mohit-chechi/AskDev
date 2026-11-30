import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Grid,
  List as ListIcon,
  Plus,
  Users,
  ArrowRight,
  RefreshCw,
  Globe,
  Crown,
  Layers,
  Clock,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { toast } from '@/components/ui/Toaster';
import { cn, formatRelativeTime } from '@/lib/utils';

const TYPE_META = {
  public: { label: 'Public', icon: Globe, badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

function CommunitySkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-card animate-pulse">
      <div className="h-16 bg-slate-200" />
      <div className="p-5 space-y-3">
        <div className="h-5 w-40 bg-slate-200 rounded" />
        <div className="h-3.5 w-full bg-slate-100 rounded" />
        <div className="h-3.5 w-2/3 bg-slate-100 rounded" />
        <div className="pt-3 flex items-center justify-between border-t border-slate-100">
          <div className="h-4 w-24 bg-slate-100 rounded" />
          <div className="h-8 w-28 bg-slate-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function CommunitiesHub() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();

  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [joinedOnly, setJoinedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'members' | 'name'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [togglingSlug, setTogglingSlug] = useState(null);

  const loadCommunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/communities');
      setCommunities(res.data?.communities || []);
    } catch (err) {
      console.error('Failed to load communities:', err);
      setError(err.response?.data?.error || 'Failed to load communities');
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  const handleToggleJoin = async (e, comm) => {
    e.stopPropagation();
    if (!user) {
      openAuthModal({ mode: 'login', reason: `Sign in to join r/${comm.name}.` });
      return;
    }
    if (togglingSlug === comm.slug) return;

    const nextJoined = !comm.isJoined;
    setTogglingSlug(comm.slug);
    setCommunities((prev) =>
      prev.map((c) =>
        c.slug === comm.slug
          ? {
              ...c,
              isJoined: nextJoined,
              membersCount: Math.max(0, (c.membersCount ?? 1) + (nextJoined ? 1 : -1)),
            }
          : c
      )
    );

    try {
      const res = nextJoined
        ? await api.post(`/communities/${comm.slug}/join`)
        : await api.delete(`/communities/${comm.slug}/join`);
      setCommunities((prev) =>
        prev.map((c) =>
          c.slug === comm.slug
            ? { ...c, isJoined: res.data.isJoined, membersCount: res.data.membersCount }
            : c
        )
      );
      toast.success(res.data.message);
    } catch (err) {
      setCommunities((prev) =>
        prev.map((c) =>
          c.slug === comm.slug
            ? {
                ...c,
                isJoined: !nextJoined,
                membersCount: Math.max(0, (c.membersCount ?? 1) + (nextJoined ? -1 : 1)),
              }
            : c
        )
      );
      toast.error(err.response?.data?.error || 'Failed to update membership');
    } finally {
      setTogglingSlug(null);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, [loadCommunities]);

  // Refresh automatically when CreateCommunityWizard creates a new community
  useEffect(() => {
    const handleCreated = (e) => {
      const newComm = e.detail;
      if (newComm?._id) {
        setCommunities((prev) => {
          if (prev.some((c) => c._id === newComm._id)) return prev;
          return [newComm, ...prev];
        });
      } else {
        loadCommunities();
      }
    };
    window.addEventListener('community:created', handleCreated);
    return () => window.removeEventListener('community:created', handleCreated);
  }, [loadCommunities]);

  // Collect real topics present in database communities
  const availableTopics = useMemo(() => {
    const topicSet = new Set();
    communities.forEach((c) => {
      (c.topics || []).forEach((t) => {
        if (t && t.trim()) topicSet.add(t.trim());
      });
    });
    return Array.from(topicSet).sort((a, b) => a.localeCompare(b));
  }, [communities]);

  // Filter & Sort real DB communities
  const filteredCommunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = communities.filter((c) => {
      if (joinedOnly && !c.isJoined) {
        return false;
      }
      if (selectedTopic !== 'all') {
        const hasTopic = (c.topics || []).some(
          (t) => t.toLowerCase() === selectedTopic.toLowerCase()
        );
        if (!hasTopic) return false;
      }

      if (q) {
        const nameMatch = (c.name || '').toLowerCase().includes(q);
        const slugMatch = (c.slug || '').toLowerCase().includes(q);
        const descMatch = (c.description || '').toLowerCase().includes(q);
        const topicMatch = (c.topics || []).some((t) => t.toLowerCase().includes(q));
        return nameMatch || slugMatch || descMatch || topicMatch;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'members') {
        return (b.membersCount || 0) - (a.membersCount || 0);
      }
      if (sortBy === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [communities, searchQuery, selectedTopic, joinedOnly, sortBy]);

  return (
    <div className="max-w-6xl mx-auto w-full pb-16 space-y-6 animate-in fade-in-50 duration-200">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Layers className="w-4 h-4" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Communities
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-mono text-xs font-semibold">
              {communities.length} {communities.length === 1 ? 'community' : 'communities'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Browse active developer communities stored in the database, explore their posts, or launch a new topic hub.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadCommunities}
            className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition cursor-pointer"
            title="Refresh communities"
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin text-emerald-600')} />
          </button>

          <button
            type="button"
            data-action="start-community"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Community</span>
          </button>
        </div>
      </div>

      {/* Controls: Search, Topic Chips, Sort & View Mode */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search communities by name, description, or topic..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 shadow-2xs"
            />
          </div>

          {/* Sort & Layout Toggle */}
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-xl py-2 pl-3 pr-8 font-medium text-slate-700 outline-none cursor-pointer shadow-2xs"
            >
              <option value="newest">Newest first</option>
              <option value="members">Most members</option>
              <option value="name">Alphabetical (A–Z)</option>
            </select>

            <div className="inline-flex p-0.5 bg-white border border-slate-200 rounded-xl shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-1.5 rounded-lg transition cursor-pointer',
                  viewMode === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
                )}
                title="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-1.5 rounded-lg transition cursor-pointer',
                  viewMode === 'list' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
                )}
                title="List view"
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Topic Filter Chips */}
        {(availableTopics.length > 0 || user) && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {user && (
              <button
                type="button"
                onClick={() => setJoinedOnly((v) => !v)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer',
                  joinedOnly
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                )}
              >
                Joined Only
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedTopic('all')}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer',
                selectedTopic === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              )}
            >
              All Topics
            </button>
            {availableTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer',
                  selectedTopic === topic
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                )}
              >
                {topic}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Communities List / Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <CommunitySkeleton />
          <CommunitySkeleton />
          <CommunitySkeleton />
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-800">{error}</p>
          <button
            type="button"
            onClick={loadCommunities}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-white text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : filteredCommunities.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/90 text-center shadow-card space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Layers className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              {communities.length === 0 ? 'No communities created yet' : 'No matching communities'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {communities.length === 0
                ? 'Launch the first community hub so members can organize posts by topic.'
                : 'Try clearing your search or topic filter, or start a new community.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            {(searchQuery || selectedTopic !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTopic('all');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              data-action="start-community"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Start a Community</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
              : 'flex flex-col gap-4'
          )}
        >
          {filteredCommunities.map((comm) => {
            const typeInfo = TYPE_META[comm.type] || TYPE_META.public;
            const TypeIcon = typeInfo.icon;
            const accent = comm.baseColor || '#10b981';

            return (
              <article
                key={comm._id || comm.slug}
                onClick={() => navigate(`/communities/${comm.slug}`)}
                className={cn(
                  'bg-white rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover hover:border-slate-300 transition-all overflow-hidden cursor-pointer flex',
                  viewMode === 'grid' ? 'flex-col' : 'flex-col sm:flex-row items-stretch'
                )}
              >
                {/* Accent Header / Side Strip */}
                <div
                  className={cn(
                    'relative flex items-center justify-between px-5',
                    viewMode === 'grid' ? 'h-16 w-full' : 'h-14 sm:h-auto sm:w-20 shrink-0 justify-center'
                  )}
                  style={{ backgroundColor: accent }}
                >
                  <div className="w-10 h-10 rounded-xl bg-white/95 text-slate-900 font-display font-extrabold text-base flex items-center justify-center shadow-sm">
                    r/
                  </div>

                  {viewMode === 'grid' && (comm.isAdmin || comm.isCreator) && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-xs text-white text-[10px] font-semibold">
                      <Crown className="w-3 h-3 text-amber-300" />
                      <span>{comm.isCreator ? 'Creator' : 'Admin'}</span>
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4 min-w-0">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-display font-bold text-base text-slate-900 truncate">
                          r/{comm.name}
                        </h2>
                        <div className="text-[11px] font-mono text-slate-400 truncate">
                          c/{comm.slug}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {comm.isMature && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-mono text-[10px] font-bold">
                            18+
                          </span>
                        )}
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold',
                            typeInfo.badge
                          )}
                        >
                          <TypeIcon className="w-2.5 h-2.5" />
                          <span>{typeInfo.label}</span>
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {comm.description}
                    </p>

                    {comm.topics && comm.topics.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {comm.topics.slice(0, 4).map((topic) => (
                          <span
                            key={topic}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200/80 font-mono text-[10px]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px]">
                      <span className="inline-flex items-center gap-1" title="Recorded members count">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>{comm.membersCount ?? 1}</span>
                      </span>
                      {comm.createdAt && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{formatRelativeTime(comm.createdAt)}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={togglingSlug === comm.slug}
                        onClick={(e) => handleToggleJoin(e, comm)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer',
                          comm.isJoined
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
                        )}
                      >
                        {comm.isJoined ? 'Joined' : 'Join'}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/communities/${comm.slug}`);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CommunitiesHub;
