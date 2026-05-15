import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth-helpers';
import { getBalance } from '@/lib/credits';

export const metadata: Metadata = {
  title: 'Generate — iqkon',
};

export default async function GeneratePage() {
  const user = await requireUser();
  const balance = await getBalance(user.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full">
      <div className="space-y-1.5 mb-10">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
          Generate logo
        </h1>
        <p className="text-sm text-zinc-500">
          {balance > 0
            ? `${balance} credit${balance !== 1 ? 's' : ''} remaining`
            : 'You have no credits — buy a pack to continue'}
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-400">
        Generator form coming in M2
      </div>
    </div>
  );
}
