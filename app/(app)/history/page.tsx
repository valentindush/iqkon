import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth-helpers';
import { db } from '@/lib/db/client';
import { generations } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { formatDistanceToNow } from '@/lib/date';

export const metadata: Metadata = { title: 'History — iqkon' };

export default async function HistoryPage() {
  const user = await requireUser();

  const items = await db.query.generations.findMany({
    where: eq(generations.userId, user.id),
    orderBy: desc(generations.createdAt),
    limit: 48,
  });

  if (items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full">
        <h1 className="text-lg font-semibold text-zinc-900 tracking-tight mb-10">History</h1>
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 py-24 gap-3">
          <div className="w-10 h-10 rounded-xl border-2 border-dashed border-zinc-200 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-zinc-300">
              <rect x="2" y="2" width="5" height="5" rx="1" fill="currentColor" opacity=".5"/>
              <rect x="9" y="2" width="5" height="5" rx="1" fill="currentColor"/>
              <rect x="2" y="9" width="5" height="5" rx="1" fill="currentColor"/>
              <rect x="9" y="9" width="5" height="5" rx="1" fill="currentColor" opacity=".5"/>
            </svg>
          </div>
          <p className="text-sm text-zinc-400">No generations yet</p>
          <Link
            href="/generate"
            className="text-sm font-medium text-[#4f46e5] hover:underline underline-offset-2"
          >
            Make your first logo →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">History</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{items.length} generation{items.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/generate"
          className="text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors border border-zinc-200 rounded-md px-3 py-1.5 hover:border-zinc-300"
        >
          + New generation
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((gen) => {
          const preview = gen.variations?.[0];
          return (
            <Link
              key={gen.id}
              href={`/history/${gen.id}`}
              className="group flex flex-col gap-2.5"
            >
              <div className="relative aspect-square rounded-xl border border-zinc-200 bg-white p-4 overflow-hidden transition-all group-hover:border-zinc-300 group-hover:shadow-sm">
                {preview?.svgPublicUrl ? (
                  <img
                    src={preview.svgPublicUrl}
                    alt={gen.appName}
                    className="w-full h-full object-contain"
                    draggable={false}
                  />
                ) : (
                  <div className="w-full h-full rounded-lg bg-zinc-100" />
                )}
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/2 rounded-xl transition-colors" />
              </div>
              <div className="px-0.5">
                <p className="text-sm font-medium text-zinc-900 truncate leading-tight">{gen.appName}</p>
                <p className="text-xs text-zinc-400 mt-0.5 capitalize">
                  {gen.style} · {gen.logoType.replace(/_/g, ' ')} · {formatDistanceToNow(gen.createdAt)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
