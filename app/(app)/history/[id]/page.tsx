import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth-helpers';
import { db } from '@/lib/db/client';
import { generations } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { formatDate } from '@/lib/date';
import { GenerationDetail } from './generation-detail';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const gen = await db.query.generations.findFirst({
    where: eq(generations.id, id),
  });
  return { title: gen ? `${gen.appName} — iqkon` : 'Generation — iqkon' };
}

export default async function GenerationDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await requireUser();

  const gen = await db.query.generations.findFirst({
    where: and(eq(generations.id, id), eq(generations.userId, user.id)),
  });

  if (!gen) notFound();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <Link
            href="/history"
            className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors mb-2 inline-flex items-center gap-1"
          >
            ← History
          </Link>
          <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">{gen.appName}</h1>
          {gen.description && (
            <p className="text-sm text-zinc-500 mt-0.5">{gen.description}</p>
          )}
        </div>
        <span className="text-xs text-zinc-400 shrink-0 pt-6">{formatDate(gen.createdAt)}</span>
      </div>

      {/* Inputs summary */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Pill label={gen.style} />
        <Pill label={gen.logoType.replace(/_/g, ' ')} />
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-zinc-200 bg-white">
          <span
            className="w-3 h-3 rounded-full border border-zinc-200 shrink-0"
            style={{ backgroundColor: gen.primaryColor }}
          />
          <span className="text-xs text-zinc-600 font-mono">{gen.primaryColor}</span>
        </div>
        {gen.secondaryColor && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-zinc-200 bg-white">
            <span
              className="w-3 h-3 rounded-full border border-zinc-200 shrink-0"
              style={{ backgroundColor: gen.secondaryColor }}
            />
            <span className="text-xs text-zinc-600 font-mono">{gen.secondaryColor}</span>
          </div>
        )}
        <Pill label={`${gen.creditsUsed} credit${gen.creditsUsed !== 1 ? 's' : ''}`} muted />
        {gen.generationDurationMs && (
          <Pill label={`${(gen.generationDurationMs / 1000).toFixed(1)}s`} muted />
        )}
      </div>

      {/* Variations grid + actions */}
      <GenerationDetail
        generationId={gen.id}
        appName={gen.appName}
        variations={gen.variations}
        selectedVariationId={gen.selectedVariationId}
        primaryColor={gen.primaryColor}
        style={gen.style}
        logoType={gen.logoType}
      />
    </div>
  );
}

function Pill({ label, muted }: { label: string; muted?: boolean }) {
  return (
    <span className={`px-2.5 py-1 rounded-full border text-xs capitalize ${
      muted
        ? 'border-zinc-100 bg-zinc-50 text-zinc-400'
        : 'border-zinc-200 bg-white text-zinc-600'
    }`}>
      {label}
    </span>
  );
}
