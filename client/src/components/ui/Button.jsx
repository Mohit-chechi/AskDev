import React from 'react';
import { cva } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 select-none cursor-pointer',
  {
    variants: {
      variant: {
        glow: 'glow-primary-btn text-white rounded-xl font-semibold shadow-glow hover:shadow-glow-hover active:translate-y-[0.5px]',
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover active:translate-y-[0.5px] rounded-xl shadow-xs',
        secondary: 'bg-white border border-border text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl shadow-2xs',
        ghost: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl shadow-xs',
        outline: 'border border-border bg-transparent hover:bg-slate-50 text-slate-700 rounded-xl',
        solved: 'bg-emerald-500 text-white hover:bg-emerald-600 rounded-xl shadow-xs',
      },
      size: {
        sm: 'h-8 px-3 text-xs rounded-lg',
        md: 'h-10 px-4 py-2 text-sm rounded-xl',
        lg: 'h-11 px-6 text-base rounded-xl',
        icon: 'h-9 w-9 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export const Button = React.forwardRef(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        aria-busy={isLoading ? 'true' : undefined}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin text-current" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
