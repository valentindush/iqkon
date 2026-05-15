# 05 — AI Providers (Claude + Recraft)

## Overview

The app supports **two AI providers** for SVG generation, behind a unified abstraction. This allows:

- **MVP launch with Claude** — cheaper, validated against existing capability
- **Recraft as Pro tier** — higher-quality SVG output for users willing to pay more
- **Easy swapping** if better models emerge
- **A/B testing** to compare quality across providers

## Provider Interface

File: `/lib/ai/providers/types.ts`

```typescript
export type LogoType = 
  | 'lettermark' 
  | 'wordmark' 
  | 'icon_mark' 
  | 'combination_mark' 
  | 'monogram' 
  | 'emblem' 
  | 'abstract_mark' 
  | 'pictorial_mark';

export type LogoStyle = 
  | 'minimal' 
  | 'geometric' 
  | 'bold' 
  | 'rounded' 
  | 'sharp' 
  | 'outlined' 
  | 'filled' 
  | 'gradient' 
  | 'duotone' 
  | 'isometric' 
  | 'monoline' 
  | 'futuristic';

export interface GenerationInput {
  appName: string;
  description: string;
  category?: string;
  audience?: string;
  logoType: LogoType;
  style: LogoStyle;
  primaryColor: string;       // hex
  secondaryColor?: string;    // hex
  accentColor?: string;       // hex
}

export interface GenerationResult {
  svgs: string[];             // raw SVG strings, length === variationCount
  provider: 'claude' | 'recraft';
  model: string;
  durationMs: number;
}

export interface AIProvider {
  name: 'claude' | 'recraft';
  generate(
    input: GenerationInput,
    variationCount: number,
  ): Promise<GenerationResult>;
}
```

## Provider Selection Logic

File: `/lib/ai/generator.ts`

```typescript
import { ClaudeProvider } from './providers/claude';
import { RecraftProvider } from './providers/recraft';
import type { AIProvider, GenerationInput, GenerationResult } from './providers/types';

export type ProviderName = 'claude' | 'recraft';

const providers: Record<ProviderName, AIProvider> = {
  claude: new ClaudeProvider(),
  recraft: new RecraftProvider(),
};

export async function generateLogos(
  input: GenerationInput,
  options: {
    provider?: ProviderName;
    variationCount?: number;
  } = {},
): Promise<GenerationResult> {
  const providerName = options.provider ?? getDefaultProvider();
  const variationCount = options.variationCount ?? 4;
  
  const provider = providers[providerName];
  if (!provider) {
    throw new Error(`Unknown provider: ${providerName}`);
  }
  
  return await provider.generate(input, variationCount);
}

function getDefaultProvider(): ProviderName {
  // Can be controlled by env var, user tier, feature flag, etc.
  return (process.env.DEFAULT_AI_PROVIDER as ProviderName) ?? 'claude';
}
```

## Claude Provider Implementation

File: `/lib/ai/providers/claude.ts`

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { buildClaudePrompt } from '../prompts';
import { sanitizeSvg } from '../sanitize';
import type { AIProvider, GenerationInput, GenerationResult } from './types';

export class ClaudeProvider implements AIProvider {
  readonly name = 'claude' as const;
  private readonly client: Anthropic;
  private readonly model = 'claude-sonnet-4-5';
  
  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
  
  async generate(
    input: GenerationInput,
    variationCount: number,
  ): Promise<GenerationResult> {
    const start = Date.now();
    
    // Run N parallel generations for diversity
    const results = await Promise.all(
      Array.from({ length: variationCount }, (_, i) =>
        this.generateOne(input, i)
      )
    );
    
    return {
      svgs: results.map(sanitizeSvg),
      provider: 'claude',
      model: this.model,
      durationMs: Date.now() - start,
    };
  }
  
  private async generateOne(
    input: GenerationInput, 
    variationIndex: number,
  ): Promise<string> {
    const prompt = buildClaudePrompt(input, variationIndex);
    
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });
    
    const textBlock = response.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('Claude returned no text content');
    }
    
    const svg = extractSvg(textBlock.text);
    if (!svg) {
      throw new Error('Claude response did not contain valid SVG');
    }
    
    return svg;
  }
}

function extractSvg(text: string): string | null {
  // Handle markdown code fences if present
  const cleaned = text
    .replace(/^```(?:svg|xml|html)?\n?/i, '')
    .replace(/\n?```\s*$/, '')
    .trim();
  
  const match = cleaned.match(/<svg[\s\S]*?<\/svg>/i);
  return match ? match[0] : null;
}
```

## Recraft Provider Implementation

File: `/lib/ai/providers/recraft.ts`

```typescript
import { buildRecraftPrompt } from '../prompts';
import { sanitizeSvg } from '../sanitize';
import type { AIProvider, GenerationInput, GenerationResult } from './types';

export class RecraftProvider implements AIProvider {
  readonly name = 'recraft' as const;
  private readonly apiUrl = 'https://external.api.recraft.ai/v1/images/generations';
  private readonly model = 'recraftv4';
  
