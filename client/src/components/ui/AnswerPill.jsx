import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Answers Pill Component
 * Condition 2 Logic (from live data):
 * 1. accepted answer exists (acceptedAnswerId != null || isAccepted === true) -> emerald pill + check icon
 * 2. else answerCount > 0 -> soft indigo pill
 * 3. else answerCount === 0 -> dashed gray border pill
 */
export function AnswerPill({ acceptedAnswerId, answerCount = 0, isAccepted = false, className }) {
  const hasAccepted = Boolean(acceptedAnswerId) || Boolean(isAccepted);
  const count = Number(answerCount) || 0;

  if (hasAccepted) {
    return (
      <span
        data-testid="answer-pill-solved"
        className={cn(
          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-xs font-semibold select-none',
          'bg-emerald-500 text-white shadow-xs shadow-emerald-500/20',
          className
        )}
      >
        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        <span>{count} ans</span>
      </span>
    );
  }

  if (count > 0) {
    return (
      <span
        data-testid="answer-pill-answered"
        className={cn(
          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-xs font-semibold select-none',
          'bg-indigo-50 border border-indigo-200 text-indigo-700',
          className
        )}
      >
        <span>{count} {count === 1 ? 'answer' : 'answers'}</span>
      </span>
    );
  }

  return (
    <span
      data-testid="answer-pill-unanswered"
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-xs font-medium select-none',
        'bg-slate-100/90 border border-dashed border-slate-300 text-slate-500',
        className
      )}
    >
      <span>0 answers</span>
    </span>
  );
}
