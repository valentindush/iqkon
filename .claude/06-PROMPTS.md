# 06 — Prompt Templates

## Overview

Each provider uses its own prompt format. The `prompts.ts` module exposes builders that take user input and produce the correct prompt for each provider.

File: `/lib/ai/prompts.ts`

## Claude Prompt Template

Claude generates raw SVG code. The prompt is highly detailed and structured.

```typescript
import type { GenerationInput } from './providers/types';

export function buildClaudePrompt(
  input: GenerationInput,
  variationIndex: number,
): string {
  const variationHint = getVariationHint(variationIndex);
  
  return `You are a world-class logo designer and SVG engineer with deep expertise in creating modern, scalable identity marks for tech products, SaaS tools, developer apps, and software brands.

Your output must rival the visual quality of logos designed by top studios — but optimized for the developer/founder aesthetic seen in brands like Linear, Vercel, Raycast, Supabase, Clerk, Stripe, and Resend.

Generate a production-grade SVG logo from scratch based on the following structured inputs.

═══════════════════════════════════════════════════════════════
BRAND INFO
═══════════════════════════════════════════════════════════════

- App/Brand Name: ${input.appName}
- One-line description: ${input.description}
- Industry/category: ${input.category ?? 'tech product'}
- Target audience: ${input.audience ?? 'developers and founders'}

═══════════════════════════════════════════════════════════════
LOGO TYPE: ${input.logoType}
═══════════════════════════════════════════════════════════════

${getLogoTypeGuidance(input.logoType)}

═══════════════════════════════════════════════════════════════
STYLE: ${input.style}
═══════════════════════════════════════════════════════════════

${getStyleGuidance(input.style)}

═══════════════════════════════════════════════════════════════
COLOR PALETTE
═══════════════════════════════════════════════════════════════

- Primary color: ${input.primaryColor}
- Secondary color: ${input.secondaryColor ?? 'none'}
- Accent color: ${input.accentColor ?? 'none'}
- Background: transparent (always)

