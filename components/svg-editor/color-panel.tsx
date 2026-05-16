'use client';

import { useRef } from 'react';
import type { ColorEntry } from './use-svg-colors';

interface ColorRowProps {
  entry: ColorEntry;
  currentHex: string;
  onColorChange: (original: string, newHex: string) => void;
}

function ColorRow({ entry, currentHex, onColorChange }: ColorRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-center gap-2.5 py-1.5 group">
      <button
        onClick={() => inputRef.current?.click()}
        className="w-7 h-7 rounded-md border border-zinc-200 shrink-0 shadow-sm transition-transform hover:scale-110 active:scale-95"
        style={{ backgroundColor: currentHex }}
        title="Click to change color"
      />
      {/* Uncontrolled — browser picker stays open while user drags */}
      <input
        ref={inputRef}
        type="color"
        defaultValue={entry.hex}
        onChange={(e) => onColorChange(entry.original, e.target.value)}
        className="sr-only"
        aria-label={`Change color ${entry.hex}`}
      />
      <span className="text-xs font-mono text-zinc-500 group-hover:text-zinc-700 transition-colors flex-1">
        {currentHex}
      </span>
      <button
        onClick={() => inputRef.current?.click()}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-zinc-700"
        title="Edit"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M8.5 1.5L10.5 3.5L4 10H2V8L8.5 1.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}

interface ColorPanelProps {
  entries: ColorEntry[];
  replacements: Record<string, string>;
  onColorChange: (original: string, newHex: string) => void;
  onReset: () => void;
}

export function ColorPanel({ entries, replacements, onColorChange, onReset }: ColorPanelProps) {
  if (entries.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4">
        <p className="text-xs text-zinc-400 text-center">No editable colors found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">Colors</p>
        <button
          onClick={onReset}
          className="text-[10px] text-zinc-400 hover:text-zinc-700 transition-colors font-medium"
        >
          Reset
        </button>
      </div>
      <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 -mx-1 px-1">
        {entries.map((entry) => (
          <ColorRow
            key={entry.original}
            entry={entry}
            currentHex={replacements[entry.original] ?? entry.hex}
            onColorChange={onColorChange}
          />
        ))}
      </div>
    </div>
  );
}
