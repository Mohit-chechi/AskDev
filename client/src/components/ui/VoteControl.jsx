import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/Toaster';

export function VoteControl({
  voteScore = 0,
  myVote = 0,
  onVote,
  isAuthor = false,
  disabled = false,
  orientation = 'vertical',
  className,
}) {
  const handleVote = (direction) => {
    if (disabled) return;
    if (isAuthor) {
      toast.error('You cannot vote on your own post (403 Forbidden)');
      return;
    }
    // Clicking the same direction again toggles it off (0)
    const nextDirection = myVote === direction ? 0 : direction;
    onVote?.(nextDirection);
  };

  const isUpvoted = myVote === 1;
  const isDownvoted = myVote === -1;
  const isHorizontal = orientation === 'horizontal';

  return (
    <div
      className={cn(
        'select-none transition-all',
        isHorizontal
          ? 'flex items-center gap-2 bg-slate-50/90 px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-2xs'
          : 'flex flex-col items-center gap-1',
        className
      )}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => handleVote(1)}
        title={isAuthor ? 'You cannot vote on your own post' : 'Upvote'}
        aria-label="Upvote"
        className={cn(
          'p-1.5 rounded-lg transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          isUpvoted
            ? 'bg-indigo-100 text-indigo-700 shadow-xs'
            : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-100',
          disabled && 'opacity-50 cursor-not-allowed',
          isAuthor && 'cursor-not-allowed hover:bg-transparent hover:text-slate-400'
        )}
      >
        <ChevronUp className={cn('w-5 h-5 transition-transform active:scale-110', isUpvoted && 'stroke-[3]')} />
      </button>

      <span
        className={cn(
          'font-mono tabular-nums text-sm font-bold min-w-[2ch] text-center select-all',
          isUpvoted && 'text-indigo-600',
          isDownvoted && 'text-rose-600',
          !isUpvoted && !isDownvoted && 'text-slate-800'
        )}
      >
        {voteScore}
      </span>

      <button
        type="button"
        disabled={disabled}
        onClick={() => handleVote(-1)}
        title={isAuthor ? 'You cannot vote on your own post' : 'Downvote'}
        aria-label="Downvote"
        className={cn(
          'p-1.5 rounded-lg transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          isDownvoted
            ? 'bg-rose-100 text-rose-700 shadow-xs'
            : 'text-slate-500 hover:text-rose-600 hover:bg-slate-100',
          disabled && 'opacity-50 cursor-not-allowed',
          isAuthor && 'cursor-not-allowed hover:bg-transparent hover:text-slate-400'
        )}
      >
        <ChevronDown className={cn('w-5 h-5 transition-transform active:scale-110', isDownvoted && 'stroke-[3]')} />
      </button>
    </div>
  );
}
