import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Tag as TagIcon, Hash, Layers, HelpCircle, ArrowRight, X } from 'lucide-react';
import api from '@/api/axios';
import { TagChip } from '@/components/ui/TagChip';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { formatMetric, cn } from '@/lib/utils';

// Curated technological descriptions for known ecosystem tags
const TAG_DESCRIPTIONS = {
  mongodb: 'A document-based distributed database designed for modern applications with flexible schema and horizontal scaling.',
  concurrency: 'Techniques for executing multiple computational processes simultaneously without race conditions or deadlocks.',
  atomic: 'Operations that run completely or not at all, preventing partial state corruption across concurrent workers.',
  react: 'A declarative, component-based JavaScript library for building interactive user interfaces with virtual DOM.',
  javascript: 'The foundational high-level, interpreted scripting language powering modern browsers and server runtimes.',
  typescript: 'A strongly typed superset of JavaScript that compiles to plain JavaScript, enabling compile-time correctness.',
  docker: 'A set of platform-as-a-service products that use OS-level virtualization to deliver software in standardized containers.',
  networking: 'Protocols and interconnect topologies for routing packets and bridging isolated network namespaces.',
  css: 'Cascading Style Sheets describing the presentation, responsive layout, and visual transitions of web documents.',
  grid: 'Two-dimensional CSS layout engine designed for handling both rows and columns with fractional fr units.',
  flexbox: 'One-dimensional CSS layout model for distributing space along a single axis (row or column).',
  production: 'Mission-critical live environments requiring high availability, monitoring, and failover redundancy.',
  performance: 'Optimization metrics covering render latency, CPU execution budgets, memory profiles, and network payloads.',
  node: 'A cross-platform, single-threaded, asynchronous JavaScript runtime built on Chrome’s V8 engine.',
  express: 'A minimalist, unopinionated web framework for Node.js powering REST APIs and HTTP routing.',
};

export function TagsDirectory() {
  const navigate = useNavigate();
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchTags() {
      setLoading(true);
      try {
        const res = await api.get('/tags');
        setTags(res.data?.tags || []);
      } catch (err) {
        console.error('Failed to load tags directory:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTags();
  }, []);

  const filteredTags = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((t) => {
      const name = (t.tag || t.name || '').toLowerCase();
      const desc = (TAG_DESCRIPTIONS[name] || '').toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [tags, search]);

  return (
    <div className="max-w-7xl mx-auto w-full pb-16">
      {/* Header & Search Bar */}
      <div className="flex flex-col gap-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/50 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Hash className="w-3.5 h-3.5 text-indigo-600" />
            Knowledge Taxonomies
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Tags Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            A tag is a keyword or label that categorizes your question with other, similar questions. Using the right tags makes it easier for others to find and answer your question.
          </p>
        </div>

        {/* Search Input Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative max-w-md w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && search) setSearch('');
              }}
              aria-label="Filter tags by name or concept"
              placeholder="Filter by tag name or concept..."
              className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-2xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear tag filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs font-mono text-slate-500 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>
              {filteredTags.length} {filteredTags.length === 1 ? 'tag' : 'tags'} available
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Tag Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-5 bg-white border border-slate-200/80 rounded-2xl space-y-3">
              <SkeletonLoader className="h-6 w-24 rounded-md" />
              <SkeletonLoader className="h-4 w-full rounded" />
              <SkeletonLoader className="h-4 w-3/4 rounded" />
              <div className="pt-2 flex justify-between">
                <SkeletonLoader className="h-4 w-20 rounded" />
                <SkeletonLoader className="h-4 w-12 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredTags.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200/80 rounded-2xl shadow-2xs space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
            <TagIcon className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-slate-800 text-base">No matching tags found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            We couldn't find any tags matching <span className="font-mono text-indigo-600 font-semibold">"{search}"</span>. Try searching for broader terms like "react", "mongodb", or "css".
          </p>
          <button
            type="button"
            onClick={() => setSearch('')}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium underline"
          >
            Clear tag filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTags.map((item) => {
            const tagName = item.tag || item.name;
            const count = item.count || 0;
            const description =
              TAG_DESCRIPTIONS[tagName] ||
              `Questions and discussions related to ${tagName} architectural patterns, debugging, and best practices.`;

            return (
              <div
                key={tagName}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/?tag=${encodeURIComponent(tagName)}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/?tag=${encodeURIComponent(tagName)}`);
                  }
                }}
                className="group relative bg-white hover:bg-slate-50/50 border border-slate-200/80 hover:border-indigo-300 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 shadow-2xs hover:shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/60 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      #{tagName}
                    </span>

                    <span className="text-[11px] font-mono text-slate-400 group-hover:text-slate-600">
                      {formatMetric(count)} {count === 1 ? 'question' : 'questions'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 group-hover:text-primary font-medium transition-colors">
                  <span>Explore questions</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
