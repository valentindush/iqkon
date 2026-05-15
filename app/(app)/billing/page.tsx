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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full space-y-10">

      {/* Balance */}
      <div className="flex items-end justify-between border-b border-zinc-100 pb-8">
        <div>
          <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">Billing</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Credits are used for logo generation</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-zinc-900 tabular-nums tracking-tight">{balance}</p>
          <p className="text-xs text-zinc-400 mt-0.5">credits remaining</p>
        </div>
      </div>

      {/* Packs */}
      <div>
        <h2 className="text-sm font-medium text-zinc-700 mb-4">Buy credits</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.values(CREDIT_PACKS)).map((pack) => (
            <CreditPackCard key={pack.id} pack={pack} />
          ))}
        </div>
        <p className="text-xs text-zinc-400 mt-3">
          Credits never expire. Export is always free — only generation uses credits.
        </p>
      </div>

      {/* Transaction history */}
      {txHistory.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-zinc-700 mb-3">Recent purchases</h2>
          <div className="rounded-xl border border-zinc-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 bg-zinc-50">
                  <th className="text-left text-xs font-medium text-zinc-500 px-4 py-2.5">Date</th>
                  <th className="text-left text-xs font-medium text-zinc-500 px-4 py-2.5">Pack</th>
                  <th className="text-right text-xs font-medium text-zinc-500 px-4 py-2.5">Credits</th>
                  <th className="text-right text-xs font-medium text-zinc-500 px-4 py-2.5">Amount</th>
                  <th className="text-right text-xs font-medium text-zinc-500 px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {txHistory.map((tx) => (
                  <tr key={tx.id} className="bg-white">
                    <td className="px-4 py-3 text-zinc-500 text-xs">{formatDate(tx.createdAt)}</td>
                    <td className="px-4 py-3 text-zinc-700 capitalize text-xs">{tx.productId}</td>
                    <td className="px-4 py-3 text-right font-medium text-zinc-900 tabular-nums text-xs">+{tx.creditsAdded}</td>
                    <td className="px-4 py-3 text-right text-zinc-500 tabular-nums text-xs">
                      ${(tx.amountPaidCents / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        tx.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : tx.status === 'refunded'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-zinc-100 text-zinc-500'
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
