import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// Color map based on Stitch pastel tag pills
const TAG_COLOR_MAP = {
  react: 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-200/60',
  'next.js': 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200/60',
  typescript: 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200/60',
  javascript: 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200/60',
  nodejs: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200/60',
  mongodb: 'bg-green-50 hover:bg-green-100 text-green-800 border-green-200/60',
  docker: 'bg-teal-50 hover:bg-teal-100 text-teal-800 border-teal-200/60',
  rust: 'bg-orange-50 hover:bg-orange-100 text-orange-800 border-orange-200/60',
  css: 'bg-pink-50 hover:bg-pink-100 text-pink-800 border-pink-200/60',
  concurrency: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200/60',
  frontend: 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200/60',
};

export function TagChip({
  tag,
  count,
  removable,
  onRemove,
  clickable = true,
  onClick,
  className
}) {
  const normalized = (tag || '').toLowerCase().trim();
  const colorClass = TAG_COLOR_MAP[normalized] || 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200/60';

  return (
    <span
      onClick={clickable ? onClick : undefined}
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-xs font-medium transition-colors select-none',
        colorClass,
        clickable && 'cursor-pointer hover:shadow-2xs active:scale-[0.98]',
        className
      )}
    >
      <span>#{tag}</span>
      {count !== undefined && (
        <span className="text-[10px] opacity-75 font-semibold">({count})</span>
      )}
      {removable && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.(tag);
          }}
          className="ml-0.5 hover:text-destructive transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}
