import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HelpCircle,
  MessageSquare,
  Tag,
  Users,
  Bookmark,
  Activity,
  Sparkles,
  PanelLeftClose,
  Flame,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/useLayoutStore';

const NAV_ITEMS = [
  {
    group: 'Feeds',
    items: [
      { to: '/discussions', label: 'Discussions', icon: MessageSquare, badge: 'Live' },
      { to: '/', label: 'Questions', icon: HelpCircle, exact: true },
    ],
  },
  {
    group: 'Community',
    items: [
      { to: '/tags', label: 'Tags', icon: Tag },
      { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
    ],
  },
];

export function Sidebar({ className }) {
  const location = useLocation();
  const { toggleLeftSidebar } = useLayoutStore();

  return (
    <aside className={cn('w-60 xl:w-64 shrink-0 space-y-5 select-none', className)}>
      {/* Quick Collapse Header */}
      <div className="flex items-center justify-between px-3 pb-1">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
          Navigation
        </span>
        <button
          type="button"
          onClick={toggleLeftSidebar}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Collapse Sidebar (Ctrl+B)"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      <nav className="space-y-6">
        {NAV_ITEMS.map((section) => (
          <div key={section.group} className="space-y-1.5">
            <h4 className="px-3 text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
              {section.group}
            </h4>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isFeedActive =
                  item.to === '/' &&
                  (location.pathname === '/' || location.pathname === '/discussions');

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.exact}
                    className={({ isActive }) => {
                      const active = isActive || isFeedActive;
                      return cn(
                        'flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all group',
                        active
                          ? 'bg-indigo-50/90 text-primary font-semibold shadow-2xs border border-indigo-200/60'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                      );
                    }}
                  >
                    {({ isActive }) => {
                      const active = isActive || isFeedActive;
                      return (
                        <>
                          <div className="flex items-center gap-2.5">
                            <Icon
                              className={cn(
                                'w-4 h-4 transition-colors',
                                active ? 'text-primary' : 'text-slate-400 group-hover:text-slate-600'
                              )}
                            />
                            <span>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span
                              className={cn(
                                'px-1.5 py-0.2 rounded-md font-mono text-[10px] font-bold uppercase',
                                active
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-200/80 text-slate-600 group-hover:bg-slate-300/80'
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      );
                    }}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Stitch Widget 1: Live Feed Pulse */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50/70 via-purple-50/40 to-slate-50 border border-indigo-100 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Feed Pulse
          </span>
          <span className="text-[11px] font-mono text-indigo-600 font-bold">142 ops/s</span>
        </div>
        <p className="text-xs text-slate-500 leading-snug">
          480 devs discussing across 6 live rooms.
        </p>
        <div className="w-full bg-indigo-200/50 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 h-1.5 rounded-full transition-all duration-1000"
            style={{ width: '86%' }}
          />
        </div>
      </div>

      {/* Stitch Widget 2: Trending Hosts */}
      <div className="p-3.5 rounded-2xl bg-[#f8f9fc] border border-slate-200/80 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            Trending Hosts
          </span>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-pink-500 to-rose-400 text-white text-[9px] flex items-center justify-center font-bold">
                AP
              </span>
              <span className="text-slate-700 truncate font-medium text-[11px]">@alexp_dev</span>
            </div>
            <span className="font-mono text-[10px] text-emerald-600 font-semibold">🎙️ Hosting</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white text-[9px] flex items-center justify-center font-bold">
                SC
              </span>
              <span className="text-slate-700 truncate font-medium text-[11px]">@sarah_codes</span>
            </div>
            <span className="font-mono text-[10px] text-indigo-600 font-semibold">🔥 2.4k list</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
