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

  if (pack.popular) {
    return (
      <div className="relative flex flex-col rounded-2xl bg-[#064e3b] p-7 overflow-hidden">
        {/* Subtle texture overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '20px 20px' }}
        />

        <div className="relative flex-1 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-1">Most popular</p>
              <p className="text-xl font-bold text-white">{pack.label}</p>
            </div>
            <span className="text-xs text-emerald-400/70 font-mono tabular-nums pt-1">${perCredit}/gen</span>
          </div>

          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-6xl font-bold text-white tabular-nums tracking-tight">${pack.priceUsd}</span>
            </div>
            <p className="text-emerald-300/80 text-sm mt-1">{pack.credits} generations included</p>
          </div>
        </div>

        <button
          onClick={handleBuy}
          disabled={loading}
          className="relative mt-8 w-full h-11 rounded-xl bg-white text-[#064e3b] text-sm font-semibold transition-all hover:bg-emerald-50 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Redirecting…' : `Get ${pack.credits} credits`}
        </button>
      </div>
    );
  }

  return (
    <div className={cn(
      'flex flex-col rounded-2xl border bg-card p-5 transition-colors',
      'border-border hover:border-[#059669]/40'
    )}>
      <div className="flex-1 space-y-3">
        <p className="text-sm font-semibold text-foreground">{pack.label}</p>

        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-foreground tabular-nums">${pack.priceUsd}</span>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">{pack.credits} generations</p>
          <p className="text-[11px] text-muted-foreground/60">${perCredit} per generation</p>
        </div>
      </div>

      <button
        onClick={handleBuy}
        disabled={loading}
        className="mt-5 w-full h-9 rounded-lg bg-foreground hover:opacity-80 text-background text-xs font-medium transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? 'Redirecting…' : 'Buy'}
      </button>
    </div>
  );
}
