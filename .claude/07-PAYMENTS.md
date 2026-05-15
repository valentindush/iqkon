# 07 — Payments & Credits (Polar.sh)

## Overview

The product uses a **credit-based** payment model via **Polar.sh** (Merchant of Record). Users buy credit packs, each generation consumes credits.

## Why Polar.sh

- Native credit/wallet system built in
- Merchant of Record — handles all global tax compliance
- 4% + $0.40 per transaction (cheaper than Lemon Squeezy/Paddle)
- Open source, developer-first APIs
- Used by Tailwind Labs, Midday, Stilla AI

## Pricing Model

### Credit Packs

| Pack | Credits | Price | Per-credit | Best For |
|------|---------|-------|-----------|----------|
| Free Trial | 3 | $0 | $0 | New signups |
| Starter | 10 | $9 | $0.90 | Trying it out |
| Builder | 30 | $19 | $0.63 | Most popular |
| Pro | 100 | $49 | $0.49 | Heavy users |
| Studio | 250 | $99 | $0.40 | Agencies |

### Credit Costs

| Action | Credits | Provider |
|--------|---------|----------|
| Standard generation (4 variations) | 1 | Claude |
| Pro generation (4 variations) | 3 | Recraft V4 |
| Regeneration with refinements | 1 | Claude |
| Export to ZIP (all formats) | 0 | (free for any generation owned) |

## Polar Setup

### Account & Products

1. Create account at polar.sh
2. Create an organization
3. Create products for each credit pack:
   - In Polar dashboard → Products → New Product
   - Type: One-time payment
   - Set price (USD)
   - Add metadata: `{ "credits": 10 }` (or 30, 100, 250)
4. Note each product's `id` — these go in env vars

### Environment Variables

```env
POLAR_ACCESS_TOKEN=          # from polar.sh → settings → access tokens
POLAR_WEBHOOK_SECRET=        # from polar.sh → webhooks
POLAR_ORGANIZATION_ID=       # from polar.sh → org settings
POLAR_PRODUCT_STARTER=       # 10 credits
POLAR_PRODUCT_BUILDER=       # 30 credits
POLAR_PRODUCT_PRO=           # 100 credits
POLAR_PRODUCT_STUDIO=        # 250 credits
POLAR_SUCCESS_URL=https://yourdomain.com/billing/success
```

## Installation

```bash
pnpm add @polar-sh/sdk
```

## Polar Client

File: `/lib/polar.ts`

```typescript
import { Polar } from '@polar-sh/sdk';

export const polar = new Polar({
  accessToken: process.env.POLAR_ACCESS_TOKEN!,
  server: 'production', // use 'sandbox' in dev
});

export const CREDIT_PACKS = {
  starter: {
    id: 'starter',
    polarProductId: process.env.POLAR_PRODUCT_STARTER!,
    credits: 10,
    priceUsd: 9,
    label: 'Starter',
    description: '10 generations',
  },
  builder: {
    id: 'builder',
    polarProductId: process.env.POLAR_PRODUCT_BUILDER!,
    credits: 30,
    priceUsd: 19,
    label: 'Builder',
    description: '30 generations — most popular',
    popular: true,
  },
  pro: {
    id: 'pro',
    polarProductId: process.env.POLAR_PRODUCT_PRO!,
    credits: 100,
    priceUsd: 49,
    label: 'Pro',
    description: '100 generations',
  },
  studio: {
    id: 'studio',
    polarProductId: process.env.POLAR_PRODUCT_STUDIO!,
    credits: 250,
    priceUsd: 99,
    label: 'Studio',
    description: '250 generations',
  },
} as const;

export type CreditPackId = keyof typeof CREDIT_PACKS;
```

## Checkout Flow

### Server Action: Create Checkout

File: `/app/(app)/billing/actions.ts`

```typescript
'use server';

import { polar, CREDIT_PACKS, type CreditPackId } from '@/lib/polar';
import { getCurrentUser } from '@/lib/auth-helpers';

export async function createCheckoutAction(packId: CreditPackId) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');
  
  const pack = CREDIT_PACKS[packId];
  if (!pack) throw new Error('Invalid pack');
  
  const checkout = await polar.checkouts.create({
    productId: pack.polarProductId,
    successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/billing/success?checkout_id={CHECKOUT_ID}`,
    customerEmail: user.email,
    customerName: user.name,
    metadata: {
      userId: user.id,
      packId: pack.id,
      credits: pack.credits.toString(),
    },
  });
  
  return { url: checkout.url };
}
```

### Client Usage

```tsx
'use client';

import { createCheckoutAction } from './actions';

export function BuyCreditsButton({ packId }: { packId: CreditPackId }) {
  async function handleClick() {
    const { url } = await createCheckoutAction(packId);
    window.location.href = url;
  }
  
  return <Button onClick={handleClick}>Buy Credits</Button>;
}
```

## Webhook Handler

Polar sends webhooks when payments complete. We use webhooks (not redirect params) as the source of truth for credit grants.

File: `/app/api/webhooks/polar/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { Webhooks } from '@polar-sh/sdk/webhooks';
import { db } from '@/lib/db/client';
import { userCredits, transactions, creditEvents } from '@/lib/db/schema';
import { eq, sql } from 'drizzle-orm';

const webhookSecret = process.env.POLAR_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headers = Object.fromEntries(request.headers.entries());
  
  let event;
  try {
    event = Webhooks.constructEvent(body, headers, webhookSecret);
  } catch (err) {
    console.error('Invalid webhook signature', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }
  
  switch (event.type) {
    case 'order.created':
      // Optionally track as pending
      break;
    
    case 'order.updated':
      if (event.data.status === 'paid') {
        await handleOrderPaid(event.data);
      }
      break;
    
    case 'order.refunded':
      await handleOrderRefunded(event.data);
      break;
  }
  
  return NextResponse.json({ ok: true });
}

