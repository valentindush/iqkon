import { getCurrentUser } from '@/lib/auth-helpers';
import { LandingPage } from '@/components/landing/landing-page';

export default async function RootPage() {
  const user = await getCurrentUser();
  return <LandingPage isLoggedIn={!!user} />;
}
