'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { ExportModal } from '@/components/export-modal';
import { fetchSvgAction } from '@/app/(app)/generate/fetch-svg-action';
import { SvgCanvas, type Background } from './svg-canvas';
import { BackgroundSwitcher } from './background-switcher';
import { ColorPanel } from './color-panel';
import { useSvgColors } from './use-svg-colors';
import { useViewport } from './use-viewport';

interface SvgEditorModalProps {
  open: boolean;
  onClose: () => void;
  generationId: string;
  variationId: string;
  appName: string;
  svgPublicUrl: string;
}

export function SvgEditorModal({
  open,
  onClose,
  generationId,
  variationId,
  appName,
  svgPublicUrl,
}: SvgEditorModalProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [sourceSvg, setSourceSvg] = useState('');
  const [background, setBackground] = useState<Background>('transparent');
  const [exportOpen, setExportOpen] = useState(false);

  const { entries, replacements, editedSvgString, replaceColor, resetColors } = useSvgColors(sourceSvg);
  const viewport = useViewport();

  useEffect(() => {
    if (!open) return;
    setStatus('loading');
    fetchSvgAction(generationId, variationId).then((result) => {
      if (result.ok) {
        setSourceSvg(result.svgString);
        setStatus('idle');
      } else {
        setStatus('error');
      }
    });
  }, [open, generationId, variationId]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([editedSvgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${appName.toLowerCase().replace(/\s+/g, '-')}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [editedSvgString, appName]);

  return (
    <>
      <DialogPrimitive.Root open={open} onOpenChange={(v) => !v && onClose()}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 duration-150" />
          <DialogPrimitive.Popup
            className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl outline-none ring-1 ring-black/10 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 duration-150"
            style={{ width: '95vw', maxWidth: '64rem', height: '88vh' }}
          >
          <div className="flex h-full">
            {/* ── Canvas area ── */}
            <div className="flex flex-col flex-1 min-w-0 relative bg-zinc-900">
              {/* Zoom toolbar */}
              <div className="absolute top-3 left-3 z-10 flex items-center gap-1">
                <div className="flex items-center gap-0.5 bg-zinc-800/80 backdrop-blur-sm rounded-lg p-1">
                  <button
                    onClick={viewport.zoomOut}
                    className="w-7 h-7 flex items-center justify-center rounded-md text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors text-base font-light"
                    title="Zoom out"
                  >
                    −
                  </button>
                  <button
                    onClick={viewport.resetZoom}
                    className="px-2 h-7 flex items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-700 hover:text-white transition-colors text-[10px] font-mono tabular-nums min-w-10"
                    title="Reset zoom"
                  >
                    {Math.round(viewport.transform.scale * 100)}%
                  </button>
                  <button
                    onClick={viewport.zoomIn}
                    className="w-7 h-7 flex items-center justify-center rounded-md text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors text-base font-light"
                    title="Zoom in"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Background switcher */}
              <div className="absolute bottom-3 left-3 z-10">
                <BackgroundSwitcher value={background} onChange={setBackground} />
              </div>

              {/* SVG canvas or loading */}
              {status === 'loading' && (
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full border-2 border-zinc-700 border-t-zinc-400 animate-spin" />
                </div>
              )}
              {status === 'error' && (
                <div className="flex-1 flex items-center justify-center text-center px-6">
                  <div>
                    <p className="text-sm text-zinc-300 font-medium">Failed to load SVG</p>
                    <p className="text-xs text-zinc-500 mt-1">Check your connection and try again.</p>
                  </div>
                </div>
              )}
              {status === 'idle' && editedSvgString && (
                <SvgCanvas svgString={editedSvgString} background={background} viewport={viewport} />
              )}
            </div>

            {/* ── Right sidebar ── */}
            <div className="w-64 shrink-0 flex flex-col border-l border-zinc-100 bg-white">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 truncate">{appName}</p>
                  <p className="text-[10px] text-zinc-400 capitalize">{variationId.toUpperCase()}</p>
                </div>
                <button
                  onClick={onClose}
                  className="w-7 h-7 rounded-md flex items-center justify-center text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors shrink-0"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>

              {/* Color panel */}
              <div className="flex-1 overflow-hidden flex flex-col px-4 pt-4 pb-3 min-h-0">
                <ColorPanel entries={entries} replacements={replacements} onColorChange={replaceColor} onReset={resetColors} />
              </div>

              {/* Actions */}
              <div className="px-4 pb-4 pt-2 space-y-2 border-t border-zinc-100">
                <button
                  onClick={handleDownload}
                  disabled={!editedSvgString}
                  className="w-full h-9 rounded-lg bg-[#0c0c0e] hover:bg-zinc-800 text-white text-xs font-medium transition-colors disabled:opacity-40"
                >
                  Download SVG
                </button>
                <button
                  onClick={() => setExportOpen(true)}
                  disabled={!editedSvgString}
                  className="w-full h-9 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs font-medium transition-colors disabled:opacity-40"
                >
                  Export all formats…
                </button>
              </div>
            </div>
          </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {exportOpen && (
        <ExportModal
          open
          onClose={() => setExportOpen(false)}
          generationId={generationId}
          variationId={variationId}
          appName={appName}
          svgUrl={svgPublicUrl}
          svgOverride={editedSvgString}
        />
      )}
    </>
  );
}
