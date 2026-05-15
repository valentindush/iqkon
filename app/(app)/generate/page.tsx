import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth-helpers';
import { getBalance } from '@/lib/credits';
import { Generator } from './generator';

export const metadata: Metadata = { title: 'Generate — iqkon' };

export default async function GeneratePage() {
  const user = await requireUser();
  const balance = await getBalance(user.id);
  return <Generator balance={balance} />;
}
