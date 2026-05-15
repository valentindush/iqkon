'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface AppNavProps {
  user: { name: string; email: string; image: string | null };
  balance: number;
}

export function AppNav({ user, balance }: AppNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const navLinks = [
    { href: '/generate', label: 'Generate' },
    { href: '/history', label: 'History' },
    { href: '/billing', label: 'Billing' },
  ];

  async function handleSignOut() {
    await signOut();
    router.push('/');
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-6">
        {/* Logo */}
        <Link href="/generate" className="flex items-center gap-2 shrink-0 group">
          <span className="w-6 h-6 rounded-md bg-[#059669] flex items-center justify-center text-white text-[10px] font-bold">
            iq
          </span>
          <span className="text-sm font-semibold text-zinc-900 group-hover:text-zinc-700 transition-colors">
            iqkon
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1 flex-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm transition-colors',
                pathname.startsWith(link.href)
                  ? 'bg-zinc-100 text-zinc-900 font-medium'
                  : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Credit balance */}
          <Link
            href="/billing"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 transition-colors group"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
            <span className="text-xs font-medium text-zinc-700 tabular-nums">
              {balance} credit{balance !== 1 ? 's' : ''}
            </span>
          </Link>

          {/* User avatar + sign out */}
          <button
            onClick={handleSignOut}
            className="w-7 h-7 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600 text-xs font-semibold hover:bg-zinc-300 transition-colors"
            title={`${user.name} — click to sign out`}
          >
            {user.image ? (
              <img src={user.image} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              initials
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
