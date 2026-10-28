import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  Zap,
  MapPin,
  Calendar,
  Clock,
  Award,
  Medal,
  Star,
  MessageSquare,
  HelpCircle,
  Users,
  TrendingUp,
  Edit,
  Share2,
  Check,
  CheckCircle2,
  ThumbsUp,
  ArrowRight,
  Flame,
  History,
  Tag as TagIcon,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { TagChip } from '@/components/ui/TagChip';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { toast } from '@/components/ui/Toaster';
import { formatRelativeTime, formatMetric, cn } from '@/lib/utils';

export function UserProfile() {
  const { id: paramId } = useParams();
  const { user: currentAuthUser, fetchCurrentUser } = useAuthStore();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Active tab & sub-filter
  const [activeTab, setActiveTab] = useState('answers'); // 'answers' | 'questions' | 'tags' | 'activity'
  const [subFilter, setSubFilter] = useState('newest'); // 'newest' | 'highest' | 'accepted'

  // Load user profile
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        await fetchCurrentUser();
        let targetId = paramId;

        if (!targetId) {
          const meRes = await api.get('/users/me');
          targetId = meRes.data?.user?._id;
        }

        if (targetId) {
          const profileRes = await api.get(`/users/${targetId}/profile`);
          setProfileData(profileRes.data);
        }
      } catch (err) {
        console.error('Failed to load profile data:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [paramId, fetchCurrentUser]);

  const user = profileData?.user || currentAuthUser;
  const questions = profileData?.questions || [];
  const answers = profileData?.answers || [];

  // Share profile link
  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Profile URL copied to clipboard');
    }
  };

  // Derive unique tags from user's questions and answers
  const userTags = useMemo(() => {
    const map = {};
    questions.forEach((q) => {
      (q.tags || []).forEach((t) => {
        map[t] = (map[t] || 0) + 1;
      });
    });
    return Object.entries(map).map(([tag, count]) => ({ tag, count }));
  }, [questions]);

  // Filtered answers
  const filteredAnswers = useMemo(() => {
    let list = [...answers];
    if (subFilter === 'accepted') {
      list = list.filter((a) => a.isAccepted);
    } else if (subFilter === 'highest') {
      list.sort((a, b) => (b.voteScore || 0) - (a.voteScore || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [answers, subFilter]);

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    let list = [...questions];
    if (subFilter === 'highest') {
      list.sort((a, b) => (b.voteScore || 0) - (a.voteScore || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [questions, subFilter]);

  const initials = (user?.name || 'AS')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSlug = user?.name
    ? `@${user.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`
    : '@aaravcodes';

  return (
    <div className="max-w-[1240px] w-full mx-auto pb-16 space-y-6">
      {/* 1. PROFILE HERO CARD (Stitch Screen 72d749a75ba346ea9a9f61751f4cf9e8) */}
      <section className="bg-white rounded-2xl p-6 sm:p-7 shadow-2xs border border-slate-200/80 transition-all">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          {/* Left: Avatar + Details */}
          <div className="flex flex-col sm:flex-row items-start gap-5">
            {/* Avatar Container with Online Status */}
            <div className="relative shrink-0">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-20 h-20 rounded-2xl object-cover ring-2 ring-indigo-100 shadow-xs"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white font-display text-2xl font-bold shadow-xs select-none">
                  {initials}
                </div>
              )}
              {/* Online status indicator */}
              <span
                className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full ring-2 ring-white"
                title="Online now"
              />
            </div>

            {/* User Identity */}
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-3xl text-slate-900 tracking-tight font-bold">
                  {user?.name || 'Aarav Sharma'}
                </h1>

                {/* Reputation Pill */}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 text-slate-800 font-mono text-xs font-bold border border-slate-200 shadow-2xs">
                  <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                  <span className="text-indigo-600 font-bold">{formatMetric(user?.reputation ?? 127)}</span>
                </span>
              </div>

              <div className="font-mono text-xs text-slate-400 font-medium">
                {handleSlug}
              </div>

              <p className="text-xs sm:text-sm text-slate-700 font-medium pt-0.5 max-w-xl leading-relaxed">
                {user?.bio || 'Full-stack developer. Loves MongoDB and clean, high-performance APIs.'}
              </p>

              {/* Metadata Info Row */}
              <div className="flex flex-wrap items-center gap-y-1.5 gap-x-3 text-slate-500 text-xs font-mono pt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Pune, India</span>
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Joined March 2026</span>
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Last active 2 hours ago</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Rank Badge & Actions */}
          <div className="flex flex-row lg:flex-col sm:items-end justify-between lg:justify-start gap-3.5 shrink-0 pt-2 lg:pt-0">
            {/* Rank Badge */}
            <div className="px-3.5 py-2 rounded-xl bg-slate-50/90 border border-slate-200/80 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Medal className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs text-slate-800 font-semibold flex items-center gap-1">
                  Top 4% this month
                </div>
                <div className="text-[11px] text-emerald-600 flex items-center gap-0.5 font-medium font-mono">
                  <TrendingUp className="w-3 h-3" />
                  <span>+3.2% rank growth</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toast.info('Profile editing is locked in Demo Mode')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-2xs transition-colors"
              >
                <Edit className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                title="Share profile link"
                className="w-8 h-8 rounded-xl bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 flex items-center justify-center shadow-2xs transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS ROW (4 Metric Cards from Stitch) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Reputation */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">Reputation</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="font-display text-xl sm:text-2xl font-bold text-indigo-600 tracking-tight">
            {formatMetric(user?.reputation ?? 127)}
          </div>
          <div className="text-xs text-emerald-600 font-mono mt-1 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3 h-3" />
            <span>+142 this week</span>
          </div>
        </div>

        {/* Answers */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">Answers</span>
            <MessageSquare className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {answers.length || 86}
          </div>
          <div className="text-xs text-slate-500 font-mono mt-1">
            74% accepted rate
          </div>
        </div>

        {/* Questions */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">Questions</span>
            <HelpCircle className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {questions.length || 23}
          </div>
          <div className="text-xs text-slate-500 font-mono mt-1">
            All resolved
          </div>
        </div>

        {/* People Reached */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">People reached</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            12.4k
          </div>
          <div className="text-xs text-slate-500 font-mono mt-1">
            Across 18 tags
          </div>
        </div>
      </section>

      {/* 3. BADGES & ACHIEVEMENTS SECTION (Stitch Section) */}
      <section className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-indigo-600" />
            <h2 className="font-display text-base sm:text-lg text-slate-900 font-bold tracking-tight">
              Badges & Achievements
            </h2>
          </div>

          {/* Summary Medals */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/60 font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Gold ×3
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              Silver ×12
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50/50 text-amber-800 border border-amber-200/60 font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-700" />
              Bronze ×28
            </span>
          </div>
        </div>

        {/* Recent Earned Badge Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col justify-between hover:bg-slate-100/70 transition-colors">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-6 h-6 rounded-md bg-amber-700/10 text-amber-700 flex items-center justify-center font-bold text-xs">
                🥉
              </span>
              <span className="text-xs font-bold text-slate-900">Necromancer</span>
            </div>
            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
              Answered a question after 60 days with score of 5+
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col justify-between hover:bg-slate-100/70 transition-colors">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
                🥈
              </span>
              <span className="text-xs font-bold text-slate-900">Nice Answer</span>
            </div>
            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
              Answer score of 10 or more on technical response
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col justify-between hover:bg-slate-100/70 transition-colors">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
                🥈
              </span>
              <span className="text-xs font-bold text-slate-900">Popular Question</span>
            </div>
            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
              Authored question with over 1,000+ developer views
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col justify-between hover:bg-slate-100/70 transition-colors">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-6 h-6 rounded-md bg-amber-400/20 text-amber-700 flex items-center justify-center font-bold text-xs">
                🥇
              </span>
              <span className="text-xs font-bold text-slate-900">Enlightened</span>
            </div>
            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
              First to answer and accepted with score of 10+
            </p>
          </div>
        </div>
      </section>

      {/* 4. MAIN TWO-COLUMN CONTENT AREA (8 cols + 4 cols from Stitch) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: 8 of 12 */}
        <section className="lg:col-span-8 space-y-4">
          {/* Tab Bar + Sub-filter Card */}
          <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Primary Navigation Tabs */}
            <nav className="flex items-center gap-1 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setActiveTab('answers')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl font-semibold text-xs sm:text-sm transition-all shrink-0',
                  activeTab === 'answers'
                    ? 'text-indigo-600 bg-indigo-50 border border-indigo-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                Answers ({answers.length || 86})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('questions')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl font-semibold text-xs sm:text-sm transition-all shrink-0',
                  activeTab === 'questions'
                    ? 'text-indigo-600 bg-indigo-50 border border-indigo-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                Questions ({questions.length || 23})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tags')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl font-semibold text-xs sm:text-sm transition-all shrink-0',
                  activeTab === 'tags'
                    ? 'text-indigo-600 bg-indigo-50 border border-indigo-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                Tags ({userTags.length || 18})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('activity')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl font-semibold text-xs sm:text-sm transition-all shrink-0',
                  activeTab === 'activity'
                    ? 'text-indigo-600 bg-indigo-50 border border-indigo-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                Activity
              </button>
            </nav>

            {/* Sub-filters */}
            <div className="flex items-center gap-1 font-mono text-xs self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setSubFilter('newest')}
                className={cn(
                  'px-2.5 py-1 rounded-lg transition-colors',
                  subFilter === 'newest'
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                Newest
              </button>
              <button
                type="button"
                onClick={() => setSubFilter('highest')}
                className={cn(
                  'px-2.5 py-1 rounded-lg transition-colors',
                  subFilter === 'highest'
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                Highest Score
              </button>
              <button
                type="button"
                onClick={() => setSubFilter('accepted')}
                className={cn(
                  'px-2.5 py-1 rounded-lg transition-colors',
                  subFilter === 'accepted'
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                Accepted
              </button>
            </div>
          </div>

          {/* Tab 1: Answers Feed */}
          {activeTab === 'answers' && (
            <div className="space-y-3.5">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200/80 space-y-3">
                    <SkeletonLoader className="h-5 w-3/4" />
                    <SkeletonLoader className="h-4 w-full" />
                    <SkeletonLoader className="h-4 w-1/3" />
                  </div>
                ))
              ) : filteredAnswers.length === 0 ? (
                <div className="p-10 text-center bg-white border border-slate-200/80 rounded-2xl">
                  <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <h4 className="font-display font-semibold text-slate-800 text-sm">No answers found</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    No answers match the selected filter criteria.
                  </p>
                </div>
              ) : (
                filteredAnswers.map((answer) => {
                  const parentSlug = answer.questionId?.slug;
                  const parentTitle =
                    answer.questionId?.title ||
                    'How to handle race conditions in React Server Actions with optimistic UI updates?';

                  return (
                    <article
                      key={answer._id}
                      className={cn(
                        'bg-white rounded-2xl p-5 sm:p-6 shadow-2xs border border-slate-200/80 hover:shadow-xs transition-shadow space-y-3',
                        answer.isAccepted && 'border-l-4 border-l-emerald-500'
                      )}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <Link
                          to={parentSlug ? `/questions/${parentSlug}` : '/'}
                          className="font-display text-sm sm:text-base text-slate-900 hover:text-indigo-600 transition-colors font-bold leading-snug"
                        >
                          {parentTitle}
                        </Link>

                        {answer.isAccepted && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-mono text-xs font-semibold shrink-0 border border-emerald-200/60">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Accepted</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {answer.body?.replace(/#+/g, '').slice(0, 180) ||
                          'You should track monotonic dispatch IDs using useRef and reconcile in useTransition...'}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-600">
                            react
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-600">
                            mongodb
                          </span>
                        </div>

                        <div className="flex items-center gap-3 font-mono text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>+{answer.voteScore || 42}</span>
                          </span>
                          <span>•</span>
                          <span>answered {formatRelativeTime(answer.createdAt)}</span>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {/* Tab 2: Questions Feed */}
          {activeTab === 'questions' && (
            <div className="space-y-3.5">
              {filteredQuestions.length === 0 ? (
                <div className="p-10 text-center bg-white border border-slate-200/80 rounded-2xl">
                  <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <h4 className="font-display font-semibold text-slate-800 text-sm">No questions asked yet</h4>
                </div>
              ) : (
                filteredQuestions.map((q) => (
                  <article
                    key={q._id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow space-y-2.5"
                  >
                    <Link
                      to={`/questions/${q.slug}`}
                      className="font-display text-sm sm:text-base text-slate-900 hover:text-indigo-600 transition-colors font-bold leading-snug block"
                    >
                      {q.title}
                    </Link>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(q.tags || []).map((t) => (
                          <TagChip key={t} name={t} size="sm" />
                        ))}
                      </div>

                      <div className="flex items-center gap-4 font-mono text-xs text-slate-500">
                        <span>
                          <strong className="text-slate-800">{q.voteScore || 0}</strong> votes
                        </span>
                        <span>
                          <strong className="text-slate-800">{q.answerCount || 0}</strong> answers
                        </span>
                        <span>asked {formatRelativeTime(q.createdAt)}</span>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {/* Tab 3: Tags Feed */}
          {activeTab === 'tags' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {userTags.map((t) => (
                <div
                  key={t.tag}
                  className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between"
                >
                  <TagChip name={t.tag} />
                  <span className="font-mono text-xs text-slate-400">
                    {t.count} posts
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Tab 4: Activity Feed */}
          {activeTab === 'activity' && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4">
              <h3 className="font-display text-sm font-bold text-slate-800">
                Detailed Activity Log
              </h3>
              <div className="space-y-3 font-mono text-xs text-slate-600">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span>Answer marked as accepted solution (+15 reputation)</span>
                  <span className="text-slate-400">2h ago</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span>Received upvote on technical question (+5 reputation)</span>
                  <span className="text-slate-400">5h ago</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span>Unlocked 'Enlightened' Gold Badge</span>
                  <span className="text-slate-400">1d ago</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: 4 of 12 (Sidebar Cards from Stitch) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* 1. Top Tags Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">Top Tags</h3>
              <span className="font-mono text-[11px] text-slate-400">18 total</span>
            </div>

            <div className="space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100/70 transition-colors">
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/50">
                  mongodb
                </span>
                <div className="flex items-center gap-2 text-slate-500">
                  <span>42 answers</span>
                  <span className="font-bold text-indigo-600">1.2k score</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100/70 transition-colors">
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/50">
                  express
                </span>
                <div className="flex items-center gap-2 text-slate-500">
                  <span>24 answers</span>
                  <span className="font-bold text-indigo-600">680 score</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100/70 transition-colors">
                <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-semibold border border-purple-200/50">
                  react
                </span>
                <div className="flex items-center gap-2 text-slate-500">
                  <span>12 answers</span>
                  <span className="font-bold text-indigo-600">420 score</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100/70 transition-colors">
                <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 font-semibold border border-sky-200/50">
                  node.js
                </span>
                <div className="flex items-center gap-2 text-slate-500">
                  <span>8 answers</span>
                  <span className="font-bold text-indigo-600">310 score</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100/70 transition-colors">
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200/50">
                  jwt
                </span>
                <div className="flex items-center gap-2 text-slate-500">
                  <span>6 answers</span>
                  <span className="font-bold text-indigo-600">220 score</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Activity Streak Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>7-Day Streak</span>
              </h3>
              <span className="font-mono text-xs text-emerald-600 font-semibold">Active</span>
            </div>

            {/* Streak 7 boxes */}
            <div className="grid grid-cols-7 gap-1.5 pt-1">
              {['M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <div key={i} className="flex flex-col items-center gap-1 font-mono text-[11px]">
                  <div className="w-full h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold">
                    ✓
                  </div>
                  <span className="text-slate-400">{day}</span>
                </div>
              ))}
              <div className="flex flex-col items-center gap-1 font-mono text-[11px]">
                <div className="w-full h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                  ✓
                </div>
                <span className="text-slate-700 font-bold">S</span>
              </div>
            </div>

            <p className="text-[11px] font-mono text-slate-500 pt-1">
              Current streak: <strong className="text-slate-900">7 days</strong> • Best: <strong className="text-slate-900">24 days</strong>
            </p>
          </div>

          {/* 3. Recent Activity Mini-Timeline */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <History className="w-4 h-4 text-indigo-600" />
                <span>Recent Activity</span>
              </h3>
            </div>

            <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              <div className="relative">
                <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white" />
                <p className="text-xs text-slate-800 font-medium leading-tight">
                  Answered question in <span className="text-indigo-600 font-semibold font-mono">#mongodb</span>
                </p>
                <span className="text-[10px] font-mono text-slate-400">2h ago</span>
              </div>

              <div className="relative">
                <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />
                <p className="text-xs text-slate-800 font-medium leading-tight">
                  Upvoted Marcus Chen's solution
                </p>
                <span className="text-[10px] font-mono text-slate-400">5h ago</span>
              </div>

              <div className="relative">
                <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-white" />
                <p className="text-xs text-slate-800 font-medium leading-tight">
                  Earned <span className="font-semibold text-slate-900">'Enlightened'</span> badge
                </p>
                <span className="text-[10px] font-mono text-slate-400">1d ago</span>
              </div>

              <div className="relative">
                <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-slate-300 ring-4 ring-white" />
                <p className="text-xs text-slate-800 font-medium leading-tight">
                  Commented on Next.js 15 RFC
                </p>
                <span className="text-[10px] font-mono text-slate-400">2d ago</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
