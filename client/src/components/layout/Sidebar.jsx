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
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/useLayoutStore';

const NAV_ITEMS = [
  {
    group: 'Feeds',
    items: [
      { to: '/', label: 'Discussions', icon: MessageSquare, exact: true },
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

      {/* Hub Stats / Activity Box (Stitch sidebar widget) */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50 border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            <span>DevQuery Activity</span>
          </div>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
        </div>

        <div className="space-y-1.5 text-[11px] font-mono">
          <div className="flex items-center justify-between text-slate-500">
            <span>Response rate:</span>
            <span className="font-semibold text-emerald-600">94.2%</span>
          </div>
          <div className="flex items-center justify-between text-slate-500">
            <span>Median solve:</span>
            <span className="font-semibold text-slate-700">18 mins</span>
          </div>
          <div className="flex items-center justify-between text-slate-500">
            <span>Engine mode:</span>
            <span className="font-semibold text-indigo-600">v1.0 Live</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1 text-[10px] text-slate-400">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Real-time reputation synced</span>
        </div>
      </div>
    </aside>
  );
}
