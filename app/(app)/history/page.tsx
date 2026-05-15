import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth-helpers';

export const metadata: Metadata = {
  title: 'History — iqkon',
};

export default async function HistoryPage() {
  await requireUser();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 mb-10">
        History
      </h1>
      <div className="rounded-xl border border-dashed border-zinc-200 py-24 text-center">
        <p className="text-sm text-zinc-400">No generations yet.</p>
        <a href="/generate" className="mt-3 inline-block text-sm font-medium text-[#4f46e5] hover:underline">
          Make your first logo →
        </a>
      </div>
    </div>
  );
}
