'use server';

import { requireUser } from '@/lib/auth-helpers';
import { deductCredits, refundCredits } from '@/lib/credits';
import { generateLogos } from '@/lib/ai/generator';
import { uploadSvg } from '@/lib/supabase';
import { db } from '@/lib/db/client';
import { generations } from '@/lib/db/schema';
import type { GenerationInput } from '@/lib/ai/providers/types';

export type GenerateActionInput = GenerationInput & { quality?: 'standard' | 'pro' };

export type GenerateActionResult =
  | { ok: true; generationId: string; variations: Array<{ id: string; svgPublicUrl: string }> }
  | { ok: false; error: string };

export async function generateAction(input: GenerateActionInput): Promise<GenerateActionResult> {
  const user = await requireUser();

  const quality = input.quality ?? 'standard';
  const provider = quality === 'pro' ? 'recraft' : 'claude';
  const creditCost = quality === 'pro' ? 3 : 1;

  // Deduct credits before generating
  const deduction = await deductCredits(user.id, creditCost, 'generation');
  if (!deduction.ok) {
    return { ok: false, error: 'Insufficient credits. Please top up to continue.' };
  }

  try {
    const start = Date.now();
    const result = await generateLogos(input, { provider, variationCount: 4 });

    // Upload each SVG to Supabase Storage
    const generationId = crypto.randomUUID();
    const variations = await Promise.all(
      result.svgs.map(async (svg, i) => {
        const varId = `v${i + 1}`;
        const path = `${user.id}/${generationId}/${varId}.svg`;
        const publicUrl = await uploadSvg(path, svg);
        return { id: varId, svgStoragePath: path, svgPublicUrl: publicUrl };
      })
    );

    // Persist generation record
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
      providerModel: `${result.provider}/v1`,
      variations,
      creditsUsed: creditCost,
      generationDurationMs: Date.now() - start,
      status: 'completed',
    });

    return {
      ok: true,
      generationId,
      variations: variations.map((v) => ({ id: v.id, svgPublicUrl: v.svgPublicUrl })),
    };
  } catch (err) {
    // Refund on failure
    await refundCredits(user.id, creditCost, 'generation_failed');
    console.error('Generation failed:', err);
    return {
      ok: false,
      error: 'Generation failed. Your credit has been refunded. Please try again.',
    };
  }
}
