import React, { useEffect, useState } from 'react';
import { Lightbulb, CheckCircle2, Tag, TrendingUp, Sparkles, ArrowRight, PanelRightClose } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '@/api/axios';
import { useLayoutStore } from '@/store/useLayoutStore';

const TAG_COLOR_STYLES = [
  'bg-blue-50 text-blue-700 border-blue-200/60',
  'bg-cyan-50 text-cyan-700 border-cyan-200/60',
  'bg-green-50 text-green-700 border-green-200/60',
  'bg-orange-50 text-orange-700 border-orange-200/60',
  'bg-teal-50 text-teal-700 border-teal-200/60',
  'bg-purple-50 text-purple-700 border-purple-200/60',
];

export function RightSidebar({ onTagClick }) {
  const navigate = useNavigate();
  const { toggleRightSidebar } = useLayoutStore();
  const [popularTags, setPopularTags] = useState([]);
  const [hotThreads, setHotThreads] = useState([]);

  useEffect(() => {
    let active = true;
    async function loadSidebarData() {
      try {
        const [tagsRes, trendingRes] = await Promise.all([
          api.get('/tags'),
          api.get('/questions', { params: { sort: 'votes', limit: 3, feed: 'all' } }),
        ]);
        if (!active) return;
        const fetchedTags = (tagsRes.data?.tags || []).slice(0, 6).map((t, idx) => ({
          name: t.tag,
          count: t.count,
          color: TAG_COLOR_STYLES[idx % TAG_COLOR_STYLES.length],
        }));
        setPopularTags(fetchedTags);
        setHotThreads(trendingRes.data?.questions || []);
      } catch (err) {
        console.error('Failed to load right sidebar data:', err);
      }
    }
    loadSidebarData();
    return () => {
      active = false;
    };
  }, []);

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
          <Link to="/tags-directory" className="font-mono text-[10px] text-primary hover:text-primary-hover font-semibold">
            View all
          </Link>
        </div>
        {popularTags.length === 0 ? (
          <p className="text-[11px] text-slate-400">No tags found yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            {popularTags.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => (onTagClick ? onTagClick(t.name) : navigate(`/?tag=${encodeURIComponent(t.name)}`))}
                className="flex items-center justify-between py-1 px-2 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors cursor-pointer text-xs text-left"
              >
                <span className={`px-1.5 py-0.2 rounded font-mono text-[10px] font-medium truncate ${t.color}`}>
                  #{t.name}
                </span>
                <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-1">{t.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 4. Compact Hot Discussions */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-2xs">
        <div className="flex items-center gap-1.5 mb-2.5">
          <TrendingUp className="w-3.5 h-3.5 text-rose-500" />
          <h3 className="font-display font-bold text-xs text-slate-900">Top Voted Posts</h3>
        </div>
        {hotThreads.length === 0 ? (
          <p className="text-[11px] text-slate-400">No trending threads yet.</p>
        ) : (
          <div className="space-y-2.5 text-xs">
            {hotThreads.map((thread) => (
              <Link
                key={thread._id}
                to={`/questions/${thread.slug}`}
                className="group block cursor-pointer"
              >
                <p className="text-slate-800 group-hover:text-primary font-medium text-[11px] leading-snug transition-colors line-clamp-2">
                  {thread.title}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5 text-slate-400 font-mono text-[10px]">
                  <span className="text-primary font-medium">
                    {thread.tags?.[0] ? `#${thread.tags[0]}` : thread.postType || 'post'}
                  </span>
                  <span>•</span>
                  <span>{thread.voteScore ?? 0} votes</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* 5. Quick Directory Link */}
      <Link
        to="/tags-directory"
        className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 flex items-center justify-between text-[11px] transition-colors"
      >
        <div className="flex items-center gap-1.5 text-slate-600">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Browse all topic tags</span>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
      </Link>
    </aside>
  );
}
