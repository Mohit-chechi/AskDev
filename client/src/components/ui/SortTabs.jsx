import React from 'react';
import { Flame, Clock, HelpCircle, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest', icon: Clock },
  { id: 'active', label: 'Active', icon: Activity },
  { id: 'votes', label: 'Most Voted', icon: Flame },
  { id: 'unanswered', label: 'Unanswered', icon: HelpCircle },
];

export function SortTabs({ currentSort = 'newest', onSortChange, className }) {
  return (
    <div className={cn('flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl border border-slate-200/70', className)}>
      {SORT_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const isActive = currentSort === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSortChange?.(opt.id)}
            className={cn(
              'group relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 select-none cursor-pointer',
              isActive
                ? 'bg-white text-slate-900 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            )}
          >
            {isActive && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600" />
              </span>
            )}
            <Icon className={cn('w-3.5 h-3.5 transition-colors', isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600')} />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
