import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth-helpers';
import { getBalance } from '@/lib/credits';

export const metadata: Metadata = { title: 'Payment successful — iqkon' };

interface Props {
  searchParams: Promise<{ checkout_id?: string }>;
}

export default async function BillingSuccessPage({ searchParams }: Props) {
  const { checkout_id } = await searchParams;
  if (!checkout_id) redirect('/billing');

  const user = await requireUser();
  const balance = await getBalance(user.id);

  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-6">
      <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-emerald-600">
          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">Payment successful</h1>
        <p className="text-sm text-zinc-500">
          Your credits are being added to your account. This usually takes a few seconds.
        </p>
      </div>

      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white">
        <span className="w-2 h-2 rounded-full bg-[#4f46e5]" />
        <span className="text-sm font-medium text-zinc-700 tabular-nums">
          {balance} credit{balance !== 1 ? 's' : ''} available
        </span>
      </div>

      <p className="text-xs text-zinc-400">
        If your balance looks off, wait a moment and refresh — credits arrive via webhook.
      </p>

      <Link
        href="/generate"
        className="inline-flex items-center justify-center h-10 px-6 rounded-lg bg-[#0c0c0e] hover:bg-zinc-800 text-white text-sm font-medium transition-colors"
      >
        Start generating →
      </Link>
    </div>
  );
}
