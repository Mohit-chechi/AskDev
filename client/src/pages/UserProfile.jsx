import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  HelpCircle,
  MessageSquare,
  Calendar,
  CheckCircle2,
  Award,
  Layers,
  ArrowRight,
  ExternalLink,
  Shield,
  Mail,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { TagChip } from '@/components/ui/TagChip';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { formatRelativeTime, formatMetric, cn } from '@/lib/utils';

export function UserProfile() {
  const { user: currentAuthUser, fetchCurrentUser } = useAuthStore();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('questions'); // 'questions' | 'answers'

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        // Ensure auth user is up-to-date
        await fetchCurrentUser();
        const meRes = await api.get('/users/me');
        const user = meRes.data?.user;
        if (user?._id) {
          const profileRes = await api.get(`/users/${user._id}/profile`);
          setProfileData(profileRes.data);
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [fetchCurrentUser]);

  const user = profileData?.user || currentAuthUser;
  const questions = profileData?.questions || [];
  const answers = profileData?.answers || [];

  return (
    <div className="max-w-7xl mx-auto w-full pb-16">
      {/* Derived Header Notice Pill */}
      <div className="mb-6 flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-mono font-medium">
          <Award className="w-3.5 h-3.5 text-indigo-600" />
          <span>User Profile</span>
          <span className="text-slate-400">·</span>
          <span className="text-indigo-600 font-semibold">Derived UI (Condition 4)</span>
        </div>
      </div>

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <Avatar
            src={user?.avatarUrl}
            name={user?.name || 'Developer'}
            size="xl"
            ring
            className="w-20 h-20 sm:w-24 sm:h-24 ring-4 ring-indigo-100"
          />

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {user?.name || 'You (Demo)'}
              </h1>
              <Badge variant="demo" className="text-xs">
                Demo User
              </Badge>
              {user?.role === 'admin' && (
                <Badge variant="soft" className="bg-purple-50 text-purple-700 border-purple-200">
                  Admin
                </Badge>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
              {user?.bio || 'Full-stack developer building robust, concurrent community web apps.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{user?.email || 'developer@example.com'}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Joined DevQuery Community</span>
              </span>
            </div>
          </div>

          {/* Right Rep & Activity Card */}
          <div className="w-full sm:w-auto p-4 rounded-xl bg-gradient-to-br from-amber-50/60 via-amber-100/30 to-amber-50/80 border border-amber-200/60 shadow-2xs text-center sm:text-right shrink-0">
            <div className="flex items-center justify-center sm:justify-end gap-1.5 text-amber-700 font-bold font-mono text-2xl">
              <Sparkles className="w-5 h-5 fill-amber-500 text-amber-500" />
              <span>{formatMetric(user?.reputation ?? 100)}</span>
            </div>
            <div className="text-[11px] font-medium text-amber-800 uppercase tracking-wider font-mono mt-0.5">
              Reputation Points
            </div>
            <div className="text-[10px] text-amber-600/90 mt-1">
              Top 5% contributor this month
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100">
            <div className="text-slate-400 text-xs font-mono">Questions Asked</div>
            <div className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
              {questions.length}
            </div>
          </div>

          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100">
            <div className="text-slate-400 text-xs font-mono">Answers Given</div>
            <div className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
              {answers.length}
            </div>
          </div>

          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100">
            <div className="text-slate-400 text-xs font-mono">Accepted Solves</div>
            <div className="font-display text-lg sm:text-xl font-bold text-emerald-600 mt-0.5">
              {answers.filter((a) => a.isAccepted).length}
            </div>
          </div>

          <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100">
            <div className="text-slate-400 text-xs font-mono">Impact Score</div>
            <div className="font-display text-lg sm:text-xl font-bold text-indigo-600 mt-0.5">
              100%
            </div>
          </div>
        </div>
      </div>

      {/* Profile Activity Tabs */}
      <div className="space-y-4">
        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors -mb-px',
              activeTab === 'questions'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            )}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Questions ({questions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('answers')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors -mb-px',
              activeTab === 'answers'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            )}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Answers ({answers.length})</span>
          </button>
        </div>

        {/* Tab 1: Questions List */}
        {activeTab === 'questions' && (
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                  <SkeletonLoader className="h-5 w-3/4" />
                  <SkeletonLoader className="h-4 w-1/3" />
                </div>
              ))
            ) : questions.length === 0 ? (
              <div className="p-10 text-center bg-white border border-slate-200/80 rounded-2xl">
                <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <h4 className="font-display font-semibold text-slate-800 text-sm">No questions asked yet</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Have a technical challenge? Ask the community to start earning reputation.
                </p>
                <Link
                  to="/ask"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <span>Ask a question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              questions.map((q) => (
                <div
                  key={q._id}
                  className="p-4 sm:p-5 bg-white border border-slate-200/80 hover:border-indigo-300 rounded-xl transition-all shadow-2xs hover:shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/questions/${q.slug}`}
                      className="font-display font-bold text-sm sm:text-base text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1"
                    >
                      {q.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {(q.tags || []).map((tag) => (
                        <TagChip key={tag} name={tag} size="sm" />
                      ))}
                      <span className="text-[11px] font-mono text-slate-400 ml-1">
                        asked {formatRelativeTime(q.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 text-right font-mono text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{q.voteScore || 0}</span>
                      <span className="text-slate-400 ml-1">votes</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-800">{q.answerCount || 0}</span>
                      <span className="text-slate-400 ml-1">answers</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Answers List */}
        {activeTab === 'answers' && (
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                  <SkeletonLoader className="h-5 w-3/4" />
                  <SkeletonLoader className="h-4 w-1/3" />
                </div>
              ))
            ) : answers.length === 0 ? (
              <div className="p-10 text-center bg-white border border-slate-200/80 rounded-2xl">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <h4 className="font-display font-semibold text-slate-800 text-sm">No answers posted yet</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Browse questions on the feed and share your expertise to earn +10 or +15 reputation.
                </p>
                <Link
                  to="/"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <span>Browse questions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              answers.map((a) => {
                const parentSlug = a.questionId?.slug;
                const parentTitle = a.questionId?.title || 'Question';

                return (
                  <div
                    key={a._id}
                    className="p-4 sm:p-5 bg-white border border-slate-200/80 hover:border-indigo-300 rounded-xl transition-all shadow-2xs hover:shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-slate-400">Answered on:</span>
                        {parentSlug ? (
                          <Link
                            to={`/questions/${parentSlug}`}
                            className="font-display font-bold text-xs sm:text-sm text-slate-800 hover:text-indigo-600 transition-colors line-clamp-1"
                          >
                            {parentTitle}
                          </Link>
                        ) : (
                          <span className="font-display font-semibold text-xs text-slate-600">
                            {parentTitle}
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] font-mono text-slate-400 mt-1">
                        posted {formatRelativeTime(a.createdAt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {a.isAccepted && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-medium font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Accepted (+15)</span>
                        </span>
                      )}

                      <div className="font-mono text-xs">
                        <span className="font-bold text-slate-800">{a.voteScore || 0}</span>
                        <span className="text-slate-400 ml-1">votes</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
