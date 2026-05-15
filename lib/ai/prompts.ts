import type { GenerationInput } from './providers/types';

export function buildClaudePrompt(input: GenerationInput, variationIndex: number): string {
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
- Maximum 40 total SVG elements — prioritize simplicity
- All paths must be optimized (no redundant points)
- All shapes must be properly closed
- Stroke widths in multiples of 0.5 (e.g., 1, 1.5, 2, 2.5)
- Decimal precision: maximum 2 decimal places
- Round numbers preferred when possible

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
→ Modern tech style — geometric and precise.`,

    emblem: `→ Symbol contained within a geometric boundary (circle, hex, square).
→ Modern, minimal interpretation — not a vintage badge.`,

    abstract_mark: `→ A non-representational geometric form.
→ Must feel intentional and balanced, not random shapes.`,

    pictorial_mark: `→ A simplified, stylized representation of a real object related to the brand.
→ Highly minimal and geometric, never illustrative.`,
  };
  return guides[logoType] ?? guides.icon_mark;
}

function getStyleGuidance(style: string): string {
  const guides: Record<string, string> = {
    minimal: `→ Maximum whitespace, simplest possible forms.\n→ No more than 2-3 visual elements.\n→ Refined, premium, intentional negative space.`,
    geometric: `→ Based on precise mathematical shapes (circles, triangles, grids).\n→ Sharp construction, visible grid logic.\n→ Feels engineered, not drawn.`,
    bold: `→ Thick strokes, strong filled shapes, high visual weight.\n→ High contrast, commands attention.\n→ Impactful at small sizes.`,
    rounded: `→ Soft corners, friendly curves, approachable feel.\n→ Border radius applied consistently.`,
    sharp: `→ Acute angles, crisp corners, edgy and modern.\n→ Aggressive precision.`,
    outlined: `→ Stroke-only construction, no filled shapes.\n→ Consistent stroke width throughout.`,
    filled: `→ Solid shapes, no strokes (or very minimal strokes).\n→ Strong silhouette.`,
    gradient: `→ Smooth color transitions between 2-3 colors.\n→ Define gradients in <defs> with <linearGradient> or <radialGradient>.`,
    duotone: `→ Two distinct flat colors creating depth and overlap.\n→ No gradients — clean color blocks.`,
    isometric: `→ 3D-like perspective using 30° angles.\n→ Geometric depth without realistic shading.`,
    monoline: `→ Single continuous line forming the entire mark.\n→ Consistent stroke width.`,
    futuristic: `→ Tech-forward, slightly abstract, suggests AI/innovation.\n→ Often combines sharp angles with subtle curves.`,
  };
  return guides[style] ?? guides.minimal;
}

export function buildRecraftPrompt(input: GenerationInput): string {
  const colors = [input.primaryColor, input.secondaryColor, input.accentColor]
    .filter(Boolean)
    .join(' and ');

  return `${getTypePrompt(input.logoType, input.appName, input.description)}

VISUAL STYLE: ${getStylePrompt(input.style)}

COMPLEXITY RULE: Maximum 3 to 5 geometric shapes total. Simple enough to be instantly recognizable at 20×20 pixels. Every shape must serve a purpose — remove anything decorative.

COLOR: Use only ${colors}. Transparent background. Do not introduce any other colors.

COMPOSITION: Perfectly centered isolated mark. 20% padding on all sides. Single focal element, no competing shapes around it.

BRAND CONTEXT: Tech product for developers. Aesthetic reference: Linear, Vercel, Stripe, Supabase — precise, modern, trustworthy.

DO NOT include: text of any kind, drop shadows, gradients (unless gradient style is requested), glow effects, 3D shading, decorative frames or borders, circular text paths, badge ribbons, gear/cog shapes, lightbulbs, circuit board patterns, generic swooshes, lens flares, sparkles, stock icon aesthetics, clipart style, ornamental detail, background shapes or fills.`;
}

function getTypePrompt(logoType: string, appName: string, description: string): string {
  const initial = appName.charAt(0).toUpperCase();
  const types: Record<string, string> = {
    lettermark:
      `Single geometric letterform — the letter "${initial}" — designed as a custom abstract shape, not a font. ` +
      `Treat the letter as pure geometry: angular strokes, intentional negative space, no serifs. ` +
      `Brand: "${appName}", ${description}.`,

    wordmark:
      `The word "${appName}" as a clean, custom logotype. ` +
      `Modern sans-serif letter shapes, tight tracking, consistent stroke weight. ` +
      `Brand context: ${description}.`,

    icon_mark:
      `A single abstract geometric symbol representing "${appName}" — ${description}. ` +
      `No letters. A standalone icon that works as a favicon and an app icon. ` +
      `Unique, ownable shape — not a generic icon library symbol.`,

    combination_mark:
      `Icon mark on the left, the word "${appName}" as a logotype on the right. ` +
      `Icon and text aligned to the same optical center line. ` +
      `Brand: ${description}.`,

    monogram:
      `Monogram built from the initials of "${appName}". Letters overlapping or interlocked into one unified geometric shape. ` +
      `Reads as a single mark, not separate letters. Brand: ${description}.`,

    emblem:
      `A single minimal symbol for "${appName}" contained inside a geometric boundary — circle, hexagon, or square. ` +
      `Modern interpretation, not a vintage badge. The inner symbol should be simple and bold. ` +
      `Brand: ${description}.`,

    abstract_mark:
      `A non-representational geometric form for "${appName}" — ${description}. ` +
      `Pure shape: built from 2–4 polygons or curved segments. ` +
      `Feels intentional and balanced, not randomly generated.`,

    pictorial_mark:
      `A highly simplified, geometric illustration of a real object that relates to "${appName}" — ${description}. ` +
      `Reduced to essential silhouette only, like a well-designed icon. No decorative detail.`,
  };
  return types[logoType] ?? types.icon_mark;
}

function getStylePrompt(style: string): string {
  const styles: Record<string, string> = {
    minimal:
      'Extreme restraint. One or two shapes maximum. 70% negative space. ' +
      'If a shape can be removed without losing the idea, remove it. Quiet, confident, expensive-feeling.',

    geometric:
      'Built entirely from perfect geometric primitives: circles, squares, equilateral triangles, regular polygons. ' +
      'Compass-and-ruler construction. Mathematical precision. Looks engineered, not drawn by hand.',

    bold:
      'Heavy, high-contrast filled shapes. Thick strokes if outlines are used. ' +
      'Strong visual weight that reads instantly at any size. High ink density.',

    rounded:
      'All corners heavily rounded — large border radii, pill shapes, soft circles. ' +
      'Friendly and approachable. No sharp angles anywhere.',

    sharp:
      'Razor-sharp triangular forms and acute angles — under 45 degrees where possible. ' +
      'Diagonal slices, pointed tips, knife-like edges. Zero rounded corners. Zero curves. ' +
      'Every edge terminates in a point or a perfectly straight line.',

    outlined:
      'Stroke-only construction — no filled areas at all. ' +
      'Single consistent stroke weight throughout. The shape is defined entirely by its outline.',

    filled:
      'Completely solid filled shapes with no visible stroke. ' +
      'Strong clean silhouette. The shape reads as a flat color block.',

    gradient:
      'Smooth linear gradient from the primary color to the secondary color across the main shape. ' +
      'The gradient should feel intentional and directional, not decorative.',

    duotone:
      'Exactly two flat colors — no gradients, no shading, no tints. ' +
      'The two colors interact to create depth through overlap or adjacency.',

    isometric:
      'Three-dimensional geometric form rendered in isometric projection — 30-degree axes. ' +
      'Flat-shaded faces using two or three tones of the primary color. No perspective distortion.',

    monoline:
      'A single continuous line of perfectly even weight forms the entire mark. ' +
      'The line never changes thickness. Feels hand-drawn but geometrically precise.',

    futuristic:
      'Angular, asymmetric geometry that suggests motion or intelligence. ' +
      'Clean tech aesthetic: think circuit traces, satellite components, precision engineering. ' +
      'Sharp but not aggressive. Sophisticated, not sci-fi.',
  };
  return styles[style] ?? styles.minimal;
}
