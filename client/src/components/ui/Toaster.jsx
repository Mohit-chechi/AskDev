import React from 'react';
import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-white group-[.toaster]:text-slate-900 group-[.toaster]:border-border group-[.toaster]:shadow-lg group-[.toaster]:rounded-xl group-[.toaster]:font-sans text-sm',
          description: 'group-[.toast]:text-slate-500',
          actionButton:
            'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:rounded-lg',
          cancelButton:
            'group-[.toast]:bg-slate-100 group-[.toast]:text-slate-600 group-[.toast]:rounded-lg',
          error:
            'group-[.toaster]:!border-rose-200 group-[.toaster]:!bg-rose-50/80 group-[.toaster]:!text-rose-900',
          success:
            'group-[.toaster]:!border-emerald-200 group-[.toaster]:!bg-emerald-50/80 group-[.toaster]:!text-emerald-900',
        },
      }}
    />
  );
}

export { toast } from 'sonner';
