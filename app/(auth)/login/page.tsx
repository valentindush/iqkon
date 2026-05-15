import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from './login-form';

export const metadata: Metadata = {
  title: 'Sign in — iqkon',
};

export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <Link href="/" className="flex lg:hidden items-center gap-2 mb-8 group">
          <span className="w-6 h-6 rounded-md bg-[#f26419] flex items-center justify-center text-white text-[10px] font-bold">
            iq
          </span>
          <span className="text-sm font-semibold text-zinc-900 group-hover:text-zinc-700 transition-colors">
            iqkon
          </span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Welcome back
        </h1>
        <p className="text-sm text-zinc-500">
          Sign in to continue generating logos
        </p>
      </div>

      <LoginForm />

      <p className="text-center text-sm text-zinc-500">
        No account yet?{' '}
        <Link
          href="/signup"
          className="font-medium text-zinc-900 hover:text-[#f26419] transition-colors"
        >
          Sign up free
        </Link>
      </p>
    </div>
  );
}
