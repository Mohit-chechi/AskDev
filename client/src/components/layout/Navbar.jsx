import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Terminal,
  Search,
  PlusCircle,
  Sparkles,
  PanelLeft,
  PanelLeftClose,
  PanelRight,
  PanelRightClose,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLayoutStore } from '@/store/useLayoutStore';
import { formatMetric, cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { NotificationBell } from '@/components/layout/NotificationBell';

export function Navbar({ onSearch, searchQuery = '' }) {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const { user } = useAuthStore();
  const {
    leftSidebarOpen,
    rightSidebarOpen,
    toggleLeftSidebar,
    toggleRightSidebar,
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

  // Keyboard shortcuts: "/" to search, Ctrl+B for left sidebar, Ctrl+] for right sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept when actively typing in input or textarea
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

      if ((e.ctrlKey || e.metaKey) && (e.key === ']' || e.key === '\\')) {
        e.preventDefault();
        toggleRightSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleLeftSidebar, toggleRightSidebar]);

  return (
    <header
      className={cn(
        'sticky top-0 z-30 transition-all duration-300 ease-out border-b',
        isScrolled
          ? 'bg-white/80 backdrop-blur-xl border-slate-200/90 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)]'
          : 'bg-white/95 backdrop-blur-md border-slate-200/80'
      )}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        <div
          className={cn(
            'flex items-center justify-between gap-4 transition-all duration-300 ease-out',
            isScrolled ? 'h-13' : 'h-16'
          )}
        >
          {/* Left Brand & Left Sidebar Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Left Sidebar Toggle Button (Linear / VS Code style) */}
            <button
              type="button"
              onClick={toggleLeftSidebar}
              className={cn(
                'p-2 rounded-xl transition-all cursor-pointer border flex items-center justify-center',
                leftSidebarOpen
                  ? 'bg-indigo-50/80 text-primary border-indigo-200/60 shadow-2xs hover:bg-indigo-100/70'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:text-slate-900 hover:bg-slate-100'
              )}
              title={leftSidebarOpen ? 'Close Left Sidebar (Ctrl+B)' : 'Open Left Sidebar (Ctrl+B)'}
              aria-label="Toggle Left Sidebar"
            >
              {leftSidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeft className="w-4 h-4" />
              )}
            </button>

            {/* Brand Logo & Name (DevQuery [hub]) */}
            <Link
              to="/"
              className="flex items-center gap-2.5 focus:outline-none group select-none shrink-0"
            >
              {/* Logo Mark: Gradient Box + Terminal + Emerald Dot */}
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:shadow-indigo-500/40 transition-shadow">
                  <Terminal className="w-5 h-5 text-white stroke-[2.2]" />
                </div>
                {/* Green Status Dot */}
                <span
                  data-testid="live-status-dot"
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white"
                  title="Platform Online"
                />
              </div>

              {/* Brand Title + Hub Badge */}
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-bold text-slate-900 tracking-tight">
                  Dev<span className="text-primary">Query</span>
                </span>
                <span
                  data-testid="brand-hub-badge"
                  className="px-1.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-700 font-mono text-[10px] font-bold uppercase tracking-wider"
                >
                  hub
                </span>
              </div>
            </Link>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl hidden md:block">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
                } else {
                  navigate('/');
                }
              }}
              className="relative"
            >
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearch?.(e.target.value)}
                placeholder="Search discussions, errors, tags... (Press '/' to focus)"
                className="w-full pl-10 pr-12 py-2 text-xs sm:text-sm bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl transition-all outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary placeholder:text-slate-400 text-slate-800"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white border border-slate-200 rounded shadow-2xs">
                /
              </kbd>
            </form>
          </div>

          {/* Right Navigation & User Actions */}
          <div className="flex items-center gap-3">
            {/* New Discussion CTA Button */}
            <Button
              variant="glow"
              size="sm"
              onClick={() => navigate('/ask')}
              className="gap-1.5 px-3.5 shadow-sm hover:shadow-indigo-500/25 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline font-semibold">New Discussion</span>
            </Button>

            {/* Notification Bell */}
            <NotificationBell />

            {/* Right Sidebar Toggle Button */}
            <button
              type="button"
              onClick={toggleRightSidebar}
              className={cn(
                'p-2 rounded-xl transition-all cursor-pointer border flex items-center justify-center',
                rightSidebarOpen
                  ? 'bg-indigo-50/80 text-primary border-indigo-200/60 shadow-2xs hover:bg-indigo-100/70'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:text-slate-900 hover:bg-slate-100'
              )}
              title={rightSidebarOpen ? 'Close Right Rail (Ctrl+] )' : 'Open Right Rail (Ctrl+] )'}
              aria-label="Toggle Right Sidebar"
            >
              {rightSidebarOpen ? (
                <PanelRightClose className="w-4 h-4" />
              ) : (
                <PanelRight className="w-4 h-4" />
              )}
            </button>

            <div className="h-5 w-[1px] bg-slate-200 hidden sm:block" />

            {/* Current User Identity / Reputation Pill */}
            <Link
              to="/profile"
              className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-xl hover:bg-slate-100 transition-colors group select-none border border-transparent hover:border-slate-200/60"
            >
              <Avatar
                src={user?.avatarUrl}
                name={user?.name || 'Developer'}
                size="sm"
                ring
              />

              <div className="hidden sm:flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-800 group-hover:text-primary transition-colors">
                    {user?.name || 'You (Demo)'}
                  </span>
                  <Badge variant="demo" className="py-0 px-1 text-[9px]">
                    Demo
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span className="font-mono text-[11px] font-bold text-amber-700">
                    {formatMetric(user?.reputation ?? 100)} rep
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative Gradient Accent Strip under navbar (Stitch design token) */}
      <div className="h-[2px] w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-90" />
    </header>
  );
}
