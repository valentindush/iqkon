'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useCallback } from 'react';
import { signOut } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface AppSidebarProps {
  user: { name: string; email: string; image: string | null };
  balance: number;
}

const NAV_LINKS = [
  {
    href: '/generate',
    label: 'Generate',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1.5L14 5V11L8 14.5L2 11V5L8 1.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
        <circle cx="8" cy="8" r="2" fill="currentColor"/>
      </svg>
    ),
  },
  {
    href: '/history',
    label: 'History',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
      </svg>
    ),
  },
  {
    href: '/billing',
    label: 'Billing',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M1.5 6.5H14.5" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M4.5 10H6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.93 2.93l1.41 1.41M11.66 11.66l1.41 1.41M2.93 13.07l1.41-1.41M11.66 4.34l1.41-1.41" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    ),
  },
];

export function AppSidebar({ user, balance }: AppSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-55 shrink-0 border-r border-border bg-card min-h-dvh sticky top-0">
        <SidebarContent user={user} balance={balance} />
      </aside>

      {/* Mobile: top bar + sheet */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 border-b border-border bg-background/90 backdrop-blur-md flex items-center justify-between px-4">
        <Link href="/generate" className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-[#f26419] flex items-center justify-center text-white text-[10px] font-bold">iq</span>
          <span className="text-sm font-semibold text-foreground">iqkon</span>
        </Link>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger className="w-8 h-8 flex flex-col items-center justify-center gap-1.5 rounded-md hover:bg-secondary transition-colors">
            <span className="w-4 h-px bg-foreground rounded-full" />
            <span className="w-4 h-px bg-foreground rounded-full" />
            <span className="w-3 h-px bg-foreground rounded-full self-start" />
          </SheetTrigger>
          <SheetContent side="left" className="w-55 p-0 border-r border-border bg-card">
            <SidebarContent user={user} balance={balance} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

function SidebarContent({
  user,
  balance,
  onNavigate,
}: {
  user: AppSidebarProps['user'];
  balance: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const navigate = useCallback((href: string) => () => { router.push(href); onNavigate?.(); }, [router, onNavigate]);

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
    <div className="flex flex-col h-full py-4">
      {/* Logo */}
      <div className="px-4 pb-4 mb-2">
        <Link href="/generate" onClick={onNavigate} className="flex items-center gap-2 group">
          <span className="w-7 h-7 rounded-lg bg-[#f26419] flex items-center justify-center text-white text-xs font-bold">iq</span>
          <span className="text-sm font-semibold text-foreground group-hover:text-foreground/70 transition-colors">iqkon</span>
        </Link>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 space-y-0.5">
        {NAV_LINKS.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-[#f26419]/10 text-[#f26419] font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              <span className={cn('shrink-0', active ? 'text-[#f26419]' : 'text-muted-foreground')}>
                {link.icon}
              </span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: credits + user */}
      <div className="px-2 space-y-1 mt-4 pt-4 border-t border-border">
        {/* Credit balance */}
        <Link
          href="/billing"
          onClick={onNavigate}
          className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-secondary transition-colors group"
        >
          <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Credits</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f26419]" />
            <span className="text-xs font-semibold text-foreground tabular-nums">{balance}</span>
          </span>
        </Link>

        {/* User row with dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-secondary transition-colors text-left focus:outline-none">
            <div className="w-6 h-6 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground text-[10px] font-semibold shrink-0">
              {user.image
                ? <img src={user.image} alt={user.name} className="w-full h-full rounded-full object-cover" />
                : initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{user.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
            </div>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="shrink-0 text-muted-foreground">
              <path d="M3 5l3-3 3 3M3 7l3 3 3-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="right" align="end" sideOffset={8} className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={navigate('/settings')} className="cursor-pointer text-xs">
                Profile &amp; settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={navigate('/billing')} className="cursor-pointer text-xs">
                Billing
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={handleSignOut}
                className="cursor-pointer text-xs text-red-600 focus:text-red-600 focus:bg-red-50"
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
