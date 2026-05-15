import Anthropic from '@anthropic-ai/sdk';
import { buildClaudePrompt } from '../prompts';
import { sanitizeSvg, validateSvg } from '../sanitize';
import type { AIProvider, GenerationInput, GenerationResult } from './types';

export class GenerationError extends Error {
  constructor(
    message: string,
    public readonly provider: 'claude' | 'recraft',
    public readonly retryable: boolean,
    public readonly originalError?: unknown
  ) {
    super(message);
    this.name = 'GenerationError';
  }
}

export class ClaudeProvider implements AIProvider {
  readonly name = 'claude' as const;
  private readonly client: Anthropic;
  private readonly model = 'claude-sonnet-4-5';

  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  async generate(input: GenerationInput, variationCount: number): Promise<GenerationResult> {
    const start = Date.now();

    const results = await Promise.all(
      Array.from({ length: variationCount }, (_, i) => this.generateOne(input, i))
    );

    return {
      svgs: results,
      provider: 'claude',
      model: this.model,
      durationMs: Date.now() - start,
    };
  }

  private async generateOne(input: GenerationInput, variationIndex: number): Promise<string> {
    const prompt = buildClaudePrompt(input, variationIndex);

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await this.client.messages.create({
          model: this.model,
          max_tokens: 4096,
          messages: [{ role: 'user', content: prompt }],
        });

        const textBlock = response.content.find((b) => b.type === 'text');
        if (!textBlock || textBlock.type !== 'text') {
          throw new GenerationError('No text content in response', 'claude', false);
        }

        const svg = extractSvg(textBlock.text);
        if (!svg) {
          throw new GenerationError('Response did not contain valid SVG', 'claude', true);
        }

        const clean = sanitizeSvg(svg);
        const validation = validateSvg(clean);
        if (!validation.valid) {
          throw new GenerationError(`Invalid SVG: ${validation.reason}`, 'claude', true);
        }

        return clean;
      } catch (err) {
        lastError = err;
        if (err instanceof GenerationError && !err.retryable) throw err;
        if (attempt < 2) await sleep(1000 * (attempt + 1));
      }
    }

    throw new GenerationError(
      `Failed after 3 attempts: ${String(lastError)}`,
      'claude',
      false,
      lastError
    );
  }
}

function extractSvg(text: string): string | null {
  const cleaned = text
    .replace(/^```(?:svg|xml|html)?\n?/i, '')
    .replace(/\n?```\s*$/i, '')
    .trim();

  const match = cleaned.match(/<svg[\s\S]*?<\/svg>/i);
  return match ? match[0] : null;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
