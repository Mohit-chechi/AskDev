import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Megaphone,
  MessageCircleMore,
  Bell,
  Sparkles,
  Menu,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { useLayoutStore } from '@/store/useLayoutStore';
import { formatMetric, cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { NotificationBell } from '@/components/layout/NotificationBell';

// Custom Robot Bot Logo Icon matching Image 2 & Image 1
export function BotIcon({ className = 'w-5 h-5 text-white' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="4" r="2" />
      <path d="M12 6v3" />
      <rect x="5" y="9" width="14" height="11" rx="3.5" />
      <circle cx="9" cy="14" r="1.5" fill="currentColor" />
      <circle cx="15" cy="14" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function Navbar({ onSearch, searchQuery = '' }) {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const { user } = useAuthStore();
  const { openAuthModal } = useAuthModalStore();
  const {
    leftSidebarOpen,
    toggleLeftSidebar,
  } = useLayoutStore();

  const [isScrolled, setIsScrolled] = React.useState(false);

  // Dynamic scroll listener for shrinking motion & glassmorphism
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard shortcut: "/" to search, Ctrl+B for left sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      const inInput =
        document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA';

      if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleLeftSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleLeftSidebar]);

  return (
    <header
      className={cn(
        'sticky top-0 z-30 transition-all duration-300 ease-out border-b',
        isScrolled
          ? 'bg-white/90 backdrop-blur-xl border-slate-200/90 shadow-[0_4px_24px_-4px_rgba(15,23,42,0.08)]'
          : 'bg-white/95 backdrop-blur-md border-slate-200/80 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)]'
      )}
    >
      {/* Sleek top brand accent line */}
      <div className="h-[2.5px] w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 opacity-90" />

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <div
          className={cn(
            'flex items-center justify-between gap-3 sm:gap-6 transition-all duration-300 ease-out',
            isScrolled ? 'py-2.5 sm:py-3' : 'py-3.5 sm:py-4.5'
          )}
        >
          {/* LEFT: New Brand Logo matching Image 2 */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Quick Mobile Hamburger */}
            <button
              type="button"
              onClick={toggleLeftSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              to="/"
              className="flex items-center gap-2.5 focus:outline-none group select-none shrink-0"
              title="AskDev Home"
            >
              {/* Teal/Emerald rounded square robot badge matching Image 2 */}
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-emerald-600 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <BotIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white stroke-[2.2]" />
              </div>

              {/* Brand Title: AskDev with colored Dot */}
              <div className="flex items-center">
                <span className="font-display text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Ask<span className="text-primary font-bold">Dev</span>
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full bg-emerald-500 ml-1.5 self-center ring-2 ring-white"
                  title="Online Platform"
                />
              </div>
            </Link>
          </div>

          {/* CENTER: Wide Pill Search Bar matching Image 1 */}
          <div className="flex-1 max-w-2xl px-2 sm:px-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
                } else {
                  navigate('/');
                }
              }}
              className="relative w-full"
            >
              <div className="relative flex items-center w-full h-11 sm:h-12 px-3.5 sm:px-4 rounded-full border border-slate-300/80 hover:border-slate-400 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 bg-slate-50/60 hover:bg-white focus-within:bg-white transition-all shadow-2xs">
                {/* Left Mini Bot Badge inside Search Pill */}
                <div className="flex items-center shrink-0 mr-2.5">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-100/90 text-emerald-700 flex items-center justify-center">
                    <BotIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-700 stroke-[2.4]" />
                  </div>
                </div>

                {/* Magnifying Glass Icon */}
                <Search className="w-4 h-4 text-slate-400 shrink-0 pointer-events-none mr-2.5" />

                {/* Input Text */}
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearch?.(e.target.value)}
                  placeholder="Search AskDev..."
                  className="w-full text-xs sm:text-sm bg-transparent outline-none placeholder:text-slate-400 text-slate-800 pr-10"
                />

                {/* Keyboard Shortcut Hint */}
                <kbd className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none px-2 py-0.5 text-[11px] font-mono font-medium text-slate-400 bg-white border border-slate-200/90 rounded-md shadow-2xs">
                  /
                </kbd>
              </div>
            </form>
          </div>

          {/* RIGHT: Action Icons matching Image 1 (Megaphone, Messages, + Create pill, Notification Bell, Avatar) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* 1. Megaphone Button */}
            <button
              type="button"
              onClick={() => navigate('/discussions')}
              className="p-2.5 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100/90 transition-colors cursor-pointer hidden sm:flex items-center justify-center"
              title="Announcements & Hot Takes"
            >
              <Megaphone className="w-5 h-5 stroke-[1.8]" />
            </button>

            {/* 2. Messages Bubble Button */}
            <button
              type="button"
              onClick={() => navigate('/discussions')}
              className="p-2.5 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100/90 transition-colors cursor-pointer hidden sm:flex items-center justify-center"
              title="Community Discussions"
            >
              <MessageCircleMore className="w-5 h-5 stroke-[1.8]" />
            </button>

            {/* 3. "+ Create" Pill Button matching Image 1 */}
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  openAuthModal({
                    mode: 'login',
                    reason: 'Sign in to publish a question or discussion.',
                    redirectTo: '/ask',
                  });
                } else {
                  navigate('/ask');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4.5 py-2 sm:py-2 rounded-full border border-emerald-500/90 text-emerald-700 bg-emerald-50/40 hover:bg-emerald-50 hover:border-emerald-600 text-xs sm:text-sm font-semibold transition-all shadow-2xs cursor-pointer"
              title="Create a new question or discussion"
            >
              <Plus className="w-4 h-4 stroke-[2.4]" />
              <span className="font-semibold">Create</span>
            </button>

            {/* 4. Notification Bell with Active Green Dot */}
            <NotificationBell />

            {/* 5. User Profile Link / Guest Sign In CTA */}
            {user ? (
              <Link
                to="/profile"
                className="flex items-center gap-1.5 ml-1 p-0.5 rounded-full ring-2 ring-slate-200/90 hover:ring-primary/50 transition-all select-none"
                title={`${user.name} Profile`}
              >
                <Avatar
                  src={user.avatarUrl}
                  name={user.name}
                  size="sm"
                  className="w-8 h-8 sm:w-9 sm:h-9"
                />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal({ mode: 'login' })}
                className="ml-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
