import React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef(
  ({ className, type = 'text', icon: Icon, shortcut, error, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full group">
        {Icon && (
          <span className="absolute left-3.5 text-slate-400 group-focus-within:text-primary transition-colors pointer-events-none select-none">
            <Icon className="w-4 h-4" />
          </span>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded-xl border border-border bg-slate-100/80 hover:bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-2xs disabled:cursor-not-allowed disabled:opacity-50',
            Icon && 'pl-10',
            shortcut && 'pr-12',
            error && 'border-destructive focus:border-destructive focus:ring-destructive/20',
            className
          )}
          {...props}
        />
        {shortcut && (
          <kbd className="absolute right-3 px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px] font-medium text-slate-400 shadow-2xs select-none pointer-events-none">
            {shortcut}
          </kbd>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';
