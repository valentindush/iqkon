'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [socialPending, setSocialPending] = useState<'google' | 'github' | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = fd.get('email') as string;
    const password = fd.get('password') as string;

    const newErrors: typeof errors = {};
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    if (Object.keys(newErrors).length) { setErrors(newErrors); return; }
    setErrors({});

    setPending(true);
    const { error } = await signIn.email({ email, password, callbackURL: '/generate' });
    setPending(false);

    if (error) {
      setErrors({ form: 'Invalid email or password' });
    } else {
      router.push('/generate');
    }
  }

  async function handleOAuth(provider: 'google' | 'github') {
    setSocialPending(provider);
    await signIn.social({ provider, callbackURL: '/generate' });
    setSocialPending(null);
  }

  return (
    <div className="space-y-5">
      {/* OAuth buttons */}
      <div className="space-y-2.5">
        <Button
          type="button"
          variant="outline"
          className="w-full h-10 text-sm font-medium gap-2.5 border-zinc-200 hover:bg-zinc-50 active:scale-[0.99] transition-all"
          onClick={() => handleOAuth('github')}
          disabled={!!socialPending || pending}
        >
          <GithubIcon />
          {socialPending === 'github' ? 'Redirecting…' : 'Continue with GitHub'}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full h-10 text-sm font-medium gap-2.5 border-zinc-200 hover:bg-zinc-50 active:scale-[0.99] transition-all"
          onClick={() => handleOAuth('google')}
          disabled={!!socialPending || pending}
        >
          <GoogleIcon />
          {socialPending === 'google' ? 'Redirecting…' : 'Continue with Google'}
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-background px-3 text-zinc-400">or</span>
        </div>
      </div>

      {/* Email form */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errors.form && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
            {errors.form}
          </p>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-medium text-zinc-700">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className="h-10 text-sm border-zinc-200 focus-visible:ring-[#059669]/30 focus-visible:border-[#059669]"
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-xs font-medium text-zinc-700">
              Password
            </Label>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className="h-10 text-sm border-zinc-200 focus-visible:ring-[#059669]/30 focus-visible:border-[#059669]"
            aria-invalid={!!errors.password}
          />
          {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
        </div>

        <Button
          type="submit"
          className="w-full h-10 bg-[#0c0c0e] hover:bg-zinc-800 active:scale-[0.99] text-sm font-medium transition-all"
          disabled={pending || !!socialPending}
        >
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  );
}

function GithubIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
      <path d="M7.5 0C3.36 0 0 3.36 0 7.5c0 3.31 2.15 6.12 5.13 7.12.37.07.51-.16.51-.36v-1.27c-2.09.46-2.53-.99-2.53-.99-.34-.87-.83-1.1-.83-1.1-.68-.46.05-.45.05-.45.75.05 1.15.77 1.15.77.67 1.15 1.75.82 2.18.63.07-.49.26-.82.47-1.01-1.67-.19-3.42-.83-3.42-3.7 0-.82.29-1.49.77-2.01-.08-.19-.33-.95.07-1.99 0 0 .63-.2 2.06.77A7.18 7.18 0 017.5 3.6c.64.003 1.28.087 1.88.255 1.43-.97 2.06-.77 2.06-.77.4 1.04.15 1.8.07 1.99.48.52.77 1.19.77 2.01 0 2.88-1.75 3.51-3.43 3.7.27.23.51.69.51 1.39v2.06c0 .2.14.44.52.36C12.86 13.62 15 10.81 15 7.5 15 3.36 11.64 0 7.5 0z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
      <path d="M14.5 7.67c0-.5-.04-1-.13-1.47H7.5v2.78h3.93a3.35 3.35 0 01-1.46 2.2v1.83h2.36c1.38-1.27 2.17-3.14 2.17-5.34z" fill="#4285F4"/>
      <path d="M7.5 15c1.98 0 3.64-.66 4.85-1.78l-2.36-1.84c-.65.44-1.49.7-2.49.7-1.91 0-3.53-1.29-4.11-3.03H.95v1.9A7.5 7.5 0 007.5 15z" fill="#34A853"/>
      <path d="M3.39 9.05A4.51 4.51 0 013.15 7.5c0-.54.1-1.06.24-1.55V4.05H.95A7.5 7.5 0 000 7.5c0 1.21.29 2.35.95 3.45l2.44-1.9z" fill="#FBBC04"/>
      <path d="M7.5 2.97a4.06 4.06 0 012.87 1.12l2.14-2.14A7.22 7.22 0 007.5 0 7.5 7.5 0 00.95 4.05l2.44 1.9C3.97 4.26 5.59 2.97 7.5 2.97z" fill="#EA4335"/>
    </svg>
  );
}
