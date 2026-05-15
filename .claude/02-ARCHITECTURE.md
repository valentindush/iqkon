# 02 — Architecture

## Architectural Principles

1. **Monolith over microservices** — solo dev shipping fast
2. **Server Actions over API routes** for internal mutations
3. **Provider abstraction** for swappable AI generators
4. **Stateless server, persistent storage** — no in-memory state
5. **Edge-cacheable static pages** — landing, pricing, blog
6. **Background jobs for slow operations** — export pipeline runs async

## Tech Stack Rationale

### Framework: Next.js 16 (App Router)

**Why:** Server Actions eliminate the need for separate API endpoints for most mutations. Streaming SSR for fast initial loads. Edge runtime support for global performance. Tight TypeScript integration. Vercel deployment is one click.

### Database: PostgreSQL via Supabase

**Why:** Postgres is the right default. Supabase provides managed Postgres with generous free tier, point-in-time recovery, and easy connection pooling. Used only as a database here — not for auth.

### ORM: Drizzle

**Why:** Lighter than Prisma, no codegen step, full TypeScript inference. Migrations are SQL files (more predictable). Better Auth officially supports it.

### Auth: Better Auth

**Why over Supabase Auth:**
- Better TypeScript ergonomics
- More auth methods out of the box (passkeys, magic links, OAuth)
- Self-contained — you own the user data
- No per-user pricing
- Multi-tenancy built in if needed later

**Why over Clerk:**
- Free, no per-user cost
- Self-hosted (no vendor lock-in)
- Data lives in your own database

### Storage: Supabase Storage

**Why:** Same dashboard as the DB. S3-compatible. Generous free tier (1GB). Public bucket for generated SVGs (with signed URLs for downloads). Private bucket for export ZIPs (auto-cleaned after 7 days).

### AI: Dual Provider System

**Primary (MVP): Claude (Anthropic SDK)**
- Cheap per generation (~$0.03-0.05)
- Excellent at structured SVG output for clean geometric logos
- Already paying for it during development
- No additional vendor relationship needed for MVP

**Secondary (Pro tier): Recraft V4 Vector**
- Only model with native SVG output
- Higher quality for complex logos
- More expensive (~$0.08/gen)
- Adds as a "Pro" or premium tier

**Why abstraction:** Easy to swap models, A/B test quality, route based on user tier or credit balance.

### Payments: Polar.sh

**Why over Stripe direct:**
- Native credit-based billing support (saves weeks of dev)
- Merchant of Record (handles all global tax compliance)
- 4% + $0.40 per transaction (cheaper than Lemon Squeezy)
- Developer-first APIs
- Stripe-powered under the hood (reliable)

**Why over Lemon Squeezy:**
- 20% cheaper fees
- Better credit/usage billing primitives
- Cleaner TypeScript SDK

### Image Processing: Sharp

**Why:** Industry standard. Fast (uses libvips C library). Excellent SVG-to-raster rendering. Native to Node.js. Used by Vercel/Next.js internally for image optimization.

### Archiving: archiver (npm)

**Why:** Standard streaming ZIP creation in Node. No external dependencies, no native compilation.

## Data Flow Diagrams

### Generation Flow

```
User Input (form)
   ↓
Server Action: generateLogo
   ↓
1. Validate input (Zod)
   ↓
2. Check credits (atomic check + deduct)
   ↓
3. Build prompt (from template + user inputs)
   ↓
4. Call AI Provider abstraction
   ├─ Claude: SDK call, parse SVG response
   └─ Recraft: API call, fetch SVG URL
   ↓
5. Sanitize all 4 SVGs (DOMPurify server-side)
   ↓
6. Store SVGs to Supabase Storage
   ↓
7. Save generation record to DB
   ↓
8. Return generation ID + SVG URLs to client
   ↓
9. Client renders SVGs inline
```

### Export Flow

```
User clicks "Export" on a generation
   ↓
Server Action: exportLogo
   ↓
1. Verify user owns the generation
   ↓
2. Fetch SVG from Supabase Storage
   ↓
3. Pipeline (Sharp):
   ├─ iOS sizes (20-1024px PNG)
   ├─ Android sizes (48-512px PNG)
   ├─ Web favicons (16, 32, 48 + .ico)
   ├─ Apple Touch icons
   ├─ PWA manifest icons
   ├─ App Store 1024x1024
   ├─ Play Store 512x512
   ↓
4. Bundle into ZIP (archiver)
   ↓
5. Upload ZIP to Supabase Storage (private bucket)
   ↓
6. Return signed download URL (1hr expiry)
   ↓
7. Client triggers download
```

### Credit Top-Up Flow

```
User picks credit pack
   ↓
Server Action: createCheckout (Polar SDK)
   ↓
Polar checkout URL returned
   ↓
User redirected to Polar
   ↓
User completes payment
   ↓
Polar redirects back to /billing/success
   ↓
[Async] Polar webhook hits /api/webhooks/polar
   ↓
1. Verify webhook signature
   ↓
2. Match order to user
   ↓
3. Atomic credit balance update
   ↓
4. Record transaction
```

## Performance Considerations

- **Generation:** 15-45 seconds. Show progress UI. Don't block UI thread.
- **Export:** 5-10 seconds. Same.
- **SVG rendering in browser:** instant, but use `dangerouslySetInnerHTML` only after server-side sanitization.
- **DB connection pooling:** Use Supabase pooler URL (port 6543) for serverless.

## Security Considerations

- **SVG sanitization:** ALL generated SVGs must pass through DOMPurify (server-side) before storage. Strip `<script>`, `on*` attributes, `xlink:href` external refs.
- **CSRF:** Better Auth handles this for auth. Server Actions have CSRF protection by default.
- **Rate limiting:** Use Upstash Redis or in-memory with deployment-aware fallback. Limit `generate` endpoint to 10/hour per user.
- **Credit double-spend:** Use Postgres `SELECT ... FOR UPDATE` within transaction when deducting credits.
- **Webhook verification:** Polar webhooks must verify HMAC signature header before processing.
- **File upload limits:** N/A for MVP (no user uploads); only outputs.

## Deployment

- **Hosting:** Vercel
- **Region:** US East (closest to most US users; switch to multi-region if needed)
- **Build command:** `pnpm build`
- **Environment:** Production env vars set in Vercel dashboard
- **Database:** Supabase project in same region
- **Background jobs:** None needed for MVP (everything runs in request lifecycle)
- **Monitoring:** Vercel Analytics + Sentry for errors

## Future Architecture Considerations

- **Background queue:** Add BullMQ + Upstash Redis when generation volume grows
- **CDN for SVGs:** Add Cloudflare in front of Supabase Storage
- **Read replicas:** Supabase scaling if DB becomes bottleneck
- **Multi-region:** Vercel Edge Functions for global low-latency
