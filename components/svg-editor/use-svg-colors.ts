'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

// Normalise any CSS color value to a lowercase 6-digit hex string.
// Returns null for non-colors (none, url(...), etc.)
function toHex(value: string): string | null {
  const v = value.trim();
  if (!v || v === 'none' || v === 'transparent' || v === 'currentColor' || v === 'inherit') return null;
  if (v.startsWith('url(')) return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a === 0) return null;
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  } catch {
    return null;
  }
}

export interface ColorEntry {
  original: string; // exact literal in the SVG (e.g. "rgb(255,107,0)")
  hex: string;      // normalized hex for the color picker (e.g. "#ff6b00")
}

// Regex that matches color values in attributes AND <style> blocks
const COLOR_VALUE_RE =
  /(?:fill|stroke|stop-color|flood-color|lighting-color)\s*=\s*["']([^"']+)["']|(?:fill|stroke|stop-color|color)\s*:\s*([^;}\s]+)/g;

function extractColorEntries(svgString: string): ColorEntry[] {
  const seen = new Map<string, string>(); // original → hex

  for (const match of svgString.matchAll(COLOR_VALUE_RE)) {
    const raw = (match[1] ?? match[2] ?? '').trim();
    if (!raw || seen.has(raw)) continue;
    const hex = toHex(raw);
    if (hex) seen.set(raw, hex);
  }

  return Array.from(seen.entries())
    .map(([original, hex]) => ({ original, hex }))
    .sort((a, b) => a.hex.localeCompare(b.hex));
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Replace every occurrence of `original` in a color attribute/style context with `newValue`
function replaceColorInSvg(svg: string, original: string, newValue: string): string {
  const f = escapeRegex(original);
  const t = newValue.toLowerCase();

  // Attribute: fill="<original>"  or  fill='<original>'
  let result = svg.replace(
    new RegExp(`((?:fill|stroke|stop-color|flood-color|lighting-color)\\s*=\\s*["'])${f}(["'])`, 'gi'),
    `$1${t}$2`
  );
  // CSS property: fill: <original>;  or inside <style> blocks
  result = result.replace(
    new RegExp(`((?:fill|stroke|stop-color|color)\\s*:\\s*)${f}`, 'gi'),
    `$1${t}`
  );
  return result;
}

export interface UseSvgColorsReturn {
  entries: ColorEntry[];
  replacements: Record<string, string>;
  editedSvgString: string;
  replaceColor: (original: string, newHex: string) => void;
  resetColors: () => void;
}

export function useSvgColors(sourceSvgString: string): UseSvgColorsReturn {
  const [entries, setEntries] = useState<ColorEntry[]>([]);
  // Only the colors the user has actually changed: original → newHex
  const [replacements, setReplacements] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!sourceSvgString) return;
    setEntries(extractColorEntries(sourceSvgString));
    setReplacements({});
  }, [sourceSvgString]);

  const editedSvgString = useMemo(() => {
    if (!sourceSvgString) return '';
    let svg = sourceSvgString;
    for (const [original, newHex] of Object.entries(replacements)) {
      svg = replaceColorInSvg(svg, original, newHex);
    }
    return svg;
  }, [sourceSvgString, replacements]);

  const replaceColor = useCallback((original: string, newHex: string) => {
    setReplacements((prev) => ({ ...prev, [original]: newHex.toLowerCase() }));
  }, []);

  const resetColors = useCallback(() => {
    setReplacements({});
  }, []);

  return { entries, replacements, editedSvgString, replaceColor, resetColors };
}