Color usage rules:
- Limit total distinct colors to maximum 3
- Use color hierarchy intentionally — one color should dominate
- Avoid using pure black (#000000); use soft dark like #0f172a or #18181b
- Avoid using pure white as a primary color
- If gradients are used, transition between provided colors only

═══════════════════════════════════════════════════════════════
VARIATION DIRECTION
═══════════════════════════════════════════════════════════════

${variationHint}

═══════════════════════════════════════════════════════════════
DESIGN PRINCIPLES (NON-NEGOTIABLE)
═══════════════════════════════════════════════════════════════

1. LEGIBILITY AT ALL SIZES
   → Must remain crisp and identifiable at 16x16 pixels.
   → Must look refined at 1024x1024 pixels.
   → Avoid fine details that disappear when small.

2. UNIQUENESS
   → Avoid clichés: lightbulbs, gears, generic mountains, swooshes, infinity loops, generic abstract waves.
   → Every shape must feel deliberate and ownable.

3. BALANCE & COMPOSITION
   → Centered within the viewBox unless asymmetry is intentional.
   → Optical centering — center by visual weight, not math.
   → Padding: leave ~10% breathing room from viewBox edges.

4. CONSISTENCY
   → Stroke widths must be uniform across the mark.
   → Corner radii must be consistent.
   → Visual rhythm must feel coherent.

5. MODERN AESTHETIC
   → Reference 2024-2026 tech design language.
   → Avoid Web 2.0, skeuomorphism, or 2010s flat design.
   → No drop shadows, gloss effects, or 3D bevels.

═══════════════════════════════════════════════════════════════
TECHNICAL SVG REQUIREMENTS
═══════════════════════════════════════════════════════════════

CANVAS:
- Use viewBox="0 0 100 100" for icon marks, lettermarks, monograms, emblems, abstract marks, pictorial marks
- Use viewBox="0 0 200 100" for wordmarks and combination marks
- Always include xmlns="http://www.w3.org/2000/svg"

STRUCTURE:
- Output must be fully self-contained — no external dependencies
- Background must be transparent (no <rect> covering full canvas)
- Use semantic grouping with <g> when shapes belong together

ALLOWED ELEMENTS:
<svg>, <g>, <defs>, <path>, <circle>, <rect>, <polygon>, <ellipse>, <line>, <polyline>, <linearGradient>, <radialGradient>, <stop>, <clipPath>, <mask>

FORBIDDEN:
- <text> elements (always convert text to paths)
- <image> or any raster content
- <filter>, blur effects, drop shadows
- External fonts or @font-face
- JavaScript, animations, or interactivity
- XML declaration headers
- <script> tags
- on* event handlers

QUALITY:
- Maximum 25 total SVG elements — prioritize simplicity
- All paths must be optimized (no redundant points)
- All shapes must be properly closed
- Stroke widths in multiples of 0.5 (e.g., 1, 1.5, 2, 2.5)
- Decimal precision: maximum 2 decimal places
- Round numbers preferred when possible

PATH QUALITY:
- Use smooth bezier curves (C, S, Q, T commands) for organic shapes
- Use straight lines (L, H, V) for geometric shapes
- Combine subpaths in single <path> when shapes are related
- Use fill-rule="evenodd" when creating cutouts/negative space

═══════════════════════════════════════════════════════════════
OUTPUT INSTRUCTIONS
═══════════════════════════════════════════════════════════════

- Return ONLY the raw SVG code
- Must start with <svg and end with </svg>
- No explanations, no commentary, no markdown formatting
- No code fences, no backticks
- No XML declaration (<?xml ... ?>)
- No comments inside the SVG
- The output must be directly renderable in a browser`;
}

function getVariationHint(index: number): string {
  const hints = [
    'Generate the most straightforward, "safe" interpretation of the inputs. Clear, direct, expected.',
    'Generate a more abstract or unexpected interpretation. Take a creative risk while staying on-brief.',
    'Generate a version emphasizing negative space and minimalism. Strip away anything non-essential.',
    'Generate a version with a more distinctive, geometric construction. Visible mathematical logic.',
  ];
  return hints[index % hints.length];
}

function getLogoTypeGuidance(logoType: string): string {
  const guides: Record<string, string> = {
    lettermark: `→ 1 to 2 stylized letters from the brand name.
→ Treat letters as geometric forms, not typography.
→ Examples: Vercel's V, Notion's N, Y Combinator's Y.
→ Letters should feel custom-designed, not from a system font.`,
    
    wordmark: `→ The full brand name rendered as styled letterforms.
→ Each letter must be drawn as paths, not text.
→ Custom-feeling spacing, weight, and proportions.
→ Examples: Stripe, Linear, GitHub, Vercel wordmark.`,
    
    icon_mark: `→ A standalone abstract or geometric symbol with no letters.
→ Must be a unique, ownable shape — not a generic icon.
→ Should work as an app icon at 1024x1024 and a 16x16 favicon.
→ Examples: Supabase's bolt, Raycast's diamond, Cursor's circle.`,
    
    combination_mark: `→ Icon symbol on the LEFT, wordmark on the RIGHT.
→ Visually balanced — icon height matches cap-height of wordmark.
→ Consistent stroke weight and visual rhythm between both.`,
    
    monogram: `→ Intertwined or overlapping letters forming a single mark.
→ Treat as one cohesive shape, not separate letters.
→ Examples: Louis Vuitton, Chanel, but in modern tech style.`,
    
    emblem: `→ Symbol contained within a geometric boundary (circle, hex, square).
→ Modern, minimal interpretation — not a vintage badge.
→ Examples: Starbucks (modern), AWS shield, GitLab tanuki.`,
    
    abstract_mark: `→ A non-representational geometric form.
→ Must feel intentional and balanced, not random shapes.
→ Examples: Pepsi globe, Airbnb Bélo, Stripe loop.`,
    
    pictorial_mark: `→ A simplified, stylized representation of a real object related to the brand.
→ Highly minimal and geometric, never illustrative.
→ Examples: Apple, Twitter bird, Slack hashtag.`,
  };
  return guides[logoType] ?? guides.icon_mark;
}

function getStyleGuidance(style: string): string {
  const guides: Record<string, string> = {
    minimal: `→ Maximum whitespace, simplest possible forms.
→ No more than 2-3 visual elements.
→ Refined, premium, intentional negative space.`,
    
    geometric: `→ Based on precise mathematical shapes (circles, triangles, grids).
→ Sharp construction, visible grid logic.
→ Feels engineered, not drawn.`,
    
    bold: `→ Thick strokes, strong filled shapes, high visual weight.
→ High contrast, commands attention.
→ Impactful at small sizes.`,
    
    rounded: `→ Soft corners, friendly curves, approachable feel.
→ Border radius applied consistently.`,
    
    sharp: `→ Acute angles, crisp corners, edgy and modern.
→ Aggressive precision.`,
    
    outlined: `→ Stroke-only construction, no filled shapes.
→ Consistent stroke width throughout.`,
    
    filled: `→ Solid shapes, no strokes (or very minimal strokes).
→ Strong silhouette.`,
    
    gradient: `→ Smooth color transitions between 2-3 colors.
→ Define gradients in <defs> with <linearGradient> or <radialGradient>.`,
    
    duotone: `→ Two distinct flat colors creating depth and overlap.
→ No gradients — clean color blocks.`,
    
    isometric: `→ 3D-like perspective using 30° angles.
→ Geometric depth without realistic shading.`,
    
    monoline: `→ Single continuous line forming the entire mark.
→ Consistent stroke width.`,
    
    futuristic: `→ Tech-forward, slightly abstract, suggests AI/innovation.
→ Often combines sharp angles with subtle curves.`,
  };
  return guides[style] ?? guides.minimal;
}
```

## Recraft Prompt Template

Recraft uses a simpler natural language prompt. It handles the rendering — we just describe what we want.

```typescript
export function buildRecraftPrompt(input: GenerationInput): string {
  const styleDesc = getRecraftStyleDescriptor(input.style);
  const typeDesc = getRecraftTypeDescriptor(input.logoType, input.appName);
  
  return `Professional ${input.style} logo for "${input.appName}", a ${input.description}.

${typeDesc}

Style: ${styleDesc}. Clean geometric shapes, modern tech aesthetic similar to Linear, Vercel, Stripe, Supabase. Production-ready brand mark.

Color palette: primary ${input.primaryColor}${input.secondaryColor ? `, secondary ${input.secondaryColor}` : ''}${input.accentColor ? `, accent ${input.accentColor}` : ''}.

Transparent background. No text labels. No mockup context. No decorative elements outside the mark itself. Centered composition. Vector-clean lines. Scalable design that works at favicon size and app icon size.

Negative prompts: no lightbulbs, no gears, no generic swooshes, no clipart style, no 3D effects, no shadows, no realistic rendering, no photographic elements, no skeuomorphism.`;
}

