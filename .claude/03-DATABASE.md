# 03 — Database Schema

## Overview

PostgreSQL via Supabase. ORM is Drizzle. Better Auth manages its own tables (`user`, `session`, `account`, `verification`).

All custom tables use snake_case columns, plural table names (Drizzle defaults), UUIDs for IDs (except where Better Auth uses text IDs).

## Schema Definition (Drizzle)

File: `/lib/db/schema.ts`

```typescript
import { 
  pgTable, 
  text, 
  timestamp, 
  integer, 
  jsonb, 
  boolean,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// ─────────────────────────────────────────────────────────
// Better Auth Tables (managed by Better Auth migrations)
// Reference only — do NOT redefine here.
// ─────────────────────────────────────────────────────────
// user (id, email, name, emailVerified, image, createdAt, updatedAt)
// session (id, userId, token, expiresAt, ipAddress, userAgent, createdAt)
// account (id, userId, providerId, accountId, accessToken, ...)
// verification (id, identifier, value, expiresAt, createdAt)

// ─────────────────────────────────────────────────────────
// Credits Ledger
// ─────────────────────────────────────────────────────────
export const userCredits = pgTable('user_credits', {
  userId: text('user_id').primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  balance: integer('balance').notNull().default(0),
  lifetimePurchased: integer('lifetime_purchased').notNull().default(0),
  lifetimeUsed: integer('lifetime_used').notNull().default(0),
  freeCreditsGranted: boolean('free_credits_granted').notNull().default(false),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ─────────────────────────────────────────────────────────
// Generations
// ─────────────────────────────────────────────────────────
export const generations = pgTable('generations', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()::text`),
  userId: text('user_id').notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  
  // Input data
  appName: text('app_name').notNull(),
  description: text('description'),
  category: text('category'),
  logoType: text('logo_type').notNull(), // lettermark, wordmark, icon_mark, etc.
  style: text('style').notNull(),         // minimal, geometric, bold, etc.
  primaryColor: text('primary_color').notNull(),
  secondaryColor: text('secondary_color'),
  accentColor: text('accent_color'),
  
  // Provider used
  provider: text('provider').notNull(),   // 'claude' | 'recraft'
  providerModel: text('provider_model'),  // 'claude-sonnet-4', 'recraft-v4-vector'
  
  // Outputs (4 variations)
  variations: jsonb('variations').$type<GenerationVariation[]>().notNull(),
  selectedVariationId: text('selected_variation_id'),
  
  // Cost tracking
  creditsUsed: integer('credits_used').notNull().default(1),
  
  // Metadata
  generationDurationMs: integer('generation_duration_ms'),
  status: text('status').notNull().default('completed'), // pending, completed, failed
  errorMessage: text('error_message'),
  
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('generations_user_id_idx').on(table.userId),
  createdAtIdx: index('generations_created_at_idx').on(table.createdAt),
}));

export type GenerationVariation = {
  id: string;          // unique within generation
  svgStoragePath: string; // path in Supabase Storage
  svgPublicUrl: string;   // signed URL for preview
};

// ─────────────────────────────────────────────────────────
// Exports (track download history)
// ─────────────────────────────────────────────────────────
export const exports = pgTable('exports', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()::text`),
  userId: text('user_id').notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  generationId: text('generation_id').notNull()
    .references(() => generations.id, { onDelete: 'cascade' }),
  variationId: text('variation_id').notNull(),
  
  zipStoragePath: text('zip_storage_path').notNull(),
  zipSizeBytes: integer('zip_size_bytes'),
  
  platformsIncluded: jsonb('platforms_included').$type<string[]>().notNull(),
  // e.g. ['ios', 'android', 'web', 'favicon', 'app_store', 'play_store']
  
  expiresAt: timestamp('expires_at').notNull(),
  downloadedAt: timestamp('downloaded_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('exports_user_id_idx').on(table.userId),
  expiresAtIdx: index('exports_expires_at_idx').on(table.expiresAt),
}));

// ─────────────────────────────────────────────────────────
// Transactions (credit purchases via Polar)
// ─────────────────────────────────────────────────────────
export const transactions = pgTable('transactions', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()::text`),
  userId: text('user_id').notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  
  polarOrderId: text('polar_order_id').notNull().unique(),
  polarCheckoutId: text('polar_checkout_id'),
  
  productId: text('product_id').notNull(), // matches credit pack ID
  creditsAdded: integer('credits_added').notNull(),
  amountPaidCents: integer('amount_paid_cents').notNull(),
  currency: text('currency').notNull().default('USD'),
  
  status: text('status').notNull(), // pending, completed, refunded, failed
  
  createdAt: timestamp('created_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
}, (table) => ({
  userIdIdx: index('transactions_user_id_idx').on(table.userId),
  polarOrderIdIdx: index('transactions_polar_order_id_idx').on(table.polarOrderId),
}));

