import type { Metadata } from 'next';
import Link from 'next/link';
import { SignupForm } from './signup-form';

export const metadata: Metadata = {
  title: 'Create account — iqkon',
};

export default function SignupPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <Link href="/" className="flex lg:hidden items-center gap-2 mb-8 group">
          <span className="w-6 h-6 rounded-md bg-[#059669] flex items-center justify-center text-white text-[10px] font-bold">
            iq
          </span>
          <span className="text-sm font-semibold text-zinc-900 group-hover:text-zinc-700 transition-colors">
            iqkon
          </span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Start generating
        </h1>
        <p className="text-sm text-zinc-500">
          3 free credits included — no card needed
        </p>
      </div>

      <SignupForm />

      <p className="text-center text-sm text-zinc-500">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-zinc-900 hover:text-[#059669] transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