function getRecraftTypeDescriptor(logoType: string, appName: string): string {
  const initial = appName.charAt(0).toUpperCase();
  
  const descriptors: Record<string, string> = {
    lettermark: `Custom letterform of the letter "${initial}" as a geometric mark.`,
    wordmark: `The text "${appName}" rendered as a custom modern logotype.`,
    icon_mark: `Abstract geometric symbol, no text. Standalone iconic mark.`,
    combination_mark: `Geometric icon mark on the left with "${appName}" wordmark on the right.`,
    monogram: `Intertwined monogram formed from the letters of "${appName}".`,
    emblem: `Modern minimal emblem with geometric boundary containing a symbol.`,
    abstract_mark: `Pure abstract geometric form, non-representational.`,
    pictorial_mark: `Simplified geometric representation of a recognizable object.`,
  };
  return descriptors[logoType] ?? descriptors.icon_mark;
}

function getRecraftStyleDescriptor(style: string): string {
  const descriptors: Record<string, string> = {
    minimal: 'Ultra-minimal with maximum whitespace',
    geometric: 'Precise geometric construction with visible mathematical logic',
    bold: 'Bold thick strokes with strong visual weight',
    rounded: 'Soft rounded corners, friendly approachable feel',
    sharp: 'Sharp angles and crisp corners, modern and edgy',
    outlined: 'Outline-only stroke design, no filled shapes',
    filled: 'Solid filled shapes with strong silhouette',
    gradient: 'Smooth color gradients with depth',
    duotone: 'Two-color flat design with clean color blocks',
    isometric: 'Isometric 3D perspective with 30-degree angles',
    monoline: 'Single continuous line forming the entire mark',
    futuristic: 'Futuristic tech-forward design with geometric precision',
  };
  return descriptors[style] ?? descriptors.minimal;
}
```

## Prompt Engineering Notes

### Why parallel generation for Claude

Claude generates one SVG at a time, but we want 4 variations. Running them in parallel (with different variation hints) gets us diversity AND speed (~15s total instead of 60s sequential).

### Why Recraft handles N variations natively

Recraft's API accepts `n: 4` and returns 4 outputs from one prompt. The trade-off: less variation control per output (they're all variations of the same prompt rather than 4 distinct prompts).

### Iteration prompts (V1.5)

For "refine" features (regenerate with changes), build follow-up prompts:

```typescript
export function buildRefinementPrompt(
  originalSvg: string,
  refinement: { type: 'recolor' | 'simplify' | 'bolder' | 'different_shape'; details?: string }
): string {
  // Returns a prompt that takes the original SVG and asks for a tweaked version
}
```

## Testing Prompts

Use `/scripts/test-generation.ts` (see AI_PROVIDERS doc) with diverse test cases:

```typescript
const testCases = [
  { appName: 'Nexus', logoType: 'lettermark', style: 'geometric', primaryColor: '#6366f1' },
  { appName: 'Forge', logoType: 'wordmark', style: 'bold', primaryColor: '#0f172a' },
  { appName: 'Vault', logoType: 'combination_mark', style: 'minimal', primaryColor: '#10b981' },
  { appName: 'Pulse', logoType: 'monogram', style: 'sharp', primaryColor: '#dc2626' },
  // ... more
];
```

Run, render outputs in browser, evaluate quality.

## Prompt Versioning

Store prompt version in the `generations` table for tracking:

```typescript
// When generating
await db.insert(generations).values({
  // ...
  providerModel: `${provider}/${promptVersion}`, // e.g. 'claude/v1.2'
});
```

Bump version when prompts change significantly. Enables comparing output quality across prompt iterations.