// ─────────────────────────────────────────────────────────
// Credit Events (audit log of all credit changes)
// ─────────────────────────────────────────────────────────
export const creditEvents = pgTable('credit_events', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()::text`),
  userId: text('user_id').notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  
  delta: integer('delta').notNull(), // +N for adds, -N for deductions
  reason: text('reason').notNull(),  // 'purchase', 'generation', 'refund', 'signup_grant', 'admin_grant'
  
  relatedGenerationId: text('related_generation_id')
    .references(() => generations.id, { onDelete: 'set null' }),
  relatedTransactionId: text('related_transaction_id')
    .references(() => transactions.id, { onDelete: 'set null' }),
  
  balanceAfter: integer('balance_after').notNull(),
  
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('credit_events_user_id_idx').on(table.userId),
  createdAtIdx: index('credit_events_created_at_idx').on(table.createdAt),
}));
```

## Relationships

```
user (1) ─── (1) user_credits
user (1) ─── (N) generations
user (1) ─── (N) transactions
user (1) ─── (N) exports
user (1) ─── (N) credit_events

generations (1) ─── (N) exports
generations (1) ─── (N) credit_events
transactions (1) ─── (N) credit_events
```

## Key Invariants

1. **user_credits.balance >= 0** — enforce with check constraint
2. **user_credits.balance = SUM(credit_events.delta)** — must match audit log
3. **Each generation creates exactly one credit_event** with `delta = -credits_used`
4. **Each completed transaction creates exactly one credit_event** with `delta = +credits_added`

## Migrations

Use Drizzle Kit:

```bash
# Generate migration from schema changes
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate
```

Migration files live in `/drizzle/`. Commit them to git.

## Indexes Strategy

- All foreign keys to `user_id` are indexed (most queries filter by user)
- `created_at` indexed on generations for "history" pagination
- `polar_order_id` unique index for webhook idempotency
- `expires_at` on exports for cleanup job

## Cleanup Jobs

Daily cleanup (cron via Vercel Cron):

1. Delete export ZIPs in Supabase Storage where `expires_at < now()`
2. Delete export rows where `expires_at < now() - INTERVAL '7 days'`

Generated SVGs are kept indefinitely (small files, valuable as user history).

## Sample Queries

### Get user's credit balance
```typescript
const credits = await db.query.userCredits.findFirst({
  where: eq(userCredits.userId, userId),
});
```

### Deduct credit atomically
```typescript
await db.transaction(async (tx) => {
  const [updated] = await tx
    .update(userCredits)
    .set({ 
      balance: sql`${userCredits.balance} - 1`,
      lifetimeUsed: sql`${userCredits.lifetimeUsed} + 1`,
      updatedAt: new Date(),
    })
    .where(and(
      eq(userCredits.userId, userId),
      gte(userCredits.balance, 1),
    ))
    .returning();
  
  if (!updated) {
    throw new Error('Insufficient credits');
  }
  
  await tx.insert(creditEvents).values({
    userId,
    delta: -1,
    reason: 'generation',
    relatedGenerationId: generationId,
    balanceAfter: updated.balance,
  });
});
```

### Get generation history
```typescript
const history = await db.query.generations.findMany({
  where: eq(generations.userId, userId),
  orderBy: desc(generations.createdAt),
  limit: 20,
});
```
