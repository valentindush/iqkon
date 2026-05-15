'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createCheckoutAction } from './actions';
import { cn } from '@/lib/utils';
import type { CreditPackId } from '@/lib/polar';

type Pack = {
  id: string;
  credits: number;
  priceUsd: number;
  label: string;
  description: string;
  popular: boolean;
};

export function CreditPackCard({ pack }: { pack: Pack }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleBuy() {
    setLoading(true);
    try {
      const { url } = await createCheckoutAction(pack.id as CreditPackId);
      router.push(url);
    } catch {
      toast.error('Could not start checkout. Please try again.');
      setLoading(false);
    }
  }

  const perCredit = (pack.priceUsd / pack.credits).toFixed(2);

  return (
    <div className={cn(
      'relative flex flex-col rounded-xl border bg-white p-5 transition-all',
      pack.popular
        ? 'border-[#059669] shadow-[0_0_0_1px_rgba(5,150,105,0.3)]'
        : 'border-zinc-200 hover:border-zinc-300'
    )}>
      {pack.popular && (
        <span className="absolute -top-2.5 left-4 px-2.5 py-0.5 rounded-full bg-[#059669] text-white text-[10px] font-semibold tracking-wide">
          MOST POPULAR
        </span>
      )}

      <div className="flex-1 space-y-3">
        <div>
          <p className="text-sm font-semibold text-zinc-900">{pack.label}</p>
          <p className="text-xs text-zinc-500 mt-0.5">{pack.description}</p>
        </div>

        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-zinc-900 tabular-nums">${pack.priceUsd}</span>
          <span className="text-xs text-zinc-400">USD</span>
        </div>

        <p className="text-[11px] text-zinc-400">${perCredit} per generation</p>
      </div>

      <button
        onClick={handleBuy}
        disabled={loading}
        className={cn(
          'mt-5 w-full h-9 rounded-lg text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-50',
          pack.popular
            ? 'bg-[#059669] hover:bg-emerald-700 text-white'
            : 'bg-zinc-900 hover:bg-zinc-700 text-white'
        )}
      >
        {loading ? 'Redirecting…' : 'Buy'}
      </button>
    </div>
  );
}
