import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth-helpers';
import { getBalance } from '@/lib/credits';
import { db } from '@/lib/db/client';
import { transactions } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { CREDIT_PACKS } from '@/lib/polar';
import { CreditPackCard } from './credit-pack-card';
import { formatDate } from '@/lib/date';

export const metadata: Metadata = { title: 'Billing — iqkon' };

export default async function BillingPage() {
  const user = await requireUser();
  const [balance, txHistory] = await Promise.all([
    getBalance(user.id),
    db.query.transactions.findMany({
      where: eq(transactions.userId, user.id),
      orderBy: desc(transactions.createdAt),
      limit: 10,
    }),
  ]);

  const packs = Object.values(CREDIT_PACKS);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full space-y-12">

      {/* Balance header */}
      <div className="flex items-end justify-between pb-8 border-b border-border">
        <div>
          <h1 className="text-lg font-semibold text-foreground tracking-tight">Credits</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Used for logo generation — exports are always free</p>
        </div>
        <div className="text-right">
          <p className="text-4xl font-bold text-foreground tabular-nums tracking-tight leading-none">{balance}</p>
          <p className="text-xs text-muted-foreground mt-1.5">remaining</p>
        </div>
      </div>

      {/* Packs — asymmetric grid, Builder is the anchor */}
      <div>
        {/* Mobile: stacked. Desktop: asymmetric 4-col where Builder is wider */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1.35fr_1fr_1fr] gap-3 items-stretch">
          {packs.map((pack) => (
            <CreditPackCard key={pack.id} pack={pack} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground/60 mt-4">
          Credits never expire · 1 credit = 1 generation (4 variations) · Export included free
        </p>
      </div>

      {/* Transaction history */}
      {txHistory.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-foreground/70 mb-3">Purchase history</h2>
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Date</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-2.5">Pack</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-2.5">Credits</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-2.5">Amount</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {txHistory.map((tx) => (
                  <tr key={tx.id} className="bg-card">
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(tx.createdAt)}</td>
                    <td className="px-4 py-3 text-foreground capitalize text-xs">{tx.productId}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground tabular-nums text-xs">+{tx.creditsAdded}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground tabular-nums text-xs">
                      ${(tx.amountPaidCents / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        tx.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : tx.status === 'refunded'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-secondary text-muted-foreground'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
