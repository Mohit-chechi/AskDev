import React from 'react';
import { cn } from '@/lib/utils';

export const Card = React.forwardRef(
  ({ className, interactive, variant = 'default', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl border border-border bg-card p-5 sm:p-6 text-card-foreground',
          interactive && 'feed-card cursor-pointer',
          variant === 'accepted' && 'bg-emerald-50/20 border-2 border-emerald-500/80 shadow-xs relative',
          variant === 'flat' && 'border-slate-100 bg-slate-50/80 shadow-none',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';
