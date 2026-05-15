import { buildRecraftPrompt } from '../prompts';
import { sanitizeSvg } from '../sanitize';
import type { AIProvider, GenerationInput, GenerationResult } from './types';

export class RecraftProvider implements AIProvider {
  readonly name = 'recraft' as const;
  private readonly apiUrl = 'https://external.api.recraft.ai/v1/images/generations';
  // recraftv4_vector = native SVG output; styles not supported on V4
  private readonly model = 'recraftv4_vector';

  async generate(input: GenerationInput, variationCount: number): Promise<GenerationResult> {
    const start = Date.now();
    const prompt = buildRecraftPrompt(input);
    // V4 Vector caps at 6 images per request
    const n = Math.min(variationCount, 6);

    const colors = [
      ...(input.primaryColor ? [hexToRgb(input.primaryColor)] : []),
      ...(input.secondaryColor ? [hexToRgb(input.secondaryColor)] : []),
      ...(input.accentColor ? [hexToRgb(input.accentColor)] : []),
    ];

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RECRAFT_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        model: this.model,
        n,
        response_format: 'url',
        // style is not supported on V4 models — omit entirely
        ...(colors.length > 0 ? { controls: { colors } } : {}),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Recraft API error ${response.status}: ${errorText}`);
    }

    const data = (await response.json()) as { data: Array<{ url: string }> };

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
}

function hexToRgb(hex: string): { rgb: [number, number, number] } {
  const cleaned = hex.replace('#', '');
  return {
    rgb: [
      parseInt(cleaned.slice(0, 2), 16),
      parseInt(cleaned.slice(2, 4), 16),
      parseInt(cleaned.slice(4, 6), 16),
    ],
  };
}
