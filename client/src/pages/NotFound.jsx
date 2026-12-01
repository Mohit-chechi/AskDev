import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Compass,
  PlusCircle,
  TrendingUp,
  Tag as TagIcon,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFound() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
    }
  };

  const POPULAR_TAGS = ['react', 'typescript', 'mongodb', 'docker', 'css'];

  return (
    <div className="relative w-full min-h-[calc(100vh-12rem)] flex flex-col items-center justify-center py-12 px-4 text-center overflow-hidden">
      {/* Ambient Radial Background Glows */}
      <div className="absolute inset-0 pointer-events-none select-none flex items-center justify-center">
        <div className="w-[600px] h-[400px] rounded-full bg-gradient-to-tr from-indigo-100/60 via-purple-100/40 to-transparent blur-3xl absolute -top-10" />
        <div className="w-[400px] h-[300px] rounded-full bg-gradient-to-br from-emerald-100/40 via-sky-100/50 to-transparent blur-2xl absolute -bottom-10 right-10" />
      </div>

      <div className="relative z-10 w-full max-w-xl flex flex-col items-center">
        {/* Terminal / Astronaut Graphic Box */}
        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute -inset-4 bg-gradient-to-tr from-indigo-200/40 to-violet-200/40 rounded-3xl blur-xl" />
          <div className="relative p-6 sm:p-8 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-stripe flex flex-col items-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white mb-2">
              <Compass className="w-10 h-10 sm:w-12 sm:h-12 animate-spin-slow" />
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
              404
            </div>
          </div>
        </div>

        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-full mb-3.5 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
          <span className="font-mono text-[11px] font-bold tracking-widest text-slate-700 uppercase">
            Error 404: Resource Orphaned
          </span>
        </div>

        {/* Headline & Description */}
        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight font-extrabold mb-2.5">
          This question drifted into space
        </h1>

        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mb-6 leading-relaxed">
          The page or query you are looking for was moved, archived, or never existed in the repository index.
        </p>

        {/* Dual CTA Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md mb-8">
          <Button
            variant="glow"
            onClick={() => navigate('/')}
            className="w-full sm:w-auto gap-2 px-5 py-2.5 shadow-md shadow-indigo-600/25"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all questions</span>
          </Button>

          <Button
            variant="outline"
            onClick={() => navigate('/ask')}
            className="w-full sm:w-auto gap-2 px-5 py-2.5 text-slate-700 border-slate-200 hover:bg-slate-50"
          >
            <PlusCircle className="w-4 h-4 text-indigo-600" />
            <span>Ask a question</span>
          </Button>
        </div>

        {/* Inline Search Recovery Module */}
        <form
          onSubmit={handleSearch}
          className="w-full max-w-md bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs mb-6 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all flex items-center"
        >
          <Search className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search questions or error codes"
            placeholder="Search questions or error codes..."
            className="w-full px-3 py-1.5 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 border-none focus:outline-none"
          />
          <Button type="submit" size="sm" variant="secondary" disabled={!query.trim()} className="text-xs shrink-0 px-3">
            Search
          </Button>
        </form>

        {/* Trending Destinations */}
        <div className="w-full max-w-md bg-white/70 backdrop-blur-sm border border-slate-200/80 rounded-xl p-4 shadow-2xs text-left">
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
              <span>Popular Destinations</span>
            </span>
            <Link
              to="/tags"
              className="text-[11px] font-mono text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              Browse all tags →
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {POPULAR_TAGS.map((tag) => (
              <Link
                key={tag}
                to={`/?tag=${encodeURIComponent(tag)}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200/70 rounded-md text-xs font-mono transition-colors"
              >
                <span className="text-slate-400">#</span>
                <span>{tag}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
