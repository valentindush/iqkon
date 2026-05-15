import { db } from './db/client';
import { userCredits, creditEvents } from './db/schema';
import { eq, and, gte, sql } from 'drizzle-orm';

export const FREE_CREDITS = 3;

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
  relatedGenerationId?: string
): Promise<{ ok: true; newBalance: number } | { ok: false; reason: 'insufficient_credits' }> {
  return await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(userCredits)
      .set({
        balance: sql`${userCredits.balance} - ${amount}`,
        lifetimeUsed: sql`${userCredits.lifetimeUsed} + ${amount}`,
        updatedAt: new Date(),
      })
      .where(
        and(eq(userCredits.userId, userId), gte(userCredits.balance, amount))
      )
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
  relatedGenerationId?: string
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

    if (!created) return;

    await tx.insert(creditEvents).values({
      userId,
      delta: FREE_CREDITS,
      reason: 'signup_grant',
      balanceAfter: FREE_CREDITS,
    });
  });
}
