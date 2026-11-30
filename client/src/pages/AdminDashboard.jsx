import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Users,
  FileText,
  Layers,
  Flag,
  RefreshCw,
  Trash2,
  CheckCircle2,
  XCircle,
  Search,
  Lock,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Clock,
  Award,
  Hash,
  Info,
  PieChart,
  Eye,
  EyeOff,
  Download,
  UserCheck,
  Ban,
  ShieldCheck,
  Loader2,
  History,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { ConfirmDeleteModal } from '@/components/feed/ConfirmDeleteModal';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AdminInspectDrawer } from '@/components/admin/AdminInspectDrawer';
import { ActivityChart, PostMix, HourChart } from '@/components/admin/AdminCharts';
import { toast } from '@/components/ui/Toaster';
import { cn, formatRelativeTime } from '@/lib/utils';

const REASON_BADGE = {
  spam: 'bg-amber-50 text-amber-800 border-amber-200',
  harassment: 'bg-rose-50 text-rose-800 border-rose-200',
  inappropriate: 'bg-orange-50 text-orange-800 border-orange-200',
  duplicate: 'bg-sky-50 text-sky-800 border-sky-200',
  other: 'bg-slate-100 text-slate-700 border-slate-200',
};

const STATUS_BADGE = {
  pending: 'bg-rose-50 text-rose-700 border-rose-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  dismissed: 'bg-slate-100 text-slate-600 border-slate-200',
};

const ROLE_BADGE = {
  admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  moderator: 'bg-amber-50 text-amber-700 border-amber-200',
  user: 'bg-slate-100 text-slate-700 border-slate-200',
};

