import React from 'react';
import { Lightbulb, CheckCircle2, Tag, TrendingUp, Sparkles, ArrowRight, PanelRightClose } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLayoutStore } from '@/store/useLayoutStore';

const POPULAR_TAGS = [
  { name: 'typescript', count: '124k', color: 'bg-blue-50 text-blue-700 border-blue-200/60' },
  { name: 'react', count: '98k', color: 'bg-cyan-50 text-cyan-700 border-cyan-200/60' },
  { name: 'mongodb', count: '54k', color: 'bg-green-50 text-green-700 border-green-200/60' },
  { name: 'rust', count: '45k', color: 'bg-orange-50 text-orange-700 border-orange-200/60' },
  { name: 'docker', count: '38k', color: 'bg-teal-50 text-teal-700 border-teal-200/60' },
  { name: 'next.js', count: '24k', color: 'bg-purple-50 text-purple-700 border-purple-200/60' },
];

const HOT_THREADS = [
  {
    title: 'Is memory safety truly guaranteed if dynamic linking loads an unvetted C library?',
    tag: '#security',
    comments: 64,
  },
  {
    title: 'Why SQLite over WAL mode on NVMe drives can outperform standalone DBMS.',
    tag: '#databases',
    comments: 91,
  },
];

export function RightSidebar({ onTagClick }) {
  const { toggleRightSidebar } = useLayoutStore();

  return (
    <aside className="w-full space-y-3.5 select-none text-slate-800">
      {/* 1. Header with Collapse Action */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
            Community Context
          </span>
        </div>
        <button
          type="button"
          onClick={toggleRightSidebar}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Collapse Right Rail (Ctrl+] )"
        >
          <PanelRightClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2. Compact Community Guidelines Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-2xs relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-20 h-20 bg-indigo-100/40 rounded-full blur-lg pointer-events-none" />
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/80">
              <Lightbulb className="w-3.5 h-3.5" />
            </div>
            <h3 className="font-display font-bold text-xs text-slate-900">The Art of Discussing</h3>
          </div>
          <Link
            to="/ask"
            className="text-[11px] font-medium text-primary hover:text-primary-hover transition-colors inline-flex items-center gap-0.5"
          >
            <span>Start</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <ul className="space-y-1.5 text-[11px] text-slate-600">
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">Concise reproducible code snippet</span>
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">Compiler or runtime error trace</span>
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">Expected vs actual behavior</span>
          </li>
        </ul>
      </div>

      {/* 3. Compact Popular Tags Cloud */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-2xs">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-primary" />
            <h3 className="font-display font-bold text-xs text-slate-900">Popular Tags</h3>
          </div>
          <Link to="/tags" className="font-mono text-[10px] text-primary hover:text-primary-hover font-semibold">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {POPULAR_TAGS.map((t) => (
            <div
              key={t.name}
              onClick={() => onTagClick?.(t.name)}
              className="flex items-center justify-between py-1 px-2 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors cursor-pointer text-xs"
            >
              <span className={`px-1.5 py-0.2 rounded font-mono text-[10px] font-medium ${t.color}`}>
                #{t.name}
              </span>
              <span className="font-mono text-[10px] text-slate-400">{t.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Compact Hot Discussions */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-2xs">
        <div className="flex items-center gap-1.5 mb-2.5">
          <TrendingUp className="w-3.5 h-3.5 text-rose-500" />
          <h3 className="font-display font-bold text-xs text-slate-900">Hot Discussions</h3>
        </div>
        <div className="space-y-2 text-xs">
          {HOT_THREADS.map((thread, i) => (
            <div key={i} className="group block cursor-pointer">
              <p className="text-slate-800 group-hover:text-primary font-medium text-[11px] leading-snug transition-colors line-clamp-1">
                {thread.title}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5 text-slate-400 font-mono text-[10px]">
                <span className="text-primary font-medium">{thread.tag}</span>
                <span>•</span>
                <span>{thread.comments} comments</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Minimal Community Pulse Banner */}
      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1.5 text-slate-600">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Avg. Solve: <b className="text-slate-800">18m</b></span>
        </div>
        <div className="text-emerald-700 font-mono font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
          88.4% resolved
        </div>
      </div>
    </aside>
  );
}
