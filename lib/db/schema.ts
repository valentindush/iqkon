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

// Better Auth tables — managed by Better Auth migrations, referenced here for FK use
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

// Credit ledger
export const userCredits = pgTable('user_credits', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  balance: integer('balance').notNull().default(0),
  lifetimePurchased: integer('lifetime_purchased').notNull().default(0),
  lifetimeUsed: integer('lifetime_used').notNull().default(0),
  freeCreditsGranted: boolean('free_credits_granted').notNull().default(false),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type GenerationVariation = {
  id: string;
  svgStoragePath: string;
  svgPublicUrl: string;
};

// Generations
export const generations = pgTable(
  'generations',
  {
    id: text('id')
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    appName: text('app_name').notNull(),
    description: text('description'),
    category: text('category'),
    logoType: text('logo_type').notNull(),
    style: text('style').notNull(),
    primaryColor: text('primary_color').notNull(),
    secondaryColor: text('secondary_color'),
    accentColor: text('accent_color'),
    provider: text('provider').notNull(),
    providerModel: text('provider_model'),
    variations: jsonb('variations')
      .$type<GenerationVariation[]>()
      .notNull(),
    selectedVariationId: text('selected_variation_id'),
    creditsUsed: integer('credits_used').notNull().default(1),
    generationDurationMs: integer('generation_duration_ms'),
    status: text('status').notNull().default('completed'),
    errorMessage: text('error_message'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    index('generations_user_id_idx').on(table.userId),
    index('generations_created_at_idx').on(table.createdAt),
  ]
);

// Export records
export const exports = pgTable(
  'exports',
  {
    id: text('id')
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    generationId: text('generation_id')
      .notNull()
      .references(() => generations.id, { onDelete: 'cascade' }),
    variationId: text('variation_id').notNull(),
    zipStoragePath: text('zip_storage_path').notNull(),
    zipSizeBytes: integer('zip_size_bytes'),
    platformsIncluded: jsonb('platforms_included')
      .$type<string[]>()
      .notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    downloadedAt: timestamp('downloaded_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('exports_user_id_idx').on(table.userId),
    index('exports_expires_at_idx').on(table.expiresAt),
  ]
);

// Credit purchases via Polar
export const transactions = pgTable(
  'transactions',
  {
    id: text('id')
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    polarOrderId: text('polar_order_id').notNull().unique(),
    polarCheckoutId: text('polar_checkout_id'),
    productId: text('product_id').notNull(),
    creditsAdded: integer('credits_added').notNull(),
    amountPaidCents: integer('amount_paid_cents').notNull(),
    currency: text('currency').notNull().default('USD'),
    status: text('status').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    completedAt: timestamp('completed_at'),
  },
  (table) => [
    index('transactions_user_id_idx').on(table.userId),
    index('transactions_polar_order_id_idx').on(table.polarOrderId),
  ]
);

// Audit log for all credit changes
export const creditEvents = pgTable(
  'credit_events',
  {
    id: text('id')
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    delta: integer('delta').notNull(),
    reason: text('reason').notNull(),
    relatedGenerationId: text('related_generation_id').references(
      () => generations.id,
      { onDelete: 'set null' }
    ),
    relatedTransactionId: text('related_transaction_id').references(
      () => transactions.id,
      { onDelete: 'set null' }
    ),
    balanceAfter: integer('balance_after').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('credit_events_user_id_idx').on(table.userId),
    index('credit_events_created_at_idx').on(table.createdAt),
  ]
);
