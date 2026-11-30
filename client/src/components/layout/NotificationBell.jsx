import React, { useState } from 'react';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { formatRelativeTime, cn } from '@/lib/utils';
import { toast } from '@/components/ui/Toaster';

export function NotificationBell({ className }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const { openAuthModal } = useAuthModalStore();
  const {
    user,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuthStore();

  return (
    <div className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => {
          if (!user) {
            openAuthModal({ mode: 'login', reason: 'Sign in to view your notifications.' });
            return;
          }
          setIsOpen(!isOpen);
        }}
        aria-label="Notifications"
        className="relative p-2.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Bell className="w-5 h-5 stroke-[1.8]" />
        {user && unreadCount > 0 ? (
          <span
            data-testid="unread-badge"
            className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-mono font-bold text-white shadow-xs animate-in zoom-in-75 duration-150"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : user ? (
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
        ) : null}
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown Card */}
          <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200/90 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold text-slate-900">Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 font-mono text-[10px] font-bold">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead()}
                  className="flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary-hover transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No notifications yet
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif._id}
                    onClick={() => {
                      if (!notif.isRead) markNotificationRead(notif._id);
                      const target = notif.refSlug || notif.refId;
                      if (target) {
                        setIsOpen(false);
                        navigate(`/questions/${target}`);
                      } else if (notif.refId) {
                        toast.info('Original post not found');
                      }
                    }}
                    className={cn(
                      'p-3.5 text-xs transition-colors hover:bg-slate-50 flex items-start gap-3 cursor-pointer',
                      !notif.isRead && 'bg-indigo-50/40 font-medium'
                    )}
                  >
                    <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-indigo-500 opacity-90" />
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-800 leading-snug break-words">
                        {notif.message}
                      </p>
                      <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                        {formatRelativeTime(notif.createdAt)}
                      </span>
                    </div>
                    {notif.link && (
                      <Link
                        to={notif.link}
                        onClick={() => setIsOpen(false)}
                        className="text-slate-400 hover:text-primary p-1 rounded"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
              <Link
                to="/notifications"
                onClick={() => setIsOpen(false)}
                className="text-xs font-medium text-slate-600 hover:text-primary transition-colors block"
              >
                View all notifications →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
