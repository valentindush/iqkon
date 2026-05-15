'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { generateAction } from './actions';
import type { GenerationInput, LogoType, LogoStyle } from '@/lib/ai/providers/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface GeneratorProps {
  balance: number;
}

type Stage = 'form' | 'generating' | 'results';

interface Variation {
  id: string;
  svgPublicUrl: string;
}

const LOGO_TYPES: { value: LogoType; label: string; hint: string }[] = [
  { value: 'icon_mark', label: 'Icon mark', hint: 'Symbol only' },
  { value: 'lettermark', label: 'Lettermark', hint: '1–2 styled letters' },
  { value: 'wordmark', label: 'Wordmark', hint: 'Full name as mark' },
  { value: 'combination_mark', label: 'Combination', hint: 'Icon + name' },
  { value: 'abstract_mark', label: 'Abstract', hint: 'Geometric form' },
  { value: 'monogram', label: 'Monogram', hint: 'Intertwined letters' },
  { value: 'emblem', label: 'Emblem', hint: 'Symbol in shape' },
  { value: 'pictorial_mark', label: 'Pictorial', hint: 'Simplified object' },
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

const GENERATION_STEPS = [
  'Analyzing your inputs…',
  'Designing variations…',
  'Refining details…',
  'Finalizing logos…',
];

export function Generator({ balance }: GeneratorProps) {
  const [stage, setStage] = useState<Stage>('form');
  const [stepIdx, setStepIdx] = useState(0);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generationId, setGenerationId] = useState<string | null>(null);

  // Form state
  const [appName, setAppName] = useState('');
  const [description, setDescription] = useState('');
  const [logoType, setLogoType] = useState<LogoType>('icon_mark');
  const [style, setStyle] = useState<LogoStyle>('minimal');
  const [primaryColor, setPrimaryColor] = useState('#4f46e5');
  const [secondaryColor, setSecondaryColor] = useState('');
  const [quality, setQuality] = useState<'standard' | 'pro'>('standard');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isValid = appName.trim().length > 0 && description.trim().length >= 10;

  async function handleGenerate() {
    const newErrors: Record<string, string> = {};
    if (!appName.trim()) newErrors.appName = 'App name is required';
    if (description.trim().length < 10) newErrors.description = 'Add at least 10 characters';
    if (Object.keys(newErrors).length) { setErrors(newErrors); return; }
    setErrors({});

    if (balance < 1) {
      toast.error('No credits remaining. Buy a pack to continue.');
      return;
    }

    setStage('generating');
    setStepIdx(0);

    // Fake progress steps while waiting
    const interval = setInterval(() => {
      setStepIdx((i) => Math.min(i + 1, GENERATION_STEPS.length - 1));
    }, 5000);

    const input: GenerationInput = {
      appName: appName.trim(),
      description: description.trim(),
      logoType,
      style,
      primaryColor,
      ...(secondaryColor ? { secondaryColor } : {}),
    };

    const result = await generateAction({ ...input, quality });
    clearInterval(interval);

    if (!result.ok) {
      toast.error(result.error);
      setStage('form');
      return;
    }

    setVariations(result.variations);
    setGenerationId(result.generationId);
    setSelectedId(result.variations[0]?.id ?? null);
    setStage('results');
  }

  function handleReset() {
    setStage('form');
    setVariations([]);
    setSelectedId(null);
    setGenerationId(null);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full">
      {stage === 'form' && (
        <div className="grid lg:grid-cols-[420px_1fr] gap-10">
          {/* Form */}
          <div className="space-y-7">
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">Generate logo</h1>
              <p className="text-sm text-zinc-500 mt-0.5">
                {balance > 0
                  ? `${balance} credit${balance !== 1 ? 's' : ''} remaining`
                  : <span className="text-amber-600 font-medium">No credits left — <a href="/billing" className="underline">buy a pack</a></span>}
              </p>
            </div>

            <div className="space-y-5">
              {/* App name */}
              <div className="space-y-1.5">
                <Label htmlFor="appName" className="text-xs font-medium text-zinc-700">App / brand name</Label>
                <Input
                  id="appName"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="e.g. Vault, Nexus, Forge"
                  className="h-9 text-sm border-zinc-200 focus-visible:border-[#4f46e5] focus-visible:ring-[#4f46e5]/20"
                />
                {errors.appName && <p className="text-xs text-red-500">{errors.appName}</p>}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs font-medium text-zinc-700">One-line description</Label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="API monitoring for backend developers"
                  rows={2}
                  className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/20 focus:border-[#4f46e5] resize-none transition-colors"
                />
                {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
              </div>

              {/* Logo type */}
              <div className="space-y-2">
                <Label className="text-xs font-medium text-zinc-700">Logo type</Label>
                <div className="grid grid-cols-4 gap-1.5">
                  {LOGO_TYPES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setLogoType(t.value)}
                      className={cn(
                        'flex flex-col items-center gap-1 rounded-lg border py-2.5 px-1 text-center transition-all',
                        logoType === t.value
                          ? 'border-[#4f46e5] bg-[#eef2ff] text-[#4f46e5]'
                          : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 hover:bg-zinc-50'
                      )}
                    >
                      <span className="text-[10px] font-semibold leading-tight">{t.label}</span>
                      <span className="text-[9px] text-zinc-400 leading-tight">{t.hint}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Style */}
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
                          ? 'border-[#4f46e5] bg-[#4f46e5] text-white'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-3">
                <Label className="text-xs font-medium text-zinc-700">Colors</Label>
                <div className="grid grid-cols-2 gap-3">
                  <ColorField
                    label="Primary"
                    value={primaryColor}
                    onChange={setPrimaryColor}
                    required
                  />
                  <ColorField
                    label="Secondary"
                    value={secondaryColor}
                    onChange={setSecondaryColor}
                    placeholder="Optional"
                  />
                </div>
              </div>
            </div>

              {/* Provider toggle */}
              <div className="space-y-2">
                <Label className="text-xs font-medium text-zinc-700">Engine</Label>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-zinc-100">
                  <button
                    onClick={() => setQuality('standard')}
                    className={cn(
                      'py-1.5 rounded-md text-xs font-medium transition-all',
                      quality === 'standard'
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-700'
                    )}
                  >
                    Claude — 1 credit
                  </button>
                  <button
                    onClick={() => setQuality('pro')}
                    className={cn(
                      'py-1.5 rounded-md text-xs font-medium transition-all',
                      quality === 'pro'
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-700'
                    )}
                  >
                    Recraft — 3 credits
                  </button>
                </div>
                <p className="text-[11px] text-zinc-400">
                  {quality === 'standard'
                    ? 'Claude Opus 4.7 · SVG code generation'
                    : 'Recraft V4 Vector · Native SVG output'}
                </p>
              </div>

            <Button
              onClick={handleGenerate}
              disabled={!isValid || balance < (quality === 'pro' ? 3 : 1)}
              className="w-full h-10 bg-[#0c0c0e] hover:bg-zinc-800 text-sm font-medium active:scale-[0.99] transition-all disabled:opacity-40"
            >
              Generate — {quality === 'pro' ? '3' : '1'} credit{quality === 'pro' ? 's' : ''}
            </Button>
          </div>

          {/* Empty state right panel */}
          <div className="hidden lg:flex items-center justify-center rounded-xl border border-dashed border-zinc-200 min-h-[400px]">
            <div className="text-center space-y-2">
              <div className="mx-auto w-10 h-10 rounded-xl border-2 border-dashed border-zinc-200 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-zinc-400">
                  <rect x="2" y="2" width="5" height="5" rx="1" fill="currentColor" opacity=".4"/>
                  <rect x="9" y="2" width="5" height="5" rx="1" fill="currentColor" opacity=".7"/>
                  <rect x="2" y="9" width="5" height="5" rx="1" fill="currentColor" opacity=".7"/>
                  <rect x="9" y="9" width="5" height="5" rx="1" fill="currentColor" opacity=".4"/>
                </svg>
              </div>
              <p className="text-sm text-zinc-400">Variations appear here</p>
              <p className="text-xs text-zinc-300">Fill in the form and hit Generate</p>
            </div>
          </div>
        </div>
      )}

      {stage === 'generating' && (
        <div className="flex flex-col items-center justify-center min-h-[420px] space-y-8">
          <div className="space-y-4 text-center">
            <div className="mx-auto w-12 h-12 relative">
              <div className="absolute inset-0 rounded-full border-2 border-zinc-100" />
              <div className="absolute inset-0 rounded-full border-2 border-t-[#4f46e5] animate-spin" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-zinc-900 animate-pulse">
                {GENERATION_STEPS[stepIdx]}
              </p>
              <p className="text-xs text-zinc-400">Generating 4 variations for "{appName}"</p>
            </div>
          </div>

          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {GENERATION_STEPS.map((_, i) => (
              <div
                key={i}
                className={cn(
                  'h-1 rounded-full transition-all duration-500',
                  i <= stepIdx ? 'w-6 bg-[#4f46e5]' : 'w-1.5 bg-zinc-200'
                )}
              />
            ))}
          </div>

          <p className="text-xs text-zinc-400">This usually takes 15–30 seconds</p>
        </div>
      )}

      {stage === 'results' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">{appName}</h1>
              <p className="text-sm text-zinc-500">{style} · {logoType.replace('_', ' ')} · 4 variations</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="text-xs h-8 border-zinc-200 hover:bg-zinc-50"
              >
                ← New generation
              </Button>
            </div>
          </div>

          <ResultsGrid
            variations={variations}
            selectedId={selectedId}
            onSelect={setSelectedId}
            primaryColor={primaryColor}
            generationId={generationId}
          />
        </div>
      )}
    </div>
  );
}

