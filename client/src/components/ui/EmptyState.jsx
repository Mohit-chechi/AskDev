import React from 'react';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function EmptyState({
  icon: Icon = HelpCircle,
  title = 'No questions found',
  description = 'Try adjusting your search query, clearing active filters, or be the first to ask!',
  actionLabel,
  onAction,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-dashed border-slate-200 rounded-2xl',
        className
      )}
    >
      <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-primary mb-4 shadow-2xs">
        <Icon className="w-6 h-6 stroke-[1.75]" />
      </div>

      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mb-1.5">
        {title}
      </h3>

      <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && (
        <Button variant="glow" onClick={onAction} size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
