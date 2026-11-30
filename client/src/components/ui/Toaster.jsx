import React from 'react';
import { Toaster as Sonner } from 'sonner';
import { useLayoutStore } from '@/store/useLayoutStore';

export function Toaster() {
  const { theme } = useLayoutStore();

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-white group-[.toaster]:text-slate-900 group-[.toaster]:border-border group-[.toaster]:shadow-lg group-[.toaster]:rounded-xl group-[.toaster]:font-sans text-sm dark:group-[.toaster]:bg-slate-900 dark:group-[.toaster]:text-slate-100',
          description: 'group-[.toast]:text-slate-500 dark:group-[.toast]:text-slate-400',
          actionButton:
            'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:rounded-lg',
          cancelButton:
            'group-[.toast]:bg-slate-100 group-[.toast]:text-slate-600 group-[.toast]:rounded-lg',
          error:
            'group-[.toaster]:border-rose-200 group-[.toaster]:bg-rose-50/90 group-[.toaster]:text-rose-900 dark:group-[.toaster]:border-rose-500/40 dark:group-[.toaster]:bg-rose-950/90 dark:group-[.toaster]:text-rose-200',
          success:
            'group-[.toaster]:border-emerald-200 group-[.toaster]:bg-emerald-50/90 group-[.toaster]:text-emerald-900 dark:group-[.toaster]:border-emerald-500/40 dark:group-[.toaster]:bg-emerald-950/90 dark:group-[.toaster]:text-emerald-200',
        },
      }}
    />
  );
}

export { toast } from 'sonner';
