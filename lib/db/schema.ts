import {
  pgTable,
  text,
  timestamp,
  integer,
  jsonb,
  boolean,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

// ─────────────────────────────────────────────────────────
// Better Auth Tables
// ─────────────────────────────────────────────────────────

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at').notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at')
      .notNull()
      .$onUpdate(() => new Date()),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (table) => [index('session_user_id_idx').on(table.userId)]
);

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at')
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [index('account_user_id_idx').on(table.userId)]
);

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at')
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index('verification_identifier_idx').on(table.identifier)]
);

// ─────────────────────────────────────────────────────────
// Credits Ledger
// ─────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────
// Generations
// ─────────────────────────────────────────────────────────

export type GenerationVariation = {
  id: string;
  svgStoragePath: string;
  svgPublicUrl: string;
};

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
    variations: jsonb('variations').$type<GenerationVariation[]>().notNull(),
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

// ─────────────────────────────────────────────────────────
// Exports (download history)
// ─────────────────────────────────────────────────────────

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
    platformsIncluded: jsonb('platforms_included').$type<string[]>().notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    downloadedAt: timestamp('downloaded_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('exports_user_id_idx').on(table.userId),
    index('exports_expires_at_idx').on(table.expiresAt),
  ]
);

// ─────────────────────────────────────────────────────────
// Transactions (credit purchases)
// ─────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────
// Credit Events (audit log)
// ─────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────
// Relations
// ─────────────────────────────────────────────────────────

export const userRelations = relations(user, ({ many, one }) => ({
  sessions: many(session),
  accounts: many(account),
  credits: one(userCredits, { fields: [user.id], references: [userCredits.userId] }),
  generations: many(generations),
  transactions: many(transactions),
  creditEvents: many(creditEvents),
  exports: many(exports),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));
