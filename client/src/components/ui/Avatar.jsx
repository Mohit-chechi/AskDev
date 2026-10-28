import React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '@/lib/utils';

export function Avatar({ src, name = 'User', size = 'md', ring = false, className }) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
    xl: 'w-16 h-16 text-lg',
  }[size] || 'w-8 h-8 text-xs';

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <AvatarPrimitive.Root
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-full select-none bg-slate-100',
        sizeClasses,
        ring && 'ring-2 ring-indigo-500/30 ring-offset-2',
        className
      )}
    >
      <AvatarPrimitive.Image
        src={src}
        alt={name}
        className="aspect-square h-full w-full object-cover"
      />
      <AvatarPrimitive.Fallback
        delayMs={600}
        className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 font-mono font-bold text-white shadow-2xs"
      >
        {initials || 'U'}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