// Color field sub-component
function ColorField({
  label,
  value,
  onChange,
  required,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <span className="text-[11px] text-zinc-500">{label}{required && <span className="text-red-400"> *</span>}</span>
      <div className="flex items-center gap-2 h-9 rounded-md border border-zinc-200 bg-white px-2 focus-within:ring-2 focus-within:ring-[#4f46e5]/20 focus-within:border-[#4f46e5] transition-all">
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
          placeholder={placeholder ?? '#4f46e5'}
          maxLength={7}
          className="flex-1 text-xs font-mono bg-transparent outline-none text-zinc-700 placeholder:text-zinc-300 min-w-0"
        />
      </div>
    </div>
  );
}

// Results grid sub-component
function ResultsGrid({
  variations,
  selectedId,
  onSelect,
  primaryColor,
  generationId,
}: {
  variations: Variation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  primaryColor: string;
  generationId: string | null;
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {variations.map((v, i) => (
        <button
          key={v.id}
          onClick={() => onSelect(v.id)}
          className={cn(
            'group relative flex items-center justify-center aspect-square rounded-xl border-2 bg-white p-6 transition-all duration-200',
            selectedId === v.id
              ? 'border-[#4f46e5] shadow-[0_0_0_3px_rgba(79,70,229,0.15)]'
              : 'border-zinc-200 hover:border-zinc-300 hover:shadow-sm'
          )}
        >
          <span className="absolute top-2.5 left-3 text-[10px] font-medium text-zinc-300 group-hover:text-zinc-400 transition-colors">
            V{i + 1}
          </span>
          {selectedId === v.id && (
            <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#4f46e5] flex items-center justify-center">
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                <path d="M1.5 4L3.5 6L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          )}
          {/* SVG preview — loaded as an img to avoid XSS */}
          <img
            src={v.svgPublicUrl}
            alt={`Variation ${i + 1}`}
            className="w-full h-full object-contain"
            draggable={false}
          />
        </button>
      ))}
    </div>
  );
}
