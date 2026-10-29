import React from 'react';
import { Lightbulb, CheckCircle2, Tag, TrendingUp, Sparkles, ArrowRight, PanelRightClose } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLayoutStore } from '@/store/useLayoutStore';

const POPULAR_TAGS = [
  { name: 'typescript', count: '124,190', color: 'bg-blue-50 text-blue-700 border-blue-200/60' },
  { name: 'react', count: '98,420', color: 'bg-cyan-50 text-cyan-700 border-cyan-200/60' },
  { name: 'mongodb', count: '54,320', color: 'bg-green-50 text-green-700 border-green-200/60' },
  { name: 'rust', count: '45,112', color: 'bg-orange-50 text-orange-700 border-orange-200/60' },
  { name: 'docker', count: '38,740', color: 'bg-teal-50 text-teal-700 border-teal-200/60' },
  { name: 'next.js', count: '24,510', color: 'bg-purple-50 text-purple-700 border-purple-200/60' },
  { name: 'css', count: '16,204', color: 'bg-pink-50 text-pink-700 border-pink-200/60' },
];

const HOT_THREADS = [
  {
    title: 'Is memory safety truly guaranteed if dynamic linking loads an unvetted C library?',
    tag: '#security',
    comments: 64,
  },
  {
    title: 'Why SQLite over WAL mode on NVMe drives can outperform standalone DBMS for read-heavy OLAP.',
    tag: '#databases',
    comments: 91,
  },
  {
    title: 'Migrating 500k lines from Webpack to Vite: Benchmark outcomes & gotchas.',
    tag: '#tooling',
    comments: 38,
  },
];

export function RightSidebar({ onTagClick }) {
  const { toggleRightSidebar } = useLayoutStore();

  return (
    <aside className="w-full space-y-4">
      {/* Quick Collapse Header */}
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
          Community Context
        </span>
        <button
          type="button"
          onClick={toggleRightSidebar}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Collapse Right Rail (Ctrl+] )"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      {/* 1. Community Guidelines / The Art of Discussing */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-28 h-28 bg-indigo-100/50 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
            <Lightbulb className="w-4 h-4" />
          </div>
          <h3 className="font-display font-bold text-base text-slate-900">The Art of Discussing</h3>
        </div>
        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          High-signal discussions surface fast, production-grade resolutions. Help the community by providing:
        </p>
        <ul className="space-y-2.5 text-xs text-slate-600 mb-4">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>A concise, reproducible code snippet</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>Specific compiler or runtime error traces</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>Expected vs actual behavior breakdown</span>
          </li>
        </ul>
        <Link
          to="/ask"
          className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-hover font-semibold transition-colors"
        >
          <span>Start a discussion now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 2. Popular Tags */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-primary" />
            <h3 className="font-display font-bold text-base text-slate-900">Popular Tags</h3>
          </div>
          <Link to="/tags" className="font-mono text-xs text-primary hover:text-primary-hover font-semibold">
            View all
          </Link>
        </div>
        <div className="flex flex-col gap-1.5">
          {POPULAR_TAGS.map((t) => (
            <div
              key={t.name}
              onClick={() => onTagClick?.(t.name)}
              className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className={`px-2 py-0.5 rounded font-mono text-xs border font-medium ${t.color}`}>
                #{t.name}
              </span>
              <span className="font-mono text-xs text-slate-400">{t.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Hot Network Threads */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-rose-500" />
          <h3 className="font-display font-bold text-base text-slate-900">Hot Network Threads</h3>
        </div>
        <div className="flex flex-col gap-3 text-xs">
          {HOT_THREADS.map((thread, i) => (
            <div key={i} className="group block cursor-pointer">
              <p className="text-slate-800 group-hover:text-primary font-medium leading-snug transition-colors line-clamp-2">
                {thread.title}
              </p>
              <div className="flex items-center gap-2 mt-1 text-slate-400 font-mono text-[11px]">
                <span className="text-primary font-medium">{thread.tag}</span>
                <span>•</span>
                <span>{thread.comments} comments</span>
              </div>
              {i < HOT_THREADS.length - 1 && <div className="h-px bg-slate-100 mt-2.5" />}
            </div>
          ))}
        </div>
      </div>

      {/* 4. Community Pulse Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-base text-slate-900">Community Pulse</h3>
          <span className="font-mono text-xs text-emerald-600 font-semibold flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
          </span>
        </div>
        <div className="space-y-3 text-xs">
          <div className="flex justify-between items-center text-slate-500">
            <span>Avg. First Answer Time</span>
            <span className="font-mono text-xs text-slate-900 font-bold">18 mins</span>
          </div>

          {/* Sparkline SVG */}
          <div className="py-1">
            <svg className="w-full h-12 text-indigo-600 overflow-visible" fill="none" viewBox="0 0 280 48">
              <defs>
                <linearGradient id="pulse-grad-side" x1="0%" x2="0%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M0 38 L25 32 L50 35 L75 22 L100 28 L125 15 L150 24 L175 12 L200 18 L225 8 L250 14 L280 4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              />
              <path
                d="M0 38 L25 32 L50 35 L75 22 L100 28 L125 15 L150 24 L175 12 L200 18 L225 8 L250 14 L280 4 L280 48 L0 48 Z"
                fill="url(#pulse-grad-side)"
              />
              <circle className="fill-indigo-600" cx="280" cy="4" r="3.5" />
            </svg>
          </div>

          <div className="flex justify-between items-center text-slate-500 pt-1">
            <span>Resolution Rate</span>
            <span className="font-mono text-xs text-emerald-600 font-bold">88.4%</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
