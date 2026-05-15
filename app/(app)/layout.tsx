import { requireUser } from '@/lib/auth-helpers';
import { getBalance } from '@/lib/credits';
import { AppSidebar } from '@/components/app-sidebar';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const balance = await getBalance(user.id);

  return (
    <div className="min-h-dvh flex">
      <AppSidebar
        user={{ name: user.name, email: user.email, image: user.image ?? null }}
        balance={balance}
      />
      <main className="flex-1 min-w-0 flex flex-col bg-background pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  );
}
