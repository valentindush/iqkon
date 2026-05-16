'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { generateAction } from './actions';
import type { LogoType, LogoStyle, GenerationInput } from '@/lib/ai/providers/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ExportModal } from '@/components/export-modal';
import { SvgEditorModal } from '@/components/svg-editor/svg-editor-modal';
import { DevicePreview } from '@/components/device-preview/device-preview';

interface GeneratorProps {
  balance: number;
}

type Stage = 'form' | 'generating' | 'results';

interface Variation {
  id: string;
  svgPublicUrl: string;
}

const LOGO_TYPES: { value: LogoType; label: string; hint: string; icon: React.ReactNode }[] = [
  {
    value: 'icon_mark', label: 'Icon mark', hint: 'Symbol only',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M12 4L20 20H4L12 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>,
  },
  {
    value: 'lettermark', label: 'Lettermark', hint: '1–2 letters',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M5 20L9 4H15L19 20M7 14H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
  {
    value: 'wordmark', label: 'Wordmark', hint: 'Full name',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><rect x="3" y="8" width="18" height="3" rx="1.5" fill="currentColor" opacity=".4"/><rect x="3" y="13" width="12" height="3" rx="1.5" fill="currentColor"/></svg>,
  },
  {
    value: 'combination_mark', label: 'Combo', hint: 'Icon + name',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><circle cx="7" cy="12" r="4" stroke="currentColor" strokeWidth="1.5"/><rect x="13" y="9" width="8" height="2.5" rx="1.25" fill="currentColor" opacity=".5"/><rect x="13" y="12.5" width="6" height="2.5" rx="1.25" fill="currentColor"/></svg>,
  },
  {
    value: 'abstract_mark', label: 'Abstract', hint: 'Geometric',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 7V4M12 20v-3M7 12H4M20 12h-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  },
  {
    value: 'monogram', label: 'Monogram', hint: 'Intertwined',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M6 20V4L12 14L18 4V20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  {
    value: 'emblem', label: 'Emblem', hint: 'Symbol in shape',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M12 3L20.5 7.5V16.5L12 21L3.5 16.5V7.5L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>,
  },
  {
    value: 'pictorial_mark', label: 'Pictorial', hint: 'Object',
    icon: <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5"><path d="M3 17L8 10L12 14L16 8L21 17H3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>,
  },
];

const STYLES: { value: LogoStyle; label: string }[] = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'geometric', label: 'Geometric' },
  { value: 'bold', label: 'Bold' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'sharp', label: 'Sharp' },
  { value: 'outlined', label: 'Outlined' },
  { value: 'filled', label: 'Filled' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'duotone', label: 'Duotone' },
  { value: 'futuristic', label: 'Futuristic' },
  { value: 'monoline', label: 'Monoline' },
  { value: 'isometric', label: 'Isometric' },
];

const STEPS = ['Analyzing inputs…', 'Designing…', 'Refining…', 'Finishing…'];

