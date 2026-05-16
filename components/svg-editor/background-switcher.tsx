'use client';

import { cn } from '@/lib/utils';
import type { Background } from './svg-canvas';

interface BackgroundSwitcherProps {
  value: Background;
  onChange: (v: Background) => void;
}

const OPTIONS: { value: Background; label: string; preview: string }[] = [
  { value: 'transparent', label: 'Trans.', preview: 'repeating-conic-gradient(#aaa 0% 25%, #fff 0% 50%) 0 / 10px 10px' },
  { value: 'white', label: 'White', preview: '#ffffff' },
  { value: 'dark', label: 'Dark', preview: '#09090b' },
];

export function BackgroundSwitcher({ value, onChange }: BackgroundSwitcherProps) {
  return (
    <div className="flex items-center gap-1.5 p-2 rounded-lg bg-zinc-800/60 backdrop-blur-sm">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          title={opt.label}
          className={cn(
            'flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-all',
            value === opt.value
              ? 'bg-white/15 text-white'
              : 'text-zinc-400 hover:text-zinc-200'
          )}
        >
          <span
            className="w-3 h-3 rounded-sm border border-white/20 shrink-0"
            style={{ background: opt.preview }}
          />
          {opt.label}
        </button>
      ))}
    </div>
  );
}
