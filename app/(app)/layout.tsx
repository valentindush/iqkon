import { requireUser } from '@/lib/auth-helpers';
import { getBalance } from '@/lib/credits';
import { AppNav } from '@/components/app-nav';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const balance = await getBalance(user.id);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <AppNav user={{ name: user.name, email: user.email, image: user.image ?? null }} balance={balance} />
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
