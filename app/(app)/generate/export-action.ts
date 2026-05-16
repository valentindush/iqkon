'use server';

import { requireUser } from '@/lib/auth-helpers';
import { db } from '@/lib/db/client';
import { generations, exports as exportsTable } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { fetchFromStorage, uploadToStorage, getSignedUrl } from '@/lib/supabase';
import { exportLogoZip, type Platform } from '@/lib/export';

export type ExportActionResult =
  | { ok: true; downloadUrl: string; filename: string }
  | { ok: false; error: string };

export async function exportAction(
  generationId: string,
  variationId: string,
  platforms: Platform[] = ['ios', 'android', 'web', 'windows'],
  svgOverride?: string
): Promise<ExportActionResult> {
  const user = await requireUser();

  const gen = await db.query.generations.findFirst({
    where: and(eq(generations.id, generationId), eq(generations.userId, user.id)),
  });
  if (!gen) return { ok: false, error: 'Generation not found.' };

  const variation = gen.variations.find((v) => v.id === variationId);
  if (!variation) return { ok: false, error: 'Variation not found.' };

  try {
    const svg = svgOverride ?? await fetchFromStorage(variation.svgStoragePath);

    const zipBuffer = await exportLogoZip({
      svg,
      primaryColor: gen.primaryColor,
      appName: gen.appName,
      platforms,
    });

    const zipPath = `${user.id}/${generationId}-${variationId}-${Date.now()}.zip`;
    await uploadToStorage('private', zipPath, zipBuffer, 'application/zip');

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.insert(exportsTable).values({
      userId: user.id,
      generationId,
      variationId,
      zipStoragePath: zipPath,
      zipSizeBytes: zipBuffer.length,
      platformsIncluded: platforms,
      expiresAt,
    });

    const downloadUrl = await getSignedUrl('private', zipPath, 60 * 60);
    const filename = `${gen.appName.toLowerCase().replace(/\s+/g, '-')}-icons.zip`;

    return { ok: true, downloadUrl, filename };
  } catch (err) {
    console.error('Export failed:', err);
    return { ok: false, error: 'Export failed. Please try again.' };
  }
}
