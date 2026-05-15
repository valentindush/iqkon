# CLAUDE.md

This file provides context to Claude Code when working on this project.

## Project Summary

An AI-powered logo and app icon generator built specifically for **developers and founders** building modern SaaS, AI apps, and dev tools. Unlike generic AI logo tools (Looka, Brandmark, etc.) that are built for restaurants and hair salons, this product is tuned for the clean, minimal, geometric aesthetic seen in brands like Linear, Vercel, Raycast, Supabase, and Stripe.

**Core value proposition:** Generate production-ready logos and export them in every format/size needed for App Store, Play Store, iOS, Android, Windows, web, and favicons — in one click.

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript, Server Actions)
- **Database:** PostgreSQL via Supabase
- **ORM:** Drizzle ORM
- **Auth:** Better Auth (NOT Supabase Auth)
- **Storage:** Supabase Storage (SVGs, exported zips)
- **AI Generation:** Dual provider system
  - Claude (Anthropic SDK) — primary for MVP
  - Recraft V4 Vector API — secondary/Pro tier
- **Payments:** Polar.sh (credit-based billing, Merchant of Record)
- **Image Processing:** Sharp (for raster export)
- **Archiving:** Archiver (for ZIP downloads)
- **UI:** Tailwind CSS + shadcn/ui
- **Deployment:** Vercel

## Project Structure

```
/app
  /(marketing)         # public landing, pricing
  /(auth)              # login, signup pages
  /(app)               # authenticated app
    /generate          # main generator
    /history           # past generations
    /billing           # credits + plans
  /api
    /auth/[...all]     # better-auth handler
    /generate          # SVG generation endpoint
    /export            # icon export pipeline
    /webhooks/polar    # credit top-up webhook
/lib
  /auth.ts             # better-auth config
  /db
    /schema.ts         # drizzle schema
    /client.ts         # drizzle client
  /ai
    /providers
      /claude.ts       # Claude SVG provider
      /recraft.ts      # Recraft SVG provider
    /prompts.ts        # prompt templates
    /generator.ts      # provider abstraction
  /export
    /sizes.ts          # platform size definitions
    /processor.ts      # sharp pipeline
    /zipper.ts         # archiver wrapper
  /credits.ts          # credit ledger logic
  /polar.ts            # polar client
  /supabase.ts         # supabase storage client
/components
  /ui                  # shadcn primitives
  /generator           # form, vibe picker, results grid
  /editor              # SVG live editor
  /billing             # credit display, top-up modal
/docs                  # detailed specs (read these!)
```

## Important Reading Order

When starting work on this project, read these docs in order:

1. `docs/01-PROJECT.md` — Vision, target users, MVP scope
2. `docs/02-ARCHITECTURE.md` — Stack rationale and structure decisions
3. `docs/03-DATABASE.md` — Full schema with Drizzle definitions
4. `docs/04-AUTH.md` — Better Auth + Supabase integration
5. `docs/05-AI_PROVIDERS.md` — Dual-provider abstraction (Claude + Recraft)
6. `docs/06-PROMPTS.md` — SVG generation prompt templates
7. `docs/07-PAYMENTS.md` — Polar.sh + credit system
8. `docs/08-EXPORT.md` — Icon export pipeline (sizes, formats)
9. `docs/09-USER_FLOWS.md` — User journeys and key screens

## Code Conventions

- **TypeScript strict mode** — no `any`, no implicit any
- **Server Actions first** — prefer over API routes for mutations
- **API routes** only for webhooks and external integrations
- **Drizzle queries** — never raw SQL unless absolutely necessary
- **Zod** for all input validation
- **Error handling** — use Result-style returns or try/catch with typed errors, never let errors escape silently
- **Files under 300 lines** — split when growing larger
- **No barrel exports** — import directly from source files

## Environment Variables

```env
# Database
DATABASE_URL=
DIRECT_URL=

# Supabase (for storage only)
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

# Better Auth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

# OAuth Providers
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# AI Providers
ANTHROPIC_API_KEY=
RECRAFT_API_KEY=

# Polar
POLAR_ACCESS_TOKEN=
POLAR_WEBHOOK_SECRET=
POLAR_ORGANIZATION_ID=
```

## Commands

```bash
# Development
pnpm dev

# Database
pnpm db:generate    # generate migrations
pnpm db:migrate     # apply migrations
pnpm db:studio      # drizzle studio

# Build
pnpm build
pnpm lint
pnpm typecheck

# Tests
pnpm test
```

## Critical Rules

1. **Never expose generation provider choice in URLs or client code** — the abstraction layer must hide whether Claude or Recraft was used.

2. **Always deduct credits BEFORE generation, refund on failure** — atomic credit transactions to prevent double-spend.

3. **Generated SVGs must be sanitized** — strip any `<script>`, event handlers, or external references before storing.

4. **All file uploads/downloads go through Supabase Storage** — never serve user files from the Next.js server directly.

5. **Webhook signatures must be verified** — Polar webhooks must validate signatures before processing.

6. **Rate limit generation endpoints** — per user, to prevent abuse even with credits.