async function handleOrderPaid(order: any) {
  const userId = order.metadata?.userId;
  const credits = parseInt(order.metadata?.credits ?? '0', 10);
  
  if (!userId || !credits) {
    console.error('Order missing metadata', order.id);
    return;
  }
  
  // Idempotency: skip if already processed
  const existing = await db.query.transactions.findFirst({
    where: eq(transactions.polarOrderId, order.id),
  });
  if (existing?.status === 'completed') return;
  
  await db.transaction(async (tx) => {
    // 1. Upsert transaction record
    const [txRow] = await tx
      .insert(transactions)
      .values({
        userId,
        polarOrderId: order.id,
        polarCheckoutId: order.checkoutId,
        productId: order.metadata?.packId ?? 'unknown',
        creditsAdded: credits,
        amountPaidCents: order.amount,
        currency: order.currency ?? 'USD',
        status: 'completed',
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: transactions.polarOrderId,
        set: { status: 'completed', completedAt: new Date() },
      })
      .returning();
    
    // 2. Add credits to user balance
    const [updated] = await tx
      .insert(userCredits)
      .values({
        userId,
        balance: credits,
        lifetimePurchased: credits,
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
    
    // 3. Audit log
    await tx.insert(creditEvents).values({
      userId,
      delta: credits,
      reason: 'purchase',
      relatedTransactionId: txRow.id,
      balanceAfter: updated.balance,
    });
  });
}

async function handleOrderRefunded(order: any) {
  // Implement refund logic — deduct credits if not yet used, etc.
  // For MVP, just mark transaction as refunded; manual credit reversal if needed.
}
```

## Credit Operations

File: `/lib/credits.ts`

```typescript
import { db } from './db/client';
import { userCredits, creditEvents } from './db/schema';
import { eq, and, gte, sql } from 'drizzle-orm';

export async function getBalance(userId: string): Promise<number> {
  const row = await db.query.userCredits.findFirst({
    where: eq(userCredits.userId, userId),
  });
  return row?.balance ?? 0;
}

export async function deductCredits(
  userId: string,
  amount: number,
  reason: string,
  relatedGenerationId?: string,
): Promise<{ ok: true; newBalance: number } | { ok: false; reason: 'insufficient_credits' }> {
  return await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(userCredits)
      .set({
        balance: sql`${userCredits.balance} - ${amount}`,
        lifetimeUsed: sql`${userCredits.lifetimeUsed} + ${amount}`,
        updatedAt: new Date(),
      })
      .where(and(
        eq(userCredits.userId, userId),
        gte(userCredits.balance, amount),
      ))
      .returning();
    
    if (!updated) {
      return { ok: false as const, reason: 'insufficient_credits' as const };
    }
    
    await tx.insert(creditEvents).values({
      userId,
      delta: -amount,
      reason,
      relatedGenerationId,
      balanceAfter: updated.balance,
    });
    
    return { ok: true as const, newBalance: updated.balance };
  });
}

export async function refundCredits(
  userId: string,
  amount: number,
  reason: string,
  relatedGenerationId?: string,
): Promise<void> {
  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(userCredits)
      .set({
        balance: sql`${userCredits.balance} + ${amount}`,
        lifetimeUsed: sql`GREATEST(${userCredits.lifetimeUsed} - ${amount}, 0)`,
        updatedAt: new Date(),
      })
      .where(eq(userCredits.userId, userId))
      .returning();
    
    if (!updated) return;
    
    await tx.insert(creditEvents).values({
      userId,
      delta: amount,
      reason,
      relatedGenerationId,
      balanceAfter: updated.balance,
    });
  });
}

export async function grantSignupCredits(userId: string): Promise<void> {
  const FREE_CREDITS = 3;
  
  await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(userCredits)
      .values({
        userId,
        balance: FREE_CREDITS,
        lifetimePurchased: 0,
        lifetimeUsed: 0,
        freeCreditsGranted: true,
      })
      .onConflictDoNothing()
      .returning();
    
    if (!created) return; // already granted
    
    await tx.insert(creditEvents).values({
      userId,
      delta: FREE_CREDITS,
      reason: 'signup_grant',
      balanceAfter: FREE_CREDITS,
    });
  });
}
```

## Success Page

File: `/app/(app)/billing/success/page.tsx`

```tsx
import { polar } from '@/lib/polar';
import { redirect } from 'next/navigation';

export default async function BillingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout_id?: string }>;
}) {
  const { checkout_id } = await searchParams;
  
  if (!checkout_id) {
    redirect('/billing');
  }
  
  // Fetch checkout for confirmation display
  const checkout = await polar.checkouts.get({ id: checkout_id });
  
  return (
    <div>
      <h1>Payment successful!</h1>
      <p>
        Your credits will be added to your account momentarily.
        You can start generating now.
      </p>
      <a href="/generate">Generate logo →</a>
    </div>
  );
}
```

> ⚠️ Credits arrive via webhook, not in the redirect. UI should optimistically show "processing" if balance hasn't updated yet, then refetch after a few seconds.

## Local Development

For local webhook testing, use Polar CLI or ngrok:

```bash
# Forward Polar webhooks to localhost
ngrok http 3000
# Set the webhook URL in Polar dashboard to <ngrok-url>/api/webhooks/polar
```

Or use Polar's sandbox environment with the same flow.

## Security Notes

- **Always verify webhook signatures** — never trust order data without HMAC check
- **Idempotency** — webhook handler must be safe to call multiple times for the same order
- **Atomic transactions** — credit balance updates must be in DB transaction with audit log insert
- **No client-side credit balance trust** — always check server-side before allowing generation
