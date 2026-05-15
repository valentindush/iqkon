'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCallback } from 'react';

interface AppNavProps {
  user: { name: string; email: string; image: string | null };
  balance: number;
}

export function AppNav({ user, balance }: AppNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const navigate = useCallback((href: string) => () => router.push(href), [router]);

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
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-6">
        {/* Logo */}
        <Link href="/generate" className="flex items-center gap-2 shrink-0 group">
          <span className="w-6 h-6 rounded-md bg-[#f26419] flex items-center justify-center text-white text-[10px] font-bold">
            iq
          </span>
          <span className="text-sm font-semibold text-foreground group-hover:text-foreground/70 transition-colors">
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
                  ? 'bg-secondary text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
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
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-secondary/60 border border-border hover:bg-secondary transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#f26419]" />
            <span className="text-xs font-medium text-foreground tabular-nums">
              {balance} credit{balance !== 1 ? 's' : ''}
            </span>
          </Link>

          {/* User avatar — dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              className="w-7 h-7 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground text-xs font-semibold hover:border-[#f26419]/40 transition-colors focus:outline-none"
              aria-label="Account menu"
            >
              {user.image ? (
                <img src={user.image} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                initials
              )}
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-52">
              {/* User info header — plain div, no Group needed */}
              <div className="px-3 py-2 border-b border-border">
                <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{user.email}</p>
              </div>

              <DropdownMenuGroup>
                <DropdownMenuItem onClick={navigate('/settings')} className="cursor-pointer">
                  Profile &amp; settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={navigate('/billing')} className="cursor-pointer">
                  Billing
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
                >
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
