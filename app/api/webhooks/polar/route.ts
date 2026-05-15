import { NextRequest, NextResponse } from 'next/server';
import { validateEvent, WebhookVerificationError } from '@polar-sh/sdk/webhooks';
import { db } from '@/lib/db/client';
import { userCredits, transactions, creditEvents } from '@/lib/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headers = Object.fromEntries(request.headers.entries());

  let event;
  try {
    event = validateEvent(body, headers, process.env.POLAR_WEBHOOK_SECRET!);
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }

  if (event.type === 'order.paid') {
    await handleOrderPaid(event.data);
  }

  return NextResponse.json({ ok: true });
}

async function handleOrderPaid(order: {
  id: string;
  checkoutId?: string | null;
  metadata: Record<string, string | number | boolean>;
  totalAmount: number;
  currency: string;
}) {
  const metadata = order.metadata ?? {};
  const userId = String(metadata['userId'] ?? '');
  const credits = parseInt(String(metadata['credits'] ?? '0'), 10);
  const packId = String(metadata['packId'] ?? 'unknown');

  if (!userId || !credits) {
    console.error('[polar webhook] Missing metadata on order', order.id);
    return;
  }

  // Idempotency — skip if already processed
  const existing = await db.query.transactions.findFirst({
    where: eq(transactions.polarOrderId, order.id),
  });
  if (existing?.status === 'completed') return;

  await db.transaction(async (tx) => {
    // Upsert transaction record
    const [txRow] = await tx
      .insert(transactions)
      .values({
        userId,
        polarOrderId: order.id,
        polarCheckoutId: order.checkoutId ?? null,
        productId: packId,
        creditsAdded: credits,
        amountPaidCents: order.totalAmount,
        currency: order.currency,
        status: 'completed',
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: transactions.polarOrderId,
        set: { status: 'completed', completedAt: new Date() },
      })
      .returning();

    // Add credits to user balance (upsert in case row doesn't exist)
    const [updated] = await tx
      .insert(userCredits)
      .values({
        userId,
        balance: credits,
        lifetimePurchased: credits,
        lifetimeUsed: 0,
        freeCreditsGranted: false,
      })
      .onConflictDoUpdate({
        target: userCredits.userId,
        set: {
          balance: sql`${userCredits.balance} + ${credits}`,
          lifetimePurchased: sql`${userCredits.lifetimePurchased} + ${credits}`,
          updatedAt: new Date(),
        },
      })
      .returning();

    // Audit log
    await tx.insert(creditEvents).values({
      userId,
      delta: credits,
      reason: 'purchase',
      relatedTransactionId: txRow.id,
      balanceAfter: updated.balance,
    });
  });
}
