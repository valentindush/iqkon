'use client';

import { useRouter } from 'next/navigation';
import { signOut } from '@/lib/auth-client';

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push('/');
  }

  return (
    <button
      onClick={handleSignOut}
      className="h-8 px-3 rounded-lg border border-border text-xs font-medium text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
    >
      Sign out
    </button>
  );
}
