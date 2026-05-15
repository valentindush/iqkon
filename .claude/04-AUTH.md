# 04 — Authentication (Better Auth)

## Overview

Authentication is handled by **Better Auth**, NOT Supabase Auth. Better Auth uses the Supabase Postgres database directly via Drizzle.

## Why Better Auth

- TypeScript-first, end-to-end type safety
- Self-hosted — no per-user pricing
- Email/password + OAuth + magic links + passkeys in one library
- Multi-tenancy ready (organizations) if needed later
- Works seamlessly with Drizzle adapter

## Installation

```bash
pnpm add better-auth
pnpm add @better-auth/drizzle-adapter
```

## Configuration

File: `/lib/auth.ts`

```typescript
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { db } from '@/lib/db/client';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // turn on after MVP
    minPasswordLength: 8,
  },
  
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },
  
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24,       // refresh daily
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes
    },
  },
  
  trustedOrigins: [
    process.env.BETTER_AUTH_URL!,
  ],
  
  // Hook to grant free credits on signup
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await grantSignupCredits(user.id);
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
```

## Client Setup

File: `/lib/auth-client.ts`

```typescript
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL!,
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
} = authClient;
```

## API Route Handler

File: `/app/api/auth/[...all]/route.ts`

```typescript
import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

export const { GET, POST } = toNextJsHandler(auth);
```

## Middleware (Route Protection)

File: `/middleware.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';

export async function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  
  const pathname = request.nextUrl.pathname;
  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/signup');
  const isProtectedRoute = 
    pathname.startsWith('/generate') ||
    pathname.startsWith('/history') ||
    pathname.startsWith('/billing');
  
  if (!sessionCookie && isProtectedRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  if (sessionCookie && isAuthRoute) {
    return NextResponse.redirect(new URL('/generate', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/generate/:path*',
    '/history/:path*',
    '/billing/:path*',
    '/login',
    '/signup',
  ],
};
```

## Server-Side Session Access

In Server Components / Server Actions:

```typescript
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

export async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session?.user ?? null;
}

// In a Server Component
export default async function GeneratePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  
  return <Generator user={user} />;
}
```

## Client-Side Session Access

```tsx
'use client';

import { useSession } from '@/lib/auth-client';

export function UserMenu() {
  const { data: session, isPending } = useSession();
  
  if (isPending) return <Skeleton />;
  if (!session) return null;
  
  return <div>Hello {session.user.name}</div>;
}
```

## Sign-Up Flow

1. User submits email/password OR clicks OAuth button
2. Better Auth creates user in `user` table
3. `databaseHooks.user.create.after` fires
4. `grantSignupCredits(userId)` runs:
   - Insert row in `user_credits` with balance = 3 (free credits)
   - Insert credit_event with `delta = +3`, `reason = 'signup_grant'`
5. Session cookie set
6. Redirect to `/generate`

## OAuth Provider Setup

### Google
1. Go to Google Cloud Console → Credentials → Create OAuth client ID
2. Application type: Web application
3. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (dev)
   - `https://yourdomain.com/api/auth/callback/google` (prod)
4. Copy client ID and secret to env vars

### GitHub
1. Go to GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
2. Authorization callback URL:
   - `http://localhost:3000/api/auth/callback/github` (dev)
   - `https://yourdomain.com/api/auth/callback/github` (prod)
3. Copy client ID and secret to env vars

## Sign-In/Sign-Up UI

Use Better Auth's built-in UI helpers or build custom forms calling:

```tsx
'use client';

import { signIn, signUp } from '@/lib/auth-client';

async function handleSignUp(email: string, password: string, name: string) {
  const { data, error } = await signUp.email({
    email,
    password,
    name,
    callbackURL: '/generate',
  });
  
  if (error) {
    // handle
  }
}

async function handleGoogleSignIn() {
  await signIn.social({
    provider: 'google',
    callbackURL: '/generate',
  });
}
```

## Security Notes

- **Secrets:** `BETTER_AUTH_SECRET` must be a long random string (32+ bytes). Generate with `openssl rand -base64 32`.
- **HTTPS in production:** Required for secure cookies.
- **CSRF:** Better Auth handles CSRF tokens automatically.
- **Rate limiting:** Login/signup endpoints should be rate-limited (5 attempts per 15 min per IP). Add this in middleware.

## Migration to Email Verification (Post-MVP)

When ready to require email verification:

1. Set `requireEmailVerification: true` in config
2. Configure email provider (Resend recommended):
   ```typescript
   emailVerification: {
     sendVerificationEmail: async ({ user, url }) => {
       await sendEmail({
         to: user.email,
         subject: 'Verify your email',
         html: `<a href="${url}">Verify</a>`,
       });
     },
   },
   ```

## Testing Auth Flows Locally

```bash
# Set env vars
BETTER_AUTH_SECRET=<random-32-bytes>
BETTER_AUTH_URL=http://localhost:3000

# Run migrations (creates better-auth tables)
pnpm db:migrate

# Start dev
pnpm dev
```

Test flows:
1. Sign up with email/password → check `user_credits` row created with 3 credits
2. Sign in
3. Sign in with Google
4. Sign in with GitHub
5. Sign out
6. Try accessing `/generate` while signed out → should redirect
