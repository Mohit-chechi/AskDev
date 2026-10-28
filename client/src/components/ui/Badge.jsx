import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors select-none',
  {
    variants: {
      variant: {
        default: 'bg-slate-100 text-slate-700 border border-slate-200/70',
        solved: 'bg-emerald-500 text-white font-mono text-xs font-semibold shadow-xs shadow-emerald-500/20',
        trending: 'bg-amber-50 text-amber-700 border border-amber-200/60 font-mono text-[10px] font-semibold',
        answered: 'bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-xs font-semibold',
        unanswered: 'bg-slate-100/90 border border-dashed border-slate-300 text-slate-500 font-mono text-xs font-medium',
        reputation: 'bg-amber-50 text-amber-800 border border-amber-200 font-mono text-[10px] font-semibold',
        demo: 'bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-mono text-[10px] font-bold uppercase rounded-md tracking-wider',
        hub: 'bg-indigo-50 text-indigo-700 border border-indigo-200/60 font-mono text-[10px] font-bold uppercase rounded-md',
        flair: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-mono text-[10px] font-semibold rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Badge({ className, variant, children, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </span>
  );
}
