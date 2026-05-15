'use server';

import { requireUser } from '@/lib/auth-helpers';
import { deductCredits, refundCredits } from '@/lib/credits';
import { checkGenerationRateLimit } from '@/lib/rate-limit';
import { generateLogos } from '@/lib/ai/generator';
import { uploadSvg } from '@/lib/supabase';
import { db } from '@/lib/db/client';
import { generations } from '@/lib/db/schema';
import type { GenerationInput } from '@/lib/ai/providers/types';

export type GenerateActionResult =
  | { ok: true; generationId: string; variations: Array<{ id: string; svgPublicUrl: string }> }
  | { ok: false; error: string };

const CREDIT_COST = 1;

export async function generateAction(input: GenerationInput): Promise<GenerateActionResult> {
  const user = await requireUser();

  const { allowed } = await checkGenerationRateLimit(user.id);
  if (!allowed) {
    return { ok: false, error: 'Rate limit reached — maximum 10 generations per hour.' };
  }

  const deduction = await deductCredits(user.id, CREDIT_COST, 'generation');
  if (!deduction.ok) {
    return { ok: false, error: 'Insufficient credits. Please top up to continue.' };
  }

  try {
    const start = Date.now();
    const result = await generateLogos(input, { provider: 'recraft', variationCount: 4 });

    const generationId = crypto.randomUUID();
    const variations = await Promise.all(
      result.svgs.map(async (svg, i) => {
        const varId = `v${i + 1}`;
        const path = `${user.id}/${generationId}/${varId}.svg`;
        const publicUrl = await uploadSvg(path, svg);
        return { id: varId, svgStoragePath: path, svgPublicUrl: publicUrl };
      })
    );

    await db.insert(generations).values({
      id: generationId,
      userId: user.id,
      appName: input.appName,
      description: input.description ?? null,
      category: input.category ?? null,
      logoType: input.logoType,
      style: input.style,
      primaryColor: input.primaryColor,
      secondaryColor: input.secondaryColor ?? null,
      accentColor: input.accentColor ?? null,
      provider: result.provider,
      providerModel: `${result.provider}/v4-vector`,
      variations,
      creditsUsed: CREDIT_COST,
      generationDurationMs: Date.now() - start,
      status: 'completed',
    });

    return {
      ok: true,
      generationId,
      variations: variations.map((v) => ({ id: v.id, svgPublicUrl: v.svgPublicUrl })),
    };
  } catch (err) {
    await refundCredits(user.id, CREDIT_COST, 'generation_failed');
    console.error('Generation failed:', err);
    return {
      ok: false,
      error: 'Generation failed. Your credit has been refunded. Please try again.',
    };
  }
}
