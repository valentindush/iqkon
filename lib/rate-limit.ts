import { db } from './db/client';
import { creditEvents } from './db/schema';
import { eq, and, gte, sql } from 'drizzle-orm';

const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_PER_WINDOW = 10;

export async function checkGenerationRateLimit(
  userId: string
): Promise<{ allowed: boolean; remaining: number }> {
  const windowStart = new Date(Date.now() - WINDOW_MS);

  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(creditEvents)
    .where(
      and(
        eq(creditEvents.userId, userId),
        eq(creditEvents.reason, 'generation'),
        gte(creditEvents.createdAt, windowStart)
      )
    );

  const used = result[0]?.count ?? 0;
  const remaining = Math.max(0, MAX_PER_WINDOW - used);
  return { allowed: used < MAX_PER_WINDOW, remaining };
}
