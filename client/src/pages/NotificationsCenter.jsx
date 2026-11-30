import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  MessageCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  Filter,
} from 'lucide-react';
import api from '@/api/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { Button } from '@/components/ui/Button';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { toast } from '@/components/ui/Toaster';
import { formatRelativeTime, cn } from '@/lib/utils';

export function NotificationsCenter() {
  const navigate = useNavigate();
  const { openAuthModal } = useAuthModalStore();
  const {
    user,
    isLoading: authLoading,
    notifications,
    unreadCount,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  useEffect(() => {
    async function load() {
      setLoading(true);
      await fetchNotifications();
      setLoading(false);
    }
    load();
  }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    toast.success('All notifications marked as read');
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      await markNotificationRead(notif._id);
    }
    const target = notif.refSlug || notif.refId;
    if (target) {
      navigate(`/questions/${target}`);
    } else {
      toast.info('Original post not found or may have been deleted');
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    return true;
  });

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'accept':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'vote':
        return <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />;
      case 'answer':
        return <MessageSquare className="w-4 h-4 text-indigo-600" />;
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-slate-500" />;
      default:
        return <Bell className="w-4 h-4 text-indigo-600" />;
    }
  };

  const getNotificationPill = (type) => {
    switch (type) {
      case 'accept':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'vote':
        return 'bg-amber-50 text-amber-700 border-amber-200/60';
      case 'answer':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200/60';
      case 'comment':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-indigo-50 text-indigo-700 border-indigo-200/60';
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-16">
      {/* Derived Header Notice Pill */}
      <div className="mb-6 flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-mono font-medium">
          <Bell className="w-3.5 h-3.5 text-indigo-600" />
          <span>Notifications Center</span>
          <span className="text-slate-400">·</span>
          <span className="text-indigo-600 font-semibold">Derived UI (Condition 4)</span>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            className="gap-1.5 text-xs text-indigo-600 border-indigo-200 hover:bg-indigo-50"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all read ({unreadCount})</span>
          </Button>
        )}
      </div>

      {/* Main Header Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-2xs mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-mono text-xs font-bold shadow-xs">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time feed for answers, vote reputation changes, and community replies.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/60 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={cn(
              'px-3 py-1.5 text-xs font-semibold rounded-lg transition-all',
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            )}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={cn(
              'px-3 py-1.5 text-xs font-semibold rounded-lg transition-all',
              filter === 'unread'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            )}
          >
            Unread ({unreadCount})
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-2.5">
        {!authLoading && !user ? (
          <div className="p-12 text-center bg-white border border-slate-200/80 rounded-2xl shadow-2xs space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-slate-800 text-base">
              Sign in to view notifications
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Notifications are private to your account. Sign in to view replies and activity.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => openAuthModal({ mode: 'login', reason: 'Sign in to view your notifications.' })}
                className="inline-flex items-center px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        ) : loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 bg-white border border-slate-200/80 rounded-xl space-y-2">
              <SkeletonLoader className="h-4 w-3/4 rounded" />
              <SkeletonLoader className="h-3 w-1/4 rounded" />
            </div>
          ))
        ) : filteredNotifications.length === 0 ? (
          <div className="p-12 text-center bg-white border border-slate-200/80 rounded-2xl shadow-2xs space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <CheckCheck className="w-6 h-6 text-emerald-500" />
            </div>
            <h3 className="font-display font-bold text-slate-800 text-base">
              {filter === 'unread' ? "You're all caught up!" : 'No notifications yet'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {filter === 'unread'
                ? 'No unread notifications at the moment. We will notify you when community members vote or reply.'
                : 'Activity related to your questions, answers, and reputation will appear here.'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            return (
              <div
                key={notif._id}
                onClick={() => handleNotificationClick(notif)}
                className={cn(
                  'group p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start gap-4 cursor-pointer select-none',
                  notif.isRead
                    ? 'bg-white border-slate-200/70 hover:border-slate-300 hover:bg-slate-50/50'
                    : 'bg-indigo-50/30 border-indigo-200/80 shadow-2xs hover:bg-indigo-50/50 hover:border-indigo-300'
                )}
              >
                {/* Type Icon Container */}
                <div
                  className={cn(
                    'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105',
                    getNotificationPill(notif.type)
                  )}
                >
                  {getNotificationIcon(notif.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        'text-xs uppercase font-mono font-bold tracking-wider',
                        notif.type === 'accept'
                          ? 'text-emerald-700'
                          : notif.type === 'vote'
                          ? 'text-amber-700'
                          : 'text-indigo-700'
                      )}
                    >
                      {notif.type}
                    </span>

                    <span className="text-[11px] font-mono text-slate-400">
                      {formatRelativeTime(notif.createdAt)}
                    </span>
                  </div>

                  <p
                    className={cn(
                      'text-xs sm:text-sm mt-1 leading-relaxed',
                      notif.isRead ? 'text-slate-700' : 'text-slate-900 font-semibold'
                    )}
                  >
                    {notif.message}
                  </p>
                </div>

                {/* Status Dot */}
                {!notif.isRead && (
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-indigo-100 shrink-0 mt-1" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
