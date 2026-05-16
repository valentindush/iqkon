'use server';

import { requireUser } from '@/lib/auth-helpers';
import { db } from '@/lib/db/client';
import { generations } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { fetchFromStorage } from '@/lib/supabase';

export type FetchSvgResult =
  | { ok: true; svgString: string }
  | { ok: false; error: string };

export async function fetchSvgAction(
  generationId: string,
  variationId: string
): Promise<FetchSvgResult> {
  const user = await requireUser();

  const gen = await db.query.generations.findFirst({
    where: and(eq(generations.id, generationId), eq(generations.userId, user.id)),
  });
  if (!gen) return { ok: false, error: 'Generation not found.' };

  const variation = gen.variations.find((v) => v.id === variationId);
  if (!variation) return { ok: false, error: 'Variation not found.' };

  try {
    const svgString = await fetchFromStorage(variation.svgStoragePath);
    return { ok: true, svgString };
  } catch {
    return { ok: false, error: 'Failed to load SVG.' };
  }
}
