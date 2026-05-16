'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { exportAction, type ExportActionResult } from '@/app/(app)/generate/export-action';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Platform } from '@/lib/export';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  generationId: string;
  variationId: string;
  appName: string;
  svgUrl: string;
  svgOverride?: string;
}

const PLATFORMS: { id: Platform; label: string; description: string }[] = [
  { id: 'ios', label: 'iOS', description: 'App Store + all device sizes' },
  { id: 'android', label: 'Android', description: 'Play Store + adaptive icons' },
  { id: 'web', label: 'Web', description: 'Favicons, PWA, Apple Touch, OG' },
  { id: 'windows', label: 'Windows', description: '.ico + PNG sizes' },
];

export function ExportModal({
  open,
  onClose,
  generationId,
  variationId,
  appName,
  svgUrl,
  svgOverride,
}: ExportModalProps) {
  const [selected, setSelected] = useState<Platform[]>(['ios', 'android', 'web', 'windows']);
  const [loading, setLoading] = useState(false);

  function toggle(p: Platform) {
    setSelected((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  }

  async function handleExport() {
    if (selected.length === 0) {
      toast.error('Select at least one platform.');
      return;
    }
    setLoading(true);
    const result: ExportActionResult = await exportAction(generationId, variationId, selected, svgOverride);
    setLoading(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    // Trigger browser download
    const a = document.createElement('a');
    a.href = result.downloadUrl;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    toast.success('Download started!');
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm p-0 overflow-hidden rounded-2xl border-zinc-200">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-base font-semibold text-zinc-900">
            Export — {appName}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 py-4 space-y-4">
          {/* SVG preview */}
          <div className="aspect-square w-24 mx-auto rounded-xl border border-zinc-200 bg-white p-3 flex items-center justify-center">
            <img src={svgUrl} alt={appName} className="w-full h-full object-contain" draggable={false} />
          </div>

          {/* Platform checkboxes */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-zinc-500 mb-2">Platforms</p>
            {PLATFORMS.map((p) => {
              const checked = selected.includes(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => toggle(p.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all',
                    checked
                      ? 'border-[#f26419] bg-[#fff7ed]'
                      : 'border-zinc-200 bg-white hover:border-zinc-300'
                  )}
                >
                  <span className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all',
                    checked ? 'bg-[#f26419] border-[#f26419]' : 'border-zinc-300'
                  )}>
                    {checked && (
                      <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                        <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </span>
                  <span>
                    <span className="text-sm font-medium text-zinc-900">{p.label}</span>
                    <span className="text-xs text-zinc-400 ml-1.5">{p.description}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-zinc-400 text-center">
            Export is free — only generation uses credits
          </p>
        </div>

        <div className="px-6 pb-6 space-y-2">
          <Button
            onClick={handleExport}
            disabled={loading || selected.length === 0}
            className="w-full h-10 bg-[#0c0c0e] hover:bg-zinc-800 text-sm font-medium active:scale-[0.99] transition-all disabled:opacity-40"
          >
            {loading ? 'Preparing files…' : `Download ZIP — ${selected.length} platform${selected.length !== 1 ? 's' : ''}`}
          </Button>
          <button
            onClick={onClose}
            className="w-full text-xs text-zinc-400 hover:text-zinc-600 transition-colors py-1"
          >
            Cancel
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
