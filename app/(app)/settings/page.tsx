import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth-helpers';
import { getBalance } from '@/lib/credits';
import { SignOutButton } from './sign-out-button';

export const metadata: Metadata = { title: 'Settings — iqkon' };

export default async function SettingsPage() {
  const user = await requireUser();
  const balance = await getBalance(user.id);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 w-full space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account</p>
      </div>

      {/* Profile */}
      <section className="space-y-4">
        <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Profile</h2>
        <div className="rounded-xl border border-border bg-card divide-y divide-border">
          <Row label="Name" value={user.name} />
          <Row label="Email" value={user.email} />
          <Row label="Credits" value={`${balance} remaining`} />
        </div>
      </section>

      {/* Danger zone */}
      <section className="space-y-4">
        <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Account</h2>
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-foreground">Sign out</p>
              <p className="text-xs text-muted-foreground mt-0.5">Sign out of your account on this device</p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <p className="text-xs font-medium text-muted-foreground w-24 shrink-0">{label}</p>
      <p className="text-sm text-foreground text-right">{value}</p>
    </div>
  );
}
