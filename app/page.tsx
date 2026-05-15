import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth-helpers';

export default async function RootPage() {
  const user = await getCurrentUser();
  if (user) redirect('/generate');
  redirect('/login');
}
