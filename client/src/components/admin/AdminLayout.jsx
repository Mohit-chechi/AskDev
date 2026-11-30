import React, { useState } from 'react';
import {
  Shield,
  LayoutDashboard,
  Flag,
  FileText,
  Users,
  Layers,
  History,
  LogOut,
  Menu,
  X,
  Lock,
  Sun,
  Moon,
} from 'lucide-react';
import { useLayoutStore } from '@/store/useLayoutStore';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
  { id: 'reports', label: 'Moderation Queue', icon: Flag },
  { id: 'posts', label: 'Content Directory', icon: FileText },
  { id: 'users', label: 'Users & Governance', icon: Users },
  { id: 'communities', label: 'Communities', icon: Layers },
  { id: 'audit', label: 'Audit Log', icon: History },
];

export function AdminLayout({
  user,
  activeTab,
  onTabChange,
  pendingReportsCount = 0,
  onSignOut,
  children,
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { theme, toggleTheme } = useLayoutStore();

  const renderNavLinks = () => (
    <nav className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onTabChange(item.id);
              setMobileNavOpen(false);
            }}
            className={cn(
              'w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer text-left',
              isActive
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent'
            )}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-emerald-400' : 'text-slate-400')} />
              <span className="truncate">{item.label}</span>
            </span>

            {item.id === 'reports' && pendingReportsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-mono text-[10px] font-bold shrink-0">
                {pendingReportsCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex transition-colors duration-200">
      {/* Desktop Obsidian Admin Rail */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-slate-950 text-white flex-col justify-between border-r border-slate-800 sticky top-0 h-screen">
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800/90">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base tracking-tight text-white">
                AskDev <span className="text-emerald-400">Ops</span>
              </div>
              <div className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
                <Lock className="w-2.5 h-2.5 text-emerald-400" />
                <span>Restricted Admin Shell</span>
              </div>
            </div>
          </div>

          {renderNavLinks()}
        </div>

        <div className="p-4 border-t border-slate-800/90 bg-slate-900/60 space-y-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-xs font-semibold text-white truncate">{user?.name || 'Administrator'}</span>
            </div>
            <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{user?.email}</div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-200 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setMobileNavOpen(false)} />
          <div className="relative z-10 w-68 max-w-[85vw] bg-slate-950 text-white h-full p-5 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  <span className="font-display font-bold text-sm">AskDev Admin Ops</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavLinks()}
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Isolated Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-slate-900 text-emerald-400 font-mono text-[10px] font-bold uppercase tracking-wider shrink-0">
                Admin Only
              </span>
              <span className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Admin Console'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-xs text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold truncate max-w-[140px]">{user?.name}</span>
              <span className="font-mono text-[10px] text-indigo-700 font-bold uppercase">Admin</span>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
export default AdminLayout;