  async generate(
    input: GenerationInput,
    variationCount: number,
  ): Promise<GenerationResult> {
    const start = Date.now();
    const prompt = buildRecraftPrompt(input);
    
    // Recraft supports `n` parameter for multiple variations in one call
    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RECRAFT_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        n: variationCount,
        style: this.mapStyle(input.style),
        model: this.model,
        response_format: 'url',
        size: '1024x1024',
        substyle: 'vector_illustration',
        controls: {
          colors: [
            ...(input.primaryColor ? [hexToRgb(input.primaryColor)] : []),
            ...(input.secondaryColor ? [hexToRgb(input.secondaryColor)] : []),
            ...(input.accentColor ? [hexToRgb(input.accentColor)] : []),
          ],
          background_color: { rgb: [255, 255, 255] }, // we'll strip white bg later
        },
      }),
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Recraft API error: ${response.status} ${error}`);
    }
    
    const data: RecraftResponse = await response.json();
    
    // Fetch each SVG (Recraft returns URLs to SVG files)
    const svgs = await Promise.all(
      data.data.map(async (item) => {
        const svgResp = await fetch(item.url);
        const svgText = await svgResp.text();
        return sanitizeSvg(svgText);
      })
    );
    
    return {
      svgs,
      provider: 'recraft',
      model: this.model,
      durationMs: Date.now() - start,
    };
  }
  
  private mapStyle(style: string): string {
    // Map our internal style names to Recraft style names
    const mapping: Record<string, string> = {
      minimal: 'vector_illustration',
      geometric: 'vector_illustration',
      bold: 'vector_illustration',
      // ... extend as Recraft adds styles
    };
    return mapping[style] ?? 'vector_illustration';
  }
}

type RecraftResponse = {
  created: number;
  data: Array<{ url: string }>;
};

function hexToRgb(hex: string): { rgb: [number, number, number] } {
  const cleaned = hex.replace('#', '');
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return { rgb: [r, g, b] };
}
```

## SVG Sanitization

File: `/lib/ai/sanitize.ts`

```typescript
import DOMPurify from 'isomorphic-dompurify';

export function sanitizeSvg(svg: string): string {
  // Remove script tags, event handlers, external refs
  const clean = DOMPurify.sanitize(svg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['script', 'foreignObject'],
    FORBID_ATTR: [
      'onclick', 'onload', 'onerror', 'onmouseover',
      'onmouseout', 'onmousedown', 'onmouseup',
    ],
  });
  
  // Ensure xmlns is present
  if (!clean.includes('xmlns=')) {
    return clean.replace(
      '<svg',
      '<svg xmlns="http://www.w3.org/2000/svg"'
    );
  }
  
  return clean;
}

export function validateSvg(svg: string): { valid: boolean; reason?: string } {
  if (!svg.includes('<svg') || !svg.includes('</svg>')) {
    return { valid: false, reason: 'Not a valid SVG structure' };
  }
  
  if (svg.length > 100_000) {
    return { valid: false, reason: 'SVG too large (>100KB)' };
  }
  
  // Check element count
  const elementCount = (svg.match(/<[a-z]/gi) || []).length;
  if (elementCount > 200) {
    return { valid: false, reason: 'Too many SVG elements (>200)' };
  }
  
  return { valid: true };
}
```

## Cost Tracking

Each provider has different costs. Track in the `generations` table:

| Provider | Model | Cost per generation (4 variations) |
|----------|-------|------------------------------------|
| Claude | claude-sonnet-4-5 | ~$0.04-0.08 |
| Recraft | recraft-v4-vector | $0.32 ($0.08 × 4) |

Map credits to provider cost:

- **1 credit** = 1 Claude generation (4 variations)
- **3 credits** = 1 Recraft generation (4 variations) — Pro quality

## Error Handling

```typescript
export class GenerationError extends Error {
  constructor(
    message: string,
    public readonly provider: 'claude' | 'recraft',
    public readonly retryable: boolean,
    public readonly originalError?: unknown,
  ) {
    super(message);
  }
}
```

Retry logic for transient errors (network, rate limit) — max 2 retries with exponential backoff. Non-retryable errors fail fast and refund the credit.

## Testing the Providers

Create a CLI test script: `/scripts/test-generation.ts`

```typescript
import { generateLogos } from '../lib/ai/generator';
import * as fs from 'fs/promises';

const testInput = {
  appName: 'Nexus',
  description: 'API monitoring tool for developers',
  category: 'dev tool',
  audience: 'backend developers',
  logoType: 'lettermark' as const,
  style: 'geometric' as const,
  primaryColor: '#6366f1',
};

async function main() {
  console.log('Testing Claude...');
  const claudeResult = await generateLogos(testInput, { provider: 'claude' });
  await saveResults('claude', claudeResult.svgs);
  
  console.log('Testing Recraft...');
  const recraftResult = await generateLogos(testInput, { provider: 'recraft' });
  await saveResults('recraft', recraftResult.svgs);
}

async function saveResults(prefix: string, svgs: string[]) {
  await fs.mkdir(`./test-output/${prefix}`, { recursive: true });
  for (let i = 0; i < svgs.length; i++) {
    await fs.writeFile(`./test-output/${prefix}/v${i + 1}.svg`, svgs[i]);
  }
  // Open them in a browser for visual comparison
}

main();
```

Run with `pnpm tsx scripts/test-generation.ts` — visually compare outputs in a browser.

## Provider Routing in App

```typescript
// In the generate Server Action
export async function generateAction(input: GenerationInput, options: { quality: 'standard' | 'pro' }) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');
  
  const provider: ProviderName = options.quality === 'pro' ? 'recraft' : 'claude';
  const creditsCost = options.quality === 'pro' ? 3 : 1;
  
  // Deduct credits atomically
  await deductCredits(user.id, creditsCost);
  
  try {
    const result = await generateLogos(input, { provider });
    const generation = await saveGeneration(user.id, input, result, creditsCost);
    return { success: true, generation };
  } catch (error) {
    // Refund on failure
    await refundCredits(user.id, creditsCost, 'generation_failed');
    throw error;
  }
}
```
