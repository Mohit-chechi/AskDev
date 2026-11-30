import React from 'react';
import { Check, Shuffle } from 'lucide-react';
import { PRESET_AVATARS, getRandomPresetAvatar } from '@/lib/avatars';
import { cn } from '@/lib/utils';

export function AvatarPicker({ value, onChange, compact = false }) {
  const activeAvatar = PRESET_AVATARS.find((a) => a.url === value);
  const previewSrc = value || PRESET_AVATARS[0].url;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <img
            src={previewSrc}
            alt={activeAvatar?.label || 'Selected avatar'}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/40 bg-slate-100 shrink-0"
          />
          <div>
            <div className="text-xs font-semibold text-slate-800">
              {activeAvatar?.label || 'Custom Avatar'}
            </div>
            <div className="text-[11px] text-slate-400">
              Choose an avatar icon for your profile
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange?.(getRandomPresetAvatar(value).url)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition cursor-pointer shrink-0"
        >
          <Shuffle className="w-3 h-3" />
          <span>Shuffle</span>
        </button>
      </div>

      <div
        className={cn(
          'grid grid-cols-6 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80',
          compact && 'gap-1.5 p-2'
        )}
      >
        {PRESET_AVATARS.map((avatar) => {
          const selected = value === avatar.url;
          return (
            <button
              key={avatar.id}
              type="button"
              onClick={() => onChange?.(avatar.url)}
              title={avatar.label}
              aria-label={`Select ${avatar.label} avatar`}
              aria-pressed={selected}
              className={cn(
                'relative aspect-square rounded-full p-0.5 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500',
                selected
                  ? 'ring-2 ring-emerald-600 ring-offset-2 bg-white scale-105'
                  : 'hover:scale-105 opacity-85 hover:opacity-100'
              )}
            >
              <img
                src={avatar.url}
                alt={avatar.label}
                className="w-full h-full rounded-full object-cover"
              />
              {selected && (
                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs ring-2 ring-white">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
