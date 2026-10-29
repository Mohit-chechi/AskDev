import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Home,
  TrendingUp,
  Newspaper,
  BookOpen,
  Plus,
  ChevronDown,
  ChevronUp,
  Settings,
  Info,
  Megaphone,
  Code2,
  Zap,
  HelpCircle,
  FileText,
  Briefcase,
  Mic,
  MessageSquare,
  Tag,
  Bookmark,
  Terminal,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/useLayoutStore';
import { toast } from '@/components/ui/Toaster';

export function Sidebar({ className }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleLeftSidebar } = useLayoutStore();

  // Collapsible accordion state for sections matching Image 3
  const [openSections, setOpenSections] = useState({
    devHub: true,
    customFeeds: true,
    communities: true,
    resources: true,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Check if Home is active (default route /)
  const isHomeActive = location.pathname === '/';
  const isDiscussionsActive = location.pathname === '/discussions';

  return (
    <aside
      className={cn(
        'w-60 xl:w-64 shrink-0 pb-12 select-none text-slate-700 text-sm font-sans',
        className
      )}
    >
      {/* Top Hamburger Menu Button matching Image 3 */}
      <div className="px-3 pb-3 pt-1 flex items-center">
        <button
          type="button"
          onClick={toggleLeftSidebar}
          className="p-1.5 -ml-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Primary Navigation Stack matching Image 3 */}
      <div className="space-y-1 px-1">
        {/* 1. Home (Pill shaped active background) */}
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3.5 px-3.5 py-2 rounded-2xl font-medium transition-all cursor-pointer',
              isActive || isHomeActive
                ? 'bg-emerald-50/90 text-emerald-800 font-semibold shadow-2xs border border-emerald-200/50'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            )
          }
        >
          <Home
            className={cn(
              'w-4 h-4',
              isHomeActive ? 'text-emerald-600 fill-emerald-600' : 'text-slate-500'
            )}
          />
          <span>Home</span>
        </NavLink>

        {/* 2. Popular (Discussions Feed) */}
        <NavLink
          to="/discussions"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3.5 px-3.5 py-2 rounded-2xl font-medium transition-all cursor-pointer',
              isActive || isDiscussionsActive
                ? 'bg-indigo-50/90 text-primary font-semibold shadow-2xs border border-indigo-200/50'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            )
          }
        >
          <TrendingUp
            className={cn(
              'w-4 h-4',
              isDiscussionsActive ? 'text-primary' : 'text-slate-500'
            )}
          />
          <span>Popular</span>
        </NavLink>

        {/* 3. News */}
        <button
          type="button"
          onClick={() => {
            navigate('/discussions');
            toast.info('Viewing latest news & engineering drops');
          }}
          className="w-full text-left flex items-center gap-3.5 px-3.5 py-2 rounded-2xl font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all cursor-pointer"
        >
          <Newspaper className="w-4 h-4 text-slate-500" />
          <span>News</span>
        </button>

        {/* 4. Explore (Tags & Topics) */}
        <NavLink
          to="/tags"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3.5 px-3.5 py-2 rounded-2xl font-medium transition-all cursor-pointer',
              isActive
                ? 'bg-indigo-50/90 text-primary font-semibold shadow-2xs border border-indigo-200/50'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            )
          }
        >
          <BookOpen className="w-4 h-4 text-slate-500" />
          <span>Explore</span>
        </NavLink>

        {/* 5. Start a community */}
        <button
          type="button"
          onClick={() => {
            navigate('/ask');
            toast.success('Community creator wizard ready. Name your hub!');
          }}
          className="w-full text-left flex items-center gap-3.5 px-3.5 py-2 rounded-2xl font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-slate-500" />
          <span>Start a community</span>
        </button>
      </div>

      <div className="my-3 border-t border-slate-100" />

      {/* SECTION 1: DEV HUB & TOOLS ⌵ */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => toggleSection('devHub')}
          className="w-full flex items-center justify-between px-3.5 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <span>DEV HUB &amp; TOOLS</span>
          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 text-slate-400 transition-transform duration-200',
              !openSections.devHub && '-rotate-90'
            )}
          />
        </button>

        {openSections.devHub && (
          <div className="space-y-0.5 px-1 animate-in fade-in-50 duration-200">
            <NavLink
              to="/discussions"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium transition-all"
            >
              <MessageSquare className="w-4 h-4 text-slate-400" />
              <span>Discussions Stream</span>
              <span className="ml-auto text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-full bg-indigo-600 text-white">
                Live
              </span>
            </NavLink>

            <NavLink
              to="/tags"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium transition-all"
            >
              <Tag className="w-4 h-4 text-slate-400" />
              <span>Tags Index</span>
            </NavLink>

            <NavLink
              to="/bookmarks"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium transition-all"
            >
              <Bookmark className="w-4 h-4 text-slate-400" />
              <span>Bookmarks</span>
            </NavLink>
          </div>
        )}
      </div>

      <div className="my-3 border-t border-slate-100" />

      {/* SECTION 2: CUSTOM FEEDS ⌵ */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => toggleSection('customFeeds')}
          className="w-full flex items-center justify-between px-3.5 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <span>CUSTOM FEEDS</span>
          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 text-slate-400 transition-transform duration-200',
              !openSections.customFeeds && '-rotate-90'
            )}
          />
        </button>

        {openSections.customFeeds && (
          <div className="px-1 animate-in fade-in-50 duration-200">
            <button
              type="button"
              onClick={() => toast.success('Custom Feed Builder: Filter by tag, velocity & language.')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-slate-400" />
              <span>Create Custom Feed</span>
            </button>
          </div>
        )}
      </div>

      <div className="my-3 border-t border-slate-100" />

      {/* SECTION 3: COMMUNITIES ⌵ */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => toggleSection('communities')}
          className="w-full flex items-center justify-between px-3.5 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <span>COMMUNITIES</span>
          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 text-slate-400 transition-transform duration-200',
              !openSections.communities && '-rotate-90'
            )}
          />
        </button>

        {openSections.communities && (
          <div className="px-1 animate-in fade-in-50 duration-200">
            <button
              type="button"
              onClick={() => toast.info('Managing your subscribed communities & hubs.')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs sm:text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium transition-all cursor-pointer"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Manage Communities</span>
            </button>
          </div>
        )}
      </div>

      <div className="my-3 border-t border-slate-100" />

      {/* SECTION 4: RESOURCES ⌵ */}
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => toggleSection('resources')}
          className="w-full flex items-center justify-between px-3.5 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <span>RESOURCES</span>
          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 text-slate-400 transition-transform duration-200',
              !openSections.resources && '-rotate-90'
            )}
          />
        </button>

        {openSections.resources && (
          <div className="space-y-0.5 px-1 animate-in fade-in-50 duration-200 text-xs sm:text-sm font-medium text-slate-600">
            {/* 1. About AskDev */}
            <button
              type="button"
              onClick={() => toast.info('AskDev: The social engineering & developer Q&A ecosystem.')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Info className="w-4 h-4 text-slate-400" />
              <span>About AskDev</span>
            </button>

            {/* 2. Advertise */}
            <button
              type="button"
              onClick={() => toast.info('Sponsorships & dev tool spotlights: partner@askdev.com')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Megaphone className="w-4 h-4 text-slate-400" />
              <span>Advertise</span>
            </button>

            {/* 3. Developer Platform */}
            <button
              type="button"
              onClick={() => toast.info('API Docs & SDK access enabled for developers.')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-slate-400" />
              <span>Developer Platform</span>
            </button>

            {/* 4. AskDev Pro [BETA] */}
            <button
              type="button"
              onClick={() => toast.success('AskDev Pro Beta: AI debugging, private war rooms & flamegraph analyzer.')}
              className="w-full text-left flex items-center justify-between px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <Zap className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                <span className="text-slate-800 font-semibold group-hover:text-emerald-700">
                  AskDev Pro
                </span>
              </div>
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold tracking-tight">
                BETA
              </span>
            </button>

            {/* 5. Help */}
            <button
              type="button"
              onClick={() => toast.info('Knowledge base, FAQs & guidelines available.')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>Help</span>
            </button>

            {/* 6. Blog */}
            <button
              type="button"
              onClick={() => toast.info('AskDev Engineering Blog: Deep dives on database kernels.')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-slate-400" />
              <span>Blog</span>
            </button>

            {/* 7. Careers */}
            <button
              type="button"
              onClick={() => toast.info('We are hiring distributed systems engineers!')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span>Careers</span>
            </button>

            {/* 8. Press */}
            <button
              type="button"
              onClick={() => toast.info('Press kit and brand assets.')}
              className="w-full text-left flex items-center gap-3 px-3.5 py-2 rounded-xl hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Mic className="w-4 h-4 text-slate-400" />
              <span>Press</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
