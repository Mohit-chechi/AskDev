import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  Calendar,
  Share2,
  Users,
  FileText,
  Star,
  CheckCircle2,
  UserPlus,
  UserMinus,
  MessageSquare,
  Sparkles,
  ArrowLeft,
  Loader2,
  LogIn,
  LogOut,
  UserPlus as UserPlusIcon,
  Shield,
  Pencil,
  X,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { useLayoutStore } from '@/store/useLayoutStore';
import { PostCard } from '@/components/feed/PostCard';
import { AvatarPicker } from '@/components/ui/AvatarPicker';
import { PRESET_AVATARS } from '@/lib/avatars';
import { toast } from '@/components/ui/Toaster';
import { formatMetric, cn } from '@/lib/utils';

export function UserProfile() {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const { user: currentAuthUser, isLoading: authLoading, logout, setUser } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const { theme, setTheme, toggleTheme } = useLayoutStore();

  const [profileData, setProfileData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isFollowSubmitting, setIsFollowSubmitting] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAvatar, setEditAvatar] = useState(PRESET_AVATARS[0].url);
  const [savingProfile, setSavingProfile] = useState(false);

  // Load profile and user posts
  const loadProfile = useCallback(async () => {
    if (!paramId && authLoading) return;

    setLoading(true);
    try {
      let targetId = paramId;

      if (!targetId) {
        if (currentAuthUser?._id) {
          targetId = currentAuthUser._id;
        } else {
          setProfileData(null);
          setPosts([]);
          setLoading(false);
          return;
        }
      }

      const [profileRes, postsRes] = await Promise.all([
        api.get(`/users/${targetId}/profile`),
        api.get(`/questions?author=${targetId}&limit=20`),
      ]);

      const data = profileRes.data;
      setProfileData(data);
      setIsFollowing(Boolean(data.isFollowing));
      setFollowerCount(data.followerCount || 0);
      setFollowingCount(data.followingCount || 0);

      const fetchedPosts = postsRes.data?.questions || [];
      setPosts(fetchedPosts);
    } catch (err) {
      console.error('Failed to load user profile:', err);
      toast.error(err.response?.data?.error || 'Failed to load user profile');
    } finally {
      setLoading(false);
    }
  }, [paramId, currentAuthUser, authLoading]);

  useEffect(() => {
    setIsEditModalOpen(false);
    loadProfile();
  }, [loadProfile]);

  const targetUser = profileData?.user;
  const currentUserId = currentAuthUser?._id || currentAuthUser?.id;
  const isSelf = Boolean(
    targetUser &&
      currentUserId &&
      (currentUserId.toString() === (targetUser._id || targetUser.id)?.toString())
  );

  // Follow / Unfollow handler
  const handleFollowToggle = async () => {
    if (!currentAuthUser) {
      openAuthModal({ mode: 'login', reason: `Sign in to follow ${targetUser?.name || 'developers'}.` });
      return;
    }
    if (!targetUser || isFollowSubmitting) return;

    const nextState = !isFollowing;
    setIsFollowing(nextState);
    setFollowerCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
    setIsFollowSubmitting(true);

    try {
      if (nextState) {
        const res = await api.post(`/users/${targetUser._id}/follow`);
        if (res.data?.followerCount !== undefined) {
          setFollowerCount(res.data.followerCount);
        }
        toast.success(`Following ${targetUser.name}`);
      } else {
        const res = await api.delete(`/users/${targetUser._id}/follow`);
        if (res.data?.followerCount !== undefined) {
          setFollowerCount(res.data.followerCount);
        }
        toast.success(`Unfollowed ${targetUser.name}`);
      }
    } catch (err) {
      // Revert optimistic state on failure
      setIsFollowing(!nextState);
      setFollowerCount((prev) => (nextState ? Math.max(0, prev - 1) : prev + 1));
      const msg = err.response?.data?.error || 'Failed to update follow state';
      toast.error(msg);
    } finally {
      setIsFollowSubmitting(false);
    }
  };

  // Share profile link
  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Profile URL copied to clipboard');
    }
  };

  const authorInitials = targetUser?.name
    ? targetUser.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  const authorHandle = targetUser?.name
    ? `@${targetUser.name.toLowerCase().replace(/\s+/g, '_')}`
    : '@developer';

  const joinedDateStr = targetUser?.createdAt
    ? new Date(targetUser.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : 'Recently';

  // SKELETON LOADER STATE
  if (loading) {
    return (
      <div className="max-w-3xl w-full mx-auto pb-16 space-y-6">
        {/* Profile Card Skeleton */}
        <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-card border border-slate-200/90 animate-pulse space-y-6">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-2xl bg-slate-200 shrink-0" />
              <div className="space-y-2 pt-1">
                <div className="w-40 h-6 bg-slate-200 rounded-lg" />
                <div className="w-24 h-4 bg-slate-100 rounded" />
                <div className="w-56 h-3.5 bg-slate-100 rounded" />
              </div>
            </div>
            <div className="w-28 h-9 bg-slate-200 rounded-xl" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <div className="w-12 h-3 bg-slate-200 rounded" />
                <div className="w-16 h-6 bg-slate-300 rounded" />
              </div>
            ))}
          </div>
        </div>

        {/* Post List Skeleton */}
        <div className="space-y-4">
          <div className="w-32 h-5 bg-slate-200 rounded-lg animate-pulse" />
          {[1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/90 animate-pulse space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-200" />
                <div className="space-y-1">
                  <div className="w-28 h-3.5 bg-slate-200 rounded" />
                  <div className="w-16 h-2.5 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="w-3/4 h-5 bg-slate-200 rounded" />
              <div className="w-full h-12 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!paramId && !authLoading && !currentAuthUser) {
    return (
      <div className="max-w-lg mx-auto py-14 px-4 text-center">
        <div className="bg-white rounded-2xl p-8 border border-slate-200/90 shadow-card space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Sign in to view your profile</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Log in or create an account to manage your posts, saved bookmarks, and community memberships.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal({ mode: 'login', reason: 'Sign in to view and manage your profile.' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal({ mode: 'register', reason: 'Create your account and pick an avatar.' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition cursor-pointer"
            >
              <UserPlusIcon className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!targetUser) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <Users className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">User Not Found</h2>
        <p className="text-sm text-slate-500">
          The requested profile does not exist or may have been deleted.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl w-full mx-auto pb-16 space-y-6">
      {/* 1. PROFILE HEADER CARD */}
      <section className="bg-white rounded-2xl p-6 sm:p-7 shadow-card border border-slate-200/90 relative overflow-hidden">
        {/* Subtle decorative top border accent */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500" />

        <div className="flex flex-col sm:flex-row items-start justify-between gap-5">
          {/* Avatar & Core Info */}
          <div className="flex items-start gap-4 sm:gap-5 min-w-0">
            {/* Avatar */}
            <div className="relative shrink-0">
              {targetUser.avatarUrl ? (
                <img
                  src={targetUser.avatarUrl}
                  alt={targetUser.name}
                  className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl object-cover ring-2 ring-emerald-500/20 shadow-md"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-tr from-emerald-700 via-emerald-600 to-teal-500 flex items-center justify-center text-white text-2xl font-bold shadow-md select-none">
                  {authorInitials}
                </div>
              )}
              {/* Online indicator */}
              <span
                className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full ring-2 ring-white shadow-2xs"
                title="Online"
              />
            </div>

            {/* Name, Handle & Reputation */}
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {targetUser.name}
                </h1>

                {/* Reputation Pill */}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-mono text-xs font-bold border border-emerald-200">
                  <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                  <span>{formatMetric(targetUser.reputation || 1)}</span>
                </span>
              </div>

              <div className="text-xs sm:text-sm text-slate-400 font-mono">
                {authorHandle}
              </div>

              {/* Bio */}
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg pt-0.5">
                {targetUser.bio || 'Full-stack developer building on DevAsk.'}
              </p>

              {/* Join Date */}
              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono pt-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Joined {joinedDateStr}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons: Follow / Edit / Logout + Share */}
          <div className="flex items-center gap-2 flex-wrap shrink-0 self-end sm:self-start">
            {isSelf ? (
              <>
                {currentAuthUser?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-2xs transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const next = theme === 'dark' ? 'light' : 'dark';
                    toggleTheme();
                    toast.success(`Switched to ${next} theme`);
                  }}
                  aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 shadow-2xs transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>Light Theme</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Dark Theme</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditName(targetUser.name || '');
                    setEditBio(targetUser.bio || '');
                    setEditAvatar(targetUser.avatarUrl || PRESET_AVATARS[0].url);
                    setIsEditModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 shadow-2xs transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: 'login', reason: 'Sign in with a different AskDev account.' })}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-2xs transition-colors cursor-pointer"
                >
                  <span>Switch Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    toast.success('Signed out');
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleFollowToggle}
                disabled={isFollowSubmitting}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer',
                  isFollowing
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/10'
                )}
              >
                {isFollowSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isFollowing ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              title="Share profile URL"
              className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 border border-slate-200/90 shadow-2xs transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Profile Settings: Appearance Bar for Account Owner */}
        {isSelf && (
          <div className="mt-5 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200/80 flex items-center justify-center shrink-0">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900">Profile Settings · Appearance</div>
                <div className="text-[11px] text-slate-500">
                  Switch AskDev between clean daylight and obsidian dark mode.
                </div>
              </div>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  if (theme !== 'light') {
                    setTheme('light');
                    toast.success('Light theme enabled');
                  }
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer',
                  theme === 'light'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (theme !== 'dark') {
                    setTheme('dark');
                    toast.success('Dark theme enabled');
                  }
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer',
                  theme === 'dark'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. STATS ROW (Post count, Followers, Following, Reputation) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-slate-100">
          {/* Post Count */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Posts</span>
              <FileText className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {profileData?.postCount ?? posts.length}
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-0.5">Published threads</div>
          </div>

          {/* Follower Count */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Followers</span>
              <Users className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {followerCount}
            </div>
            <div className="text-[11px] text-emerald-600 font-mono mt-0.5">Active subscribers</div>
          </div>

          {/* Following Count */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Following</span>
              <Users className="w-3.5 h-3.5 text-indigo-500" />
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {followingCount}
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-0.5">Developers followed</div>
          </div>

          {/* Reputation */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">Reputation</span>
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold text-emerald-700">
              {formatMetric(targetUser.reputation || 1)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-0.5">Community score</div>
          </div>
        </div>
      </section>

      {/* 3. USER POSTS STREAM (Reusing EXISTING PostCard) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Posts & Threads
            </h2>
            <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {posts.length}
            </span>
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-slate-200/90 text-center shadow-card space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No posts published yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {targetUser.name} hasn't posted any questions, code snippets, or discussions yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onTagClick={(tag) => navigate(`/?tag=${encodeURIComponent(tag)}`)}
                onPostUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)))
                }
                onPostDeleted={(deletedId) =>
                  setPosts((prev) => prev.filter((p) => p._id !== deletedId))
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in-50 duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setIsEditModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-2">
                <Pencil className="w-4 h-4 text-emerald-600" />
                <h3 className="font-display font-bold text-sm text-slate-900">Edit Profile</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (savingProfile) return;
                const cleanName = editName.trim();
                const cleanBio = editBio.trim();
                if (cleanName.length < 2 || cleanName.length > 80) {
                  toast.error('Name must be between 2 and 80 characters');
                  return;
                }
                setSavingProfile(true);
                try {
                  const res = await api.patch('/users/me', {
                    name: cleanName,
                    bio: cleanBio,
                    avatarUrl: editAvatar,
                  });
                  const updatedUser = res.data.user;
                  setProfileData((prev) => (prev ? { ...prev, user: updatedUser } : prev));
                  setUser(updatedUser);
                  setIsEditModalOpen(false);
                  toast.success('Profile updated');
                } catch (err) {
                  toast.error(err.response?.data?.error || 'Failed to update profile');
                } finally {
                  setSavingProfile(false);
                }
              }}
              className="p-5 space-y-4"
            >
              <AvatarPicker value={editAvatar} onChange={setEditAvatar} compact />

              <div className="space-y-1.5">
                <label htmlFor="edit-profile-name" className="block text-xs font-semibold text-slate-700">
                  Display Name
                </label>
                <input
                  id="edit-profile-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="edit-profile-bio" className="block text-xs font-semibold text-slate-700">
                    Bio
                  </label>
                  <span className="text-[11px] font-mono text-slate-400">{editBio.length} / 300</span>
                </div>
                <textarea
                  id="edit-profile-bio"
                  rows={3}
                  maxLength={300}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell the community what you build..."
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Theme preference inside Profile Settings modal */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-2">
                  {theme === 'dark' ? (
                    <Moon className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Sun className="w-4 h-4 text-amber-500" />
                  )}
                  <span className="text-xs font-semibold text-slate-800">Interface Theme</span>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                >
                  {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default UserProfile;