const AUDIT_BADGE = {
  remove_post: 'bg-rose-50 text-rose-700 border-rose-200',
  remove_answer: 'bg-rose-50 text-rose-700 border-rose-200',
  dismiss_flag: 'bg-slate-100 text-slate-700 border-slate-200',
  resolve_flag: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  update_user_role: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  suspend_user: 'bg-amber-50 text-amber-800 border-amber-200',
  unsuspend_user: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const RANGE_OPTIONS = [
  { value: 7, label: '7d' },
  { value: 30, label: '30d' },
  { value: 90, label: '90d' },
];

const isDemoUserEmail = (email) => /@demo\.askdev\.local$/i.test(email || '');

function formatPeriodDelta(current = 0, previous = 0) {
  const diff = Number(current) - Number(previous);
  if (diff > 0) return { label: `+${diff} vs prev`, tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  if (diff < 0) return { label: `${diff} vs prev`, tone: 'text-amber-700 bg-amber-50 border-amber-200' };
  return { label: 'Same as prev', tone: 'text-slate-600 bg-slate-100 border-slate-200' };
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function PaginationBar({ page, pages, loading, onPrev, onNext }) {
  if (!pages || pages <= 1) return null;
  return (
    <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 border border-slate-200/90 shadow-card">
      <button
        type="button"
        disabled={page <= 1 || loading}
        onClick={onPrev}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700 cursor-pointer"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        <span>Previous</span>
      </button>

      <span className="text-xs font-mono text-slate-600">
        Page {page} of {pages}
      </span>

      <button
        type="button"
        disabled={page >= pages || loading}
        onClick={onNext}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700 cursor-pointer"
      >
        <span>Next</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function AdminPortalSignIn() {
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      const signed = await login(email.trim(), password);
      if (signed.role !== 'admin') {
        setErrorMsg('Administrator privileges are required for this console.');
      } else {
        toast.success(`Authenticated as ${signed.name}`);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 text-white">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-semibold">
            AskDev Operations Console
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Administrator Sign In</h1>
          <p className="text-xs text-slate-400">
            Restricted access portal for moderation, governance, and platform analytics.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-300">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@domain.com"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-300">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? 'Verifying credentials...' : 'Enter Admin Console'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading, logout } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'reports' | 'posts' | 'users' | 'communities' | 'audit'
  const [days, setDays] = useState(30);
  const [chartMode, setChartMode] = useState('activity');

  const [analytics, setAnalytics] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  const [usersList, setUsersList] = useState([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPagination, setUsersPagination] = useState({ total: 0, page: 1, limit: 15, pages: 1 });
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('all');
  const [userStatus, setUserStatus] = useState('all');
  const [userSort, setUserSort] = useState('contributions');
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [communitiesList, setCommunitiesList] = useState([]);
  const [loadingCommunities, setLoadingCommunities] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [postsPage, setPostsPage] = useState(1);
  const [postsPagination, setPostsPagination] = useState({ total: 0, page: 1, limit: 15, pages: 1 });
  const [postSearch, setPostSearch] = useState('');

  const [flags, setFlags] = useState([]);
  const [flagFilter, setFlagFilter] = useState('all');
  const [loadingModeration, setLoadingModeration] = useState(true);

  const [auditLogs, setAuditLogs] = useState([]);
  const [auditPage, setAuditPage] = useState(1);
  const [auditPagination, setAuditPagination] = useState({ total: 0, page: 1, limit: 20, pages: 1 });
  const [loadingAudit, setLoadingAudit] = useState(false);

  const [actionBusyId, setActionBusyId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { mode: 'post' | 'flag', id, title }
  const [inspectTarget, setInspectTarget] = useState(null); // { questionId, highlightAnswerId }
  const [inspectRefreshKey, setInspectRefreshKey] = useState(0);
  const [suspendTarget, setSuspendTarget] = useState(null); // { user }
  const [suspendReason, setSuspendReason] = useState('');

  const loadAnalytics = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingOverview(true);
    try {
      const res = await api.get('/admin/analytics', { params: { days } });
      setAnalytics(res.data || null);
    } catch (err) {
      console.error('Failed to load admin analytics:', err);
      toast.error(err.response?.data?.error || 'Failed to load analytics');
    } finally {
      setLoadingOverview(false);
    }
  }, [isAdmin, days]);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingUsers(true);
    try {
      const res = await api.get('/admin/users', {
        params: {
          page: usersPage,
          limit: 15,
          search: userSearch.trim() || undefined,
          role: userRole,
          status: userStatus,
          sort: userSort,
        },
      });
      setUsersList(res.data?.users || []);
      setUsersPagination(res.data?.pagination || { total: 0, page: usersPage, limit: 15, pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load users list');
    } finally {
      setLoadingUsers(false);
    }
  }, [isAdmin, usersPage, userSearch, userRole, userStatus, userSort]);

  const loadCommunities = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingCommunities(true);
    try {
      const res = await api.get('/admin/communities');
      setCommunitiesList(res.data?.communities || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load communities');
    } finally {
      setLoadingCommunities(false);
    }
  }, [isAdmin]);

  const loadModerationData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingModeration(true);
    try {
      const [postsRes, flagsRes] = await Promise.all([
        api.get('/admin/questions', {
          params: {
            search: postSearch.trim() || undefined,
            page: postsPage,
            limit: 15,
          },
        }),
        api.get('/admin/flags', { params: { status: flagFilter } }),
      ]);
      setQuestions(postsRes.data?.questions || []);
      setPostsPagination(postsRes.data?.pagination || { total: 0, page: postsPage, limit: 15, pages: 1 });
      setFlags(flagsRes.data?.flags || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load moderation queue');
    } finally {
      setLoadingModeration(false);
    }
  }, [isAdmin, flagFilter, postSearch, postsPage]);

  const loadAuditLogs = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAudit(true);
    try {
      const res = await api.get('/admin/audit-logs', { params: { page: auditPage, limit: 20 } });
      setAuditLogs(res.data?.logs || []);
      setAuditPagination(res.data?.pagination || { total: 0, page: auditPage, limit: 20, pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load audit logs');
    } finally {
      setLoadingAudit(false);
    }
  }, [isAdmin, auditPage]);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      setAnalytics(null);
      setUsersList([]);
      setCommunitiesList([]);
      setQuestions([]);
      setFlags([]);
      setAuditLogs([]);
      setInspectTarget(null);
      setDeleteConfirm(null);
      setSuspendTarget(null);
      setLoadingOverview(false);
      setLoadingModeration(false);
    }
  }, [authLoading, isAdmin, user?._id]);

  useEffect(() => {
    if (!authLoading && isAdmin) loadAnalytics();
  }, [authLoading, isAdmin, user?._id, loadAnalytics]);

  useEffect(() => {
    if (!authLoading && isAdmin) loadModerationData();
  }, [authLoading, isAdmin, user?._id, loadModerationData]);

  useEffect(() => {
    if (!authLoading && isAdmin) loadUsers();
  }, [authLoading, isAdmin, user?._id, loadUsers]);

  useEffect(() => {
    if (!authLoading && isAdmin) loadCommunities();
  }, [authLoading, isAdmin, user?._id, loadCommunities]);

  useEffect(() => {
    if (!authLoading && isAdmin) loadAuditLogs();
  }, [authLoading, isAdmin, user?._id, loadAuditLogs]);

  const handleRefreshAll = async () => {
    await Promise.all([loadAnalytics(), loadModerationData(), loadUsers(), loadCommunities(), loadAuditLogs()]);
  };

  const handleDismissReport = async (flagId) => {
    if (actionBusyId) return;
    setActionBusyId(flagId);
    try {
      await api.patch(`/admin/flags/${flagId}`, { action: 'dismiss' });
      toast.success('Report dismissed');
      await Promise.all([loadModerationData(), loadAnalytics(), loadAuditLogs()]);
      if (inspectTarget) {
        setInspectRefreshKey((k) => k + 1);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to dismiss report');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    const { mode, id } = deleteConfirm;
    try {
      if (mode === 'post') {
        await api.delete(`/admin/questions/${id}`);
        toast.success('Post removed from feed');
      } else if (mode === 'flag') {
        await api.patch(`/admin/flags/${id}`, { action: 'remove_target' });
        toast.success('Reported content removed and report resolved');
      }
      setDeleteConfirm(null);
      setInspectTarget(null);
      if (mode === 'post' && questions.length === 1 && postsPage > 1) {
        setPostsPage((prev) => Math.max(1, prev - 1));
        await Promise.all([loadAnalytics(), loadUsers(), loadCommunities(), loadAuditLogs()]);
      } else {
        await handleRefreshAll();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to complete moderation removal');
    }
  };

  const handleToggleModeratorRole = async (targetUser) => {
    if (actionBusyId) return;
    const nextRole = targetUser.role === 'moderator' ? 'user' : 'moderator';
    setActionBusyId(targetUser._id);
    try {
      await api.patch(`/admin/users/${targetUser._id}/role`, { role: nextRole });
      toast.success(`${targetUser.name} is now ${nextRole}`);
      await Promise.all([loadUsers(), loadAuditLogs()]);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update role');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleToggleSuspension = async (targetUser, shouldSuspend, reason = '') => {
    if (actionBusyId) return;
    setActionBusyId(targetUser._id);
    try {
      await api.patch(`/admin/users/${targetUser._id}/status`, {
        isSuspended: shouldSuspend,
        reason,
      });
      toast.success(shouldSuspend ? `${targetUser.name} suspended` : `${targetUser.name} restored`);
      setSuspendTarget(null);
      setSuspendReason('');
      await Promise.all([loadUsers(), loadAuditLogs()]);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update account status');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleExportCsv = () => {
    if (!analytics?.daily?.length) return;
    const header = 'date,posts,answers,comments,signups';
    const rows = analytics.daily.map((r) => `${r.date},${r.posts},${r.answers},${r.comments},${r.signups}`);
    downloadBlob(`askdev-analytics-${days}d.csv`, [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
    toast.success(`Exported ${days}d analytics CSV`);
  };

  const handleExportJson = () => {
    if (!analytics) return;
    downloadBlob(`askdev-analytics-${days}d.json`, JSON.stringify(analytics, null, 2), 'application/json');
    toast.success(`Exported ${days}d analytics JSON`);
  };

  const handleAdminSignOut = () => {
    logout();
    toast.success('Signed out of Admin Console');
    navigate('/login', { replace: true });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-xs font-mono">
        Verifying administrator session...
      </div>
    );
  }

  if (!user) {
    return <AdminPortalSignIn />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-rose-200 shadow-2xl text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900">403 — Restricted Admin Console</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Account <span className="font-mono font-semibold text-slate-700">{user.email}</span> ({user.role}) does
            not have administrator clearance.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
            >
              Return to AskDev
            </button>
            <button
              type="button"
              onClick={handleAdminSignOut}
              className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAnyLoading = loadingOverview || loadingModeration || loadingUsers || loadingCommunities || loadingAudit;
  const totals = analytics?.totals || {};
  const period = analytics?.period || {};
  const reportsSummary = analytics?.reports || {};
  const topTagMax = Math.max(1, ...(analytics?.tags || []).map((t) => t.count));

  const signupDelta = formatPeriodDelta(period.signups?.current, period.signups?.previous);
  const postsDelta = formatPeriodDelta(period.posts?.current, period.posts?.previous);

  return (
    <AdminLayout
      user={user}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      pendingReportsCount={totals.pendingReports ?? 0}
      onSignOut={handleAdminSignOut}
    >
      <div className="space-y-6">
        {/* Command Control Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-emerald-700">
              <Shield className="w-3.5 h-3.5" />
              <span>Isolated Operations Environment</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              AskDev Command Center
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDays(opt.value)}
                  className={cn(
                    'px-3 py-1 rounded-lg text-xs font-mono font-semibold transition cursor-pointer',
                    days === opt.value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {analytics?.daily?.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleRefreshAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={cn('w-3.5 h-3.5', isAnyLoading && 'animate-spin text-emerald-400')} />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {(analytics?.demo?.users > 0 || analytics?.demo?.posts > 0) && (
          <div className="bg-amber-50/90 border border-amber-200/90 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Simulated showcase data active:</span> Metrics include{' '}
              <span className="font-mono font-semibold">{analytics.demo.users}</span> labeled demo users and{' '}
              <span className="font-mono font-semibold">{analytics.demo.posts}</span> simulated posts/reports alongside original records.
            </div>
          </div>
        )}

        {/* TAB 1: OVERVIEW & ANALYTICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Total Users</span>
                  <Users className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="font-display text-2xl font-extrabold text-slate-900">{totals.users ?? '—'}</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn('px-2 py-0.5 rounded-full border text-[10px] font-mono font-semibold', signupDelta.tone)}>
                    {signupDelta.label}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {period.signups?.current ?? 0} signups ({days}d)
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Total Posts</span>
                  <FileText className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="font-display text-2xl font-extrabold text-slate-900">{totals.posts ?? '—'}</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn('px-2 py-0.5 rounded-full border text-[10px] font-mono font-semibold', postsDelta.tone)}>
                    {postsDelta.label}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {period.answers?.current ?? 0} ans · {period.comments?.current ?? 0} cmt
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Communities & Reach</span>
                  <Layers className="w-4 h-4 text-amber-600" />
                </div>
                <div className="font-display text-2xl font-extrabold text-slate-900">{totals.communities ?? '—'}</div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {analytics?.activeContributors ?? 0} active contributors ({days}d)
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                  <span>Pending Reports</span>
                  <Flag className="w-4 h-4 text-rose-600" />
                </div>
                <div className="font-display text-2xl font-extrabold text-rose-600">
                  {totals.pendingReports ?? '—'}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {reportsSummary.resolved ?? 0} resolved · {reportsSummary.dismissed ?? 0} dismissed
                </div>
              </div>
            </div>

            {/* Activity Chart */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    <h2 className="font-display font-bold text-base text-slate-900">
                      Platform Activity Over Last {days} Days
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Daily posting, replies & comments, and new account registrations (IST).
                  </p>
                </div>

                <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start">
                  <button
                    type="button"
                    onClick={() => setChartMode('activity')}
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer',
                      chartMode === 'activity' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    )}
                  >
                    Posts & Replies
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('signups')}
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer',
                      chartMode === 'signups' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    )}
                  >
                    New Signups
                  </button>
                </div>
              </div>

              {analytics?.daily ? (
                <ActivityChart rows={analytics.daily} mode={chartMode} />
              ) : (
                <div className="py-10 text-center text-xs text-slate-400">Loading activity chart...</div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <h2 className="font-display font-bold text-base text-slate-900">Most Active Hours (IST)</h2>
                </div>
                {analytics?.hours ? (
                  <HourChart rows={analytics.hours} />
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400">Loading hourly activity...</div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
                <div className="flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-indigo-600" />
                  <h2 className="font-display font-bold text-base text-slate-900">
                    Post Types Distribution ({days}d)
                  </h2>
                </div>
                {analytics?.postTypes ? (
                  <PostMix rows={analytics.postTypes} />
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400">Loading post breakdown...</div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-emerald-600" />
                    <h2 className="font-display font-bold text-base text-slate-900">Trending Topics ({days}d)</h2>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">Excludes demo label</span>
                </div>

                {!analytics?.tags?.length ? (
                  <p className="text-xs text-slate-500">No tagged posts in this range.</p>
                ) : (
                  <div className="space-y-3">
                    {analytics.tags.map((tag) => (
                      <div key={tag.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-slate-800">#{tag.name}</span>
                          <span className="font-mono text-slate-500">{tag.count} posts</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${Math.max(8, Math.round((tag.count / topTagMax) * 100))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    <h2 className="font-display font-bold text-base text-slate-900">Top Contributors ({days}d)</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('users')}
                    className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Manage Users
                  </button>
                </div>

                {!analytics?.topContributors?.length ? (
                  <p className="text-xs text-slate-500">No contributor activity in this range.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {analytics.topContributors.map((member, idx) => (
                      <div key={member._id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                                {member.name}
                              </span>
                              {isDemoUserEmail(member.email) && (
                                <span className="px-1.5 py-0.2 rounded bg-amber-50 border border-amber-200 text-[10px] font-mono text-amber-700">
                                  Demo
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {member.questionsCount} posts · {member.answersCount} ans · {member.commentsCount} cmt
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs font-mono font-bold text-emerald-700">
                            {member.contributions} contrib
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">{member.reputation} rep</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-slate-900">Recent Posts (Inline Inspection)</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('posts')}
                  className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                >
                  Open Content Directory
                </button>
              </div>
              {!analytics?.recentPosts?.length ? (
                <p className="text-xs text-slate-500">No recent posts in this range.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {analytics.recentPosts.map((post) => (
                    <div key={post._id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-slate-900 truncate">{post.title}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {post.authorId?.name || 'User'} · {post.postType || 'question'} · {formatRelativeTime(post.createdAt)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectTarget({ questionId: post._id })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MODERATION QUEUE (REPORTS) */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 flex-wrap">
              {['all', 'pending', 'resolved', 'dismissed'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFlagFilter(status)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-semibold border capitalize transition cursor-pointer',
                    flagFilter === status
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  )}
                >
                  {status}
                </button>
              ))}
            </div>

            {flags.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <h3 className="text-sm font-bold text-slate-900">No reports in this view</h3>
                <p className="text-xs text-slate-500">
                  User-submitted moderation flags appear here for inspection.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {flags.map((flag) => {
                  const targetTitle =
                    flag.targetType === 'Question'
                      ? flag.target?.title
                      : flag.target?.body?.slice(0, 120);
                  const inspectQuestionId =
                    flag.targetType === 'Question'
                      ? flag.target?._id
                      : flag.target?.questionId?._id;

                  return (
                    <div
                      key={flag._id}
                      className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-2 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase font-mono',
                              STATUS_BADGE[flag.status] || STATUS_BADGE.pending
                            )}
                          >
                            {flag.status}
                          </span>
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase font-mono',
                              REASON_BADGE[flag.reason] || REASON_BADGE.other
                            )}
                          >
                            {flag.reason}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {flag.targetType} · {formatRelativeTime(flag.createdAt)}
                          </span>
                        </div>

                        <div className="space-y-1">
                          {flag.target ? (
                            <div className="text-sm font-bold text-slate-900 truncate max-w-xl">
                              {targetTitle || 'Reported Item'}
                            </div>
                          ) : (
                            <span className="text-xs italic text-slate-400">
                              Target content has already been removed
                            </span>
                          )}

                          {flag.details && (
                            <p className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                              &ldquo;{flag.details}&rdquo;
                            </p>
                          )}

                          <div className="text-[11px] text-slate-500">
                            Reported by <span className="font-semibold">{flag.reportedBy?.name || 'User'}</span>
                            {flag.target?.authorId?.name && (
                              <> · Author: <span className="font-semibold">{flag.target.authorId.name}</span></>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {inspectQuestionId && (
                          <button
                            type="button"
                            onClick={() =>
                              setInspectTarget({
                                questionId: inspectQuestionId,
                                highlightAnswerId: flag.targetType === 'Answer' ? flag.target?._id : null,
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                        )}

                        {flag.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={actionBusyId === flag._id}
                              onClick={() => handleDismissReport(flag._id)}
                              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Dismiss</span>
                            </button>

                            <button
                              type="button"
                              disabled={actionBusyId === flag._id}
                              onClick={() =>
                                setDeleteConfirm({
                                  mode: 'flag',
                                  id: flag._id,
                                  title: targetTitle || `Reported ${flag.targetType}`,
                                })
                              }
                              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove {flag.targetType}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CONTENT DIRECTORY (POSTS) */}
        {activeTab === 'posts' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative max-w-md w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={postSearch}
                  onChange={(e) => {
                    setPostSearch(e.target.value);
                    setPostsPage(1);
                  }}
                  placeholder="Search posts by title or keywords..."
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div className="text-xs font-mono text-slate-500">
                Showing {questions.length} of {postsPagination.total} post{postsPagination.total === 1 ? '' : 's'}
              </div>
            </div>

            {questions.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-xs text-slate-500">
                No posts found.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card divide-y divide-slate-100 overflow-hidden">
                {questions.map((q) => (
                  <div key={q._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-slate-900 truncate max-w-xl">
                          {q.title}
                        </span>
                        {q.pendingFlagCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                            {q.pendingFlagCount} pending flag{q.pendingFlagCount > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono flex items-center gap-2 flex-wrap">
                        <span>by {q.authorId?.name || 'Unknown'}</span>
                        <span>•</span>
                        <span>{q.postType || 'question'}</span>
                        {q.communityId?.slug && (
                          <>
                            <span>•</span>
                            <span>r/{q.communityId.name || q.communityId.slug}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>{formatRelativeTime(q.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setInspectTarget({ questionId: q._id })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm({ mode: 'post', id: q._id, title: q.title })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <PaginationBar
              page={postsPagination.page}
              pages={postsPagination.pages}
              loading={loadingModeration}
              onPrev={() => setPostsPage((prev) => Math.max(1, prev - 1))}
              onNext={() => setPostsPage((prev) => Math.min(postsPagination.pages, prev + 1))}
            />
          </div>
        )}

        {/* TAB 4: USERS & GOVERNANCE */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative max-w-xs w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => {
                      setUserSearch(e.target.value);
                      setUsersPage(1);
                    }}
                    placeholder="Search name or email..."
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <select
                  value={userRole}
                  onChange={(e) => {
                    setUserRole(e.target.value);
                    setUsersPage(1);
                  }}
                  aria-label="Filter users by role"
                  className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="all">All Roles</option>
                  <option value="user">Member (user)</option>
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>

                <select
                  value={userStatus}
                  onChange={(e) => {
                    setUserStatus(e.target.value);
                    setUsersPage(1);
                  }}
                  aria-label="Filter users by account status"
                  className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="suspended">Suspended Only</option>
                </select>

                <select
                  value={userSort}
                  onChange={(e) => {
                    setUserSort(e.target.value);
                    setUsersPage(1);
                  }}
                  aria-label="Sort users"
                  className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="contributions">Sort: Top Contributors</option>
                  <option value="reputation">Sort: Reputation</option>
                  <option value="newest">Sort: Newest Signups</option>
                </select>
              </div>

              <div className="text-xs font-mono text-slate-500">
                Showing {usersList.length} of {usersPagination.total} user{usersPagination.total === 1 ? '' : 's'}
              </div>
            </div>

            {usersList.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-xs text-slate-500">
                No matching users found.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 font-mono text-[11px] text-slate-500">
                        <th className="py-3 px-4 font-semibold">User</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">Rep</th>
                        <th className="py-3 px-4 font-semibold">Activity</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Governance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {usersList.map((u) => {
                        const isSelfUser = String(u._id) === String(user?._id);
                        const canManage = u.role !== 'admin' && !isSelfUser;
                        return (
                          <tr key={u._id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-slate-900">{u.name}</span>
                                {isDemoUserEmail(u.email) && (
                                  <span className="px-1.5 py-0.2 rounded bg-amber-50 border border-amber-200 text-[10px] font-mono text-amber-700">
                                    Demo
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-mono text-slate-500">{u.email}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={cn(
                                  'px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold uppercase',
                                  ROLE_BADGE[u.role] || ROLE_BADGE.user
                                )}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono font-semibold text-slate-800">{u.reputation ?? 1}</td>
                            <td className="py-3 px-4 font-mono text-slate-600">
                              <span className="font-bold text-slate-900">{u.contributions ?? 0}</span>{' '}
                              <span className="text-[11px] text-slate-400">
                                ({u.questionsCount ?? 0}p / {u.answersCount ?? 0}a / {u.commentsCount ?? 0}c)
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {u.isSuspended ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-mono font-bold uppercase">
                                  Suspended
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-bold uppercase">
                                  Active
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              {canManage ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={actionBusyId === u._id}
                                    onClick={() => handleToggleModeratorRole(u)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-semibold cursor-pointer"
                                  >
                                    <ShieldCheck className="w-3 h-3" />
                                    <span>{u.role === 'moderator' ? 'Revoke Mod' : 'Make Mod'}</span>
                                  </button>
                                  {u.isSuspended ? (
                                    <button
                                      type="button"
                                      disabled={actionBusyId === u._id}
                                      onClick={() => handleToggleSuspension(u, false)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-semibold cursor-pointer"
                                    >
                                      <UserCheck className="w-3 h-3" />
                                      <span>Restore</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={actionBusyId === u._id}
                                      onClick={() => {
                                        setSuspendTarget(u);
                                        setSuspendReason('');
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold cursor-pointer"
                                    >
                                      <Ban className="w-3 h-3" />
                                      <span>Suspend</span>
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[11px] font-mono text-slate-400">Protected</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <PaginationBar
              page={usersPagination.page}
              pages={usersPagination.pages}
              loading={loadingUsers}
              onPrev={() => setUsersPage((prev) => Math.max(1, prev - 1))}
              onNext={() => setUsersPage((prev) => Math.min(usersPagination.pages, prev + 1))}
            />
          </div>
        )}

        {/* TAB 5: COMMUNITIES */}
        {activeTab === 'communities' && (
          <div className="space-y-4">
            {communitiesList.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-xs text-slate-500">
                No communities found.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 font-mono text-[11px] text-slate-500">
                        <th className="py-3 px-4 font-semibold">Community</th>
                        <th className="py-3 px-4 font-semibold">Creator</th>
                        <th className="py-3 px-4 font-semibold">Members</th>
                        <th className="py-3 px-4 font-semibold">Posts</th>
                        <th className="py-3 px-4 font-semibold">Last Post</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {communitiesList.map((c) => (
                        <tr key={c._id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 max-w-md">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: c.baseColor || '#10b981' }}
                              />
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900">
                                  {c.name} <span className="font-mono text-[11px] text-slate-400">r/{c.slug}</span>
                                </div>
                                <p className="text-[11px] text-slate-500 truncate max-w-sm">{c.description}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-700">{c.creator?.name || 'System'}</td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-800">{c.membersCount ?? 0}</td>
                          <td className="py-3 px-4 font-mono font-semibold text-indigo-700">{c.postCount ?? 0}</td>
                          <td className="py-3 px-4 font-mono text-slate-500">
                            {c.lastPostAt ? formatRelativeTime(c.lastPostAt) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: AUDIT LOG */}
        {activeTab === 'audit' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <History className="w-4 h-4 text-slate-400" />
                <span>Immutable trail of administrative moderation & governance actions</span>
              </div>
              <span className="text-xs font-mono text-slate-500">
                {auditPagination.total} total event{auditPagination.total === 1 ? '' : 's'}
              </span>
            </div>

            {auditLogs.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2">
                <History className="w-8 h-8 text-slate-400 mx-auto" />
                <h3 className="text-sm font-bold text-slate-900">No audit events recorded yet</h3>
                <p className="text-xs text-slate-500">
                  Every report dismissal, post removal, role change, or suspension is logged here automatically.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card divide-y divide-slate-100 overflow-hidden">
                {auditLogs.map((log) => (
                  <div key={log._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold uppercase',
                            AUDIT_BADGE[log.action] || 'bg-slate-100 text-slate-700 border-slate-200'
                          )}
                        >
                          {log.action.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-semibold text-slate-900">{log.summary}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        by {log.adminId?.name || 'Admin'} ({log.adminId?.email || 'system'})
                      </div>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 shrink-0">
                      {formatRelativeTime(log.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <PaginationBar
              page={auditPagination.page}
              pages={auditPagination.pages}
              loading={loadingAudit}
              onPrev={() => setAuditPage((prev) => Math.max(1, prev - 1))}
              onNext={() => setAuditPage((prev) => Math.min(auditPagination.pages, prev + 1))}
            />
          </div>
        )}

        {/* Inspection Slide-Over Drawer */}
        <AdminInspectDrawer
          questionId={inspectTarget?.questionId}
          highlightAnswerId={inspectTarget?.highlightAnswerId}
          refreshKey={inspectRefreshKey}
          onClose={() => setInspectTarget(null)}
          onDismissFlag={handleDismissReport}
          onRequestRemovePost={({ id, title }) => setDeleteConfirm({ mode: 'post', id, title })}
        />

        {/* Suspend User Modal */}
        {suspendTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs" onClick={() => setSuspendTarget(null)} />
            <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-slate-900">
                  Suspend {suspendTarget.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Suspended users are blocked from signing in and creating posts or votes until restored.
                </p>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="suspend-reason" className="block text-xs font-semibold text-slate-700">
                  Reason (optional)
                </label>
                <input
                  id="suspend-reason"
                  type="text"
                  maxLength={300}
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  placeholder="Repeated spam or policy violation"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-rose-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSuspendTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionBusyId === suspendTarget._id}
                  onClick={() => handleToggleSuspension(suspendTarget, true, suspendReason)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Suspend
                </button>
              </div>
            </div>
          </div>
        )}

        <ConfirmDeleteModal
          isOpen={Boolean(deleteConfirm)}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={handleConfirmDelete}
          title="Remove Content"
          description={`Are you sure you want to permanently remove "${deleteConfirm?.title || 'this item'}"? This removes it from the feed, resolves related reports, and writes an audit log entry.`}
          confirmLabel="Remove Permanently"
        />
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