export function Generator({ balance: initialBalance }: GeneratorProps) {
  const [balance, setBalance] = useState(initialBalance);
  const [stage, setStage] = useState<Stage>('form');
  const [stepIdx, setStepIdx] = useState(0);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generationId, setGenerationId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  // Form state — kept so Regenerate can replay them
  const [appName, setAppName] = useState('');
  const [description, setDescription] = useState('');
  const [logoType, setLogoType] = useState<LogoType>('icon_mark');
  const [style, setStyle] = useState<LogoStyle>('minimal');
  const [primaryColor, setPrimaryColor] = useState('#f26419');
  const [secondaryColor, setSecondaryColor] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isValid = appName.trim().length > 0 && description.trim().length >= 10;

  async function runGeneration() {
    setStage('generating');
    setStepIdx(0);
    const interval = setInterval(() => setStepIdx((i) => Math.min(i + 1, STEPS.length - 1)), 5000);

    const input: GenerationInput = {
      appName: appName.trim(),
      description: description.trim(),
      logoType,
      style,
      primaryColor,
      ...(secondaryColor ? { secondaryColor } : {}),
    };

    const result = await generateAction(input);
    clearInterval(interval);

    if (!result.ok) {
      toast.error(result.error);
      setStage('form');
      return;
    }

    setBalance((b) => Math.max(0, b - 1));
    setVariations(result.variations);
    setGenerationId(result.generationId);
    setSelectedId(result.variations[0]?.id ?? null);
    setStage('results');
  }

  async function handleGenerate() {
    const newErrors: Record<string, string> = {};
    if (!appName.trim()) newErrors.appName = 'App name is required';
    if (description.trim().length < 10) newErrors.description = 'Add at least 10 characters';
    if (Object.keys(newErrors).length) { setErrors(newErrors); return; }
    setErrors({});
    if (balance < 1) { toast.error('No credits left.'); return; }
    await runGeneration();
  }

  async function handleRegenerate() {
    if (balance < 1) { toast.error('No credits left.'); return; }
    await runGeneration();
  }

  const selectedVariation = variations.find((v) => v.id === selectedId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full">

      {/* ── FORM ── */}
      {stage === 'form' && (
        <div className="grid lg:grid-cols-[400px_1fr] gap-8 lg:gap-12">
          <div className="space-y-6">
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">Generate logo</h1>
              {balance > 0 ? (
                <p className="text-sm text-zinc-500 mt-0.5">{balance} credit{balance !== 1 ? 's' : ''} remaining</p>
              ) : (
                <p className="text-sm mt-0.5">
                  <span className="text-amber-600 font-medium">No credits — </span>
                  <Link href="/billing" className="text-amber-600 underline underline-offset-2 font-medium">buy a pack</Link>
                </p>
              )}
            </div>

            {balance < 1 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5 text-amber-500">
                  <path d="M8 2L14 13H2L8 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M8 6.5V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="8" cy="11" r="0.75" fill="currentColor"/>
                </svg>
                <div>
                  <p className="text-xs font-medium text-amber-800">Out of credits</p>
                  <p className="text-xs text-amber-600 mt-0.5">
                    <Link href="/billing" className="underline underline-offset-2">Buy a pack</Link> to keep generating. Exports are always free.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="appName" className="text-xs font-medium text-zinc-700">App / brand name</Label>
                <Input
                  id="appName"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="Vault, Nexus, Forge…"
                  className="h-9 text-sm border-zinc-200 focus-visible:border-[#f26419] focus-visible:ring-[#f26419]/20"
                />
                {errors.appName && <p className="text-xs text-red-500">{errors.appName}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs font-medium text-zinc-700">One-line description</Label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="API monitoring for backend developers"
                  rows={2}
                  className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#f26419]/20 focus:border-[#f26419] resize-none transition-colors"
                />
                {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
              </div>

              {/* Logo type — icon cards */}
              <div className="space-y-2">
                <Label className="text-xs font-medium text-zinc-700">Logo type</Label>
                <div className="grid grid-cols-4 gap-1.5">
                  {LOGO_TYPES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setLogoType(t.value)}
                      className={cn(
                        'flex flex-col items-center gap-1.5 rounded-lg border py-3 px-1 text-center transition-all',
                        logoType === t.value
                          ? 'border-[#f26419] bg-[#fff7ed] text-[#f26419]'
                          : 'border-zinc-200 bg-white text-zinc-400 hover:border-zinc-300 hover:text-zinc-600'
                      )}
                    >
                      {t.icon}
                      <span className="text-[9px] font-semibold leading-tight text-inherit">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Style — pill tags */}
              <div className="space-y-2">
                <Label className="text-xs font-medium text-zinc-700">Style</Label>
                <div className="flex flex-wrap gap-1.5">
                  {STYLES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setStyle(s.value)}
                      className={cn(
                        'px-3 py-1.5 rounded-full border text-xs font-medium transition-all',
                        style === s.value
                          ? 'border-[#f26419] bg-[#f26419] text-white'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-2">
                <Label className="text-xs font-medium text-zinc-700">Colors</Label>
                <div className="grid grid-cols-2 gap-3">
                  <ColorField label="Primary" value={primaryColor} onChange={setPrimaryColor} required />
                  <ColorField label="Secondary" value={secondaryColor} onChange={setSecondaryColor} placeholder="Optional" />
                </div>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!isValid || balance < 1}
              className="w-full h-10 bg-[#0c0c0e] hover:bg-zinc-800 text-sm font-medium active:scale-[0.99] transition-all disabled:opacity-40"
            >
              Generate — 1 credit
            </Button>
          </div>

          {/* Right panel empty state */}
          <div className="hidden lg:flex items-center justify-center rounded-2xl border border-dashed border-zinc-200 min-h-105 bg-secondary/40">
            <div className="text-center space-y-2.5">
              <div className="mx-auto w-12 h-12 rounded-2xl border-2 border-dashed border-zinc-200 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-zinc-300">
                  <rect x="2" y="2" width="7" height="7" rx="1.5" fill="currentColor" opacity=".4"/>
                  <rect x="11" y="2" width="7" height="7" rx="1.5" fill="currentColor" opacity=".8"/>
                  <rect x="2" y="11" width="7" height="7" rx="1.5" fill="currentColor" opacity=".8"/>
                  <rect x="11" y="11" width="7" height="7" rx="1.5" fill="currentColor" opacity=".4"/>
                </svg>
              </div>
              <p className="text-sm text-zinc-400">4 variations appear here</p>
              <p className="text-xs text-zinc-300">Fill the form and hit Generate</p>
            </div>
          </div>
        </div>
      )}

      {/* ── GENERATING ── */}
      {stage === 'generating' && (
        <div className="flex flex-col items-center justify-center min-h-115 space-y-8">
          <div className="space-y-5 text-center">
            <div className="mx-auto w-12 h-12 relative">
              <div className="absolute inset-0 rounded-full border-2 border-zinc-100" />
              <div className="absolute inset-0 rounded-full border-2 border-t-[#f26419] animate-spin" />
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-zinc-900">{STEPS[stepIdx]}</p>
              <p className="text-xs text-zinc-400">
                Generating 4 variations for <span className="font-medium text-zinc-600">"{appName}"</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={cn('h-1 rounded-full transition-all duration-500', i <= stepIdx ? 'w-6 bg-[#f26419]' : 'w-1.5 bg-zinc-200')}
              />
            ))}
          </div>
          <p className="text-xs text-zinc-400">Usually 15–30 seconds</p>
        </div>
      )}

      {/* ── RESULTS ── */}
      {stage === 'results' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">{appName}</h1>
              <p className="text-sm text-zinc-500 capitalize">{style} · {logoType.replace(/_/g, ' ')} · 4 variations</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {selectedId && (
                <Button size="sm" onClick={() => setExportOpen(true)} className="text-xs h-8 bg-[#0c0c0e] hover:bg-zinc-800">
                  Export ZIP
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => setStage('form')} className="text-xs h-8 border-zinc-200 hover:bg-zinc-50">
                ← Edit
              </Button>
            </div>
          </div>

          {/* Flex row: [variations + preview] | [selected panel] */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">

            {/* Left: variations grid + device preview */}
            <div className="flex-1 min-w-0 space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {variations.map((v, i) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedId(v.id)}
                    className={cn(
                      'group relative aspect-square rounded-xl border-2 bg-white p-5 transition-all duration-150',
                      selectedId === v.id
                        ? 'border-[#f26419] shadow-[0_0_0_3px_rgba(242,100,25,0.12)]'
                        : 'border-zinc-200 hover:border-zinc-300 hover:shadow-sm'
                    )}
                  >
                    <span className="absolute top-2 left-2.5 text-[10px] font-medium text-zinc-300 group-hover:text-zinc-400 transition-colors">
                      V{i + 1}
                    </span>
                    {selectedId === v.id && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#f26419] flex items-center justify-center">
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                          <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                    )}
                    <img src={v.svgPublicUrl} alt={`V${i + 1}`} className="w-full h-full object-contain" draggable={false} />
                  </button>
                ))}
              </div>

              {selectedVariation && (
                <DevicePreview svgUrl={selectedVariation.svgPublicUrl} appName={appName} />
              )}
            </div>

            {/* Right: selected panel */}
            {selectedVariation && (
              <div className="w-65 shrink-0 space-y-3">
                <div className="aspect-square rounded-xl border border-zinc-200 bg-white p-5 flex items-center justify-center">
                  <img src={selectedVariation.svgPublicUrl} alt={appName} className="w-full h-full object-contain" draggable={false} />
                </div>
                <div className="space-y-2">
                  <a
                    href={selectedVariation.svgPublicUrl}
                    download={`${appName.toLowerCase().replace(/\s+/g, '-')}.svg`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center h-9 rounded-lg bg-[#0c0c0e] hover:bg-zinc-800 text-white text-xs font-medium transition-colors"
                  >
                    Download SVG
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full h-9 text-xs border-zinc-200 hover:bg-zinc-50"
                    onClick={() => setEditorOpen(true)}
                  >
                    Edit colors…
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full h-9 text-xs border-zinc-200 hover:bg-zinc-50"
                    onClick={() => setExportOpen(true)}
                  >
                    Export all formats…
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={balance < 1}
                    className="w-full h-9 text-xs border-zinc-200 hover:bg-zinc-50 disabled:opacity-40"
                    onClick={handleRegenerate}
                  >
                    Regenerate — 1 credit
                  </Button>
                </div>
              </div>
            )}
          </div>

          {exportOpen && generationId && selectedId && (
            <ExportModal
              open
              onClose={() => setExportOpen(false)}
              generationId={generationId}
              variationId={selectedId}
              appName={appName}
              svgUrl={selectedVariation?.svgPublicUrl ?? ''}
            />
          )}
          {editorOpen && generationId && selectedVariation && (
            <SvgEditorModal
              open
              onClose={() => setEditorOpen(false)}
              generationId={generationId}
              variationId={selectedVariation.id}
              appName={appName}
              svgPublicUrl={selectedVariation.svgPublicUrl}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ColorField({ label, value, onChange, required, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <span className="text-[11px] text-zinc-500">{label}{required && <span className="text-red-400"> *</span>}</span>
      <div className="flex items-center gap-2 h-9 rounded-md border border-zinc-200 bg-white px-2 focus-within:ring-2 focus-within:ring-[#f26419]/20 focus-within:border-[#f26419] transition-all">
        <input
          type="color"
          value={value || '#ffffff'}
          onChange={(e) => onChange(e.target.value)}
          className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? '#f26419'}
          maxLength={7}
          className="flex-1 text-xs font-mono bg-transparent outline-none text-zinc-700 placeholder:text-zinc-300 min-w-0"
        />
      </div>
    </div>
  );
}
