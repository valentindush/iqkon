'use client';

import { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ExportModal } from '@/components/export-modal';
import { SvgEditorModal } from '@/components/svg-editor/svg-editor-modal';
import { DevicePreview } from '@/components/device-preview/device-preview';
import type { GenerationVariation } from '@/lib/db/schema';

interface Props {
  generationId: string;
  appName: string;
  variations: GenerationVariation[];
  selectedVariationId: string | null;
  primaryColor: string;
  style: string;
  logoType: string;
}

export function GenerationDetail({
  generationId,
  appName,
  variations,
  selectedVariationId,
  primaryColor,
}: Props) {
  const [selectedId, setSelectedId] = useState(
    selectedVariationId ?? variations[0]?.id ?? null
  );
  const [exportOpen, setExportOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const selected = variations.find((v) => v.id === selectedId);


  return (
    <>
    <div className="flex flex-col lg:flex-row gap-6 items-start">

      {/* Left: variations + device preview */}
      <div className="flex-1 min-w-0 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Variations</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {variations.map((v, i) => (
              <button
                key={v.id}
                onClick={() => setSelectedId(v.id)}
                className={cn(
                  'relative aspect-square rounded-xl border-2 bg-white p-4 transition-all',
                  selectedId === v.id
                    ? 'border-[#f26419] shadow-[0_0_0_3px_rgba(242,100,25,0.12)]'
                    : 'border-zinc-200 hover:border-zinc-300'
                )}
              >
                <span className="absolute top-2 left-2.5 text-[10px] font-medium text-zinc-300">
                  V{i + 1}
                </span>
                {selectedId === v.id && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#f26419] flex items-center justify-center">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                )}
                <img
                  src={v.svgPublicUrl}
                  alt={`Variation ${i + 1}`}
                  className="w-full h-full object-contain"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        </div>

        {selected && (
          <DevicePreview svgUrl={selected.svgPublicUrl} appName={appName} />
        )}
      </div>

      {/* Right: selected panel */}
      {selected && (
        <div className="w-full lg:w-75 shrink-0 space-y-4">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Selected</p>

          <div className="aspect-square rounded-xl border border-zinc-200 bg-white p-6 flex items-center justify-center">
            <img
              src={selected.svgPublicUrl}
              alt={appName}
              className="w-full h-full object-contain"
              draggable={false}
            />
          </div>

          <div className="flex items-center gap-2">
            <span
              className="w-4 h-4 rounded-full border border-zinc-200 shrink-0"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="text-xs font-mono text-zinc-500">{primaryColor}</span>
          </div>

          <div className="space-y-2">
            <a
              href={selected.svgPublicUrl}
              download={`${appName}-${selected.id}.svg`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center h-9 rounded-md bg-[#0c0c0e] hover:bg-zinc-800 text-white text-xs font-medium transition-colors"
            >
              Download SVG
            </a>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditorOpen(true)}
              className="w-full text-xs h-9 border-zinc-200 hover:bg-zinc-50"
            >
              Edit colors…
            </Button>
            <Button
              size="sm"
              onClick={() => setExportOpen(true)}
              className="w-full text-xs h-9 bg-[#0c0c0e] hover:bg-zinc-800 text-white"
            >
              Export all formats…
            </Button>
            <Link
              href="/generate"
              className="flex w-full items-center justify-center h-9 rounded-md border border-zinc-200 hover:bg-zinc-50 text-zinc-600 text-xs transition-colors"
            >
              Regenerate
            </Link>
          </div>
        </div>
      )}

    </div>

      {exportOpen && selected && (
        <ExportModal
          open
          onClose={() => setExportOpen(false)}
          generationId={generationId}
          variationId={selectedId!}
          appName={appName}
          svgUrl={selected.svgPublicUrl}
        />
      )}
      {editorOpen && selected && (
        <SvgEditorModal
          open
          onClose={() => setEditorOpen(false)}
          generationId={generationId}
          variationId={selectedId!}
          appName={appName}
          svgPublicUrl={selected.svgPublicUrl}
        />
      )}
    </>
  );
}
