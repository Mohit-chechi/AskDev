import React from 'react';
import { cn } from '@/lib/utils';

export function SkeletonLoader({ type = 'question-card', count = 1, className }) {
  const items = Array.from({ length: count });

  if (type === 'question-card') {
    return (
      <div className={cn('space-y-4', className)}>
        {items.map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200/70 rounded-2xl p-5 animate-pulse"
          >
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:min-w-[96px]">
                <div className="w-16 h-6 bg-slate-100 rounded-full" />
                <div className="w-12 h-4 bg-slate-100 rounded" />
              </div>
              <div className="flex-1 space-y-3 w-full">
                <div className="h-5 bg-slate-200/80 rounded-md w-3/4" />
                <div className="space-y-1.5">
                  <div className="h-3.5 bg-slate-100 rounded w-full" />
                  <div className="h-3.5 bg-slate-100 rounded w-4/5" />
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex gap-2">
                    <div className="w-14 h-5 bg-slate-100 rounded-md" />
                    <div className="w-16 h-5 bg-slate-100 rounded-md" />
                  </div>
                  <div className="w-24 h-5 bg-slate-100 rounded-md" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'detail') {
    return (
      <div className={cn('bg-white border border-slate-200/70 rounded-2xl p-6 animate-pulse space-y-6', className)}>
        <div className="space-y-3">
          <div className="h-7 bg-slate-200 rounded-md w-4/5" />
          <div className="flex gap-4">
            <div className="w-20 h-4 bg-slate-100 rounded" />
            <div className="w-24 h-4 bg-slate-100 rounded" />
            <div className="w-16 h-4 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="flex gap-6">
          <div className="w-10 h-24 bg-slate-100 rounded-xl" />
          <div className="flex-1 space-y-3">
            <div className="h-4 bg-slate-100 rounded w-full" />
            <div className="h-4 bg-slate-100 rounded w-11/12" />
            <div className="h-28 bg-slate-900/10 rounded-xl w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'tag-card') {
    return (
      <div className={cn('grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4', className)}>
        {items.map((_, i) => (
          <div key={i} className="bg-white border border-slate-200/70 rounded-xl p-4 animate-pulse space-y-3">
            <div className="w-20 h-6 bg-slate-200 rounded-md" />
            <div className="h-3 bg-slate-100 rounded w-full" />
            <div className="h-3 bg-slate-100 rounded w-2/3" />
            <div className="w-16 h-4 bg-slate-100 rounded mt-2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn('space-y-2 animate-pulse', className)}>
      {items.map((_, i) => (
        <div key={i} className="h-4 bg-slate-200 rounded-md w-full" />
      ))}
    </div>
  );
}
