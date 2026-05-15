# 10 — Build Roadmap

## Overview

Suggested order of building so Claude Code can ship incrementally. Each milestone is independently testable.

## Milestone 0: Project Setup (Day 1)

- [ ] Initialize Next.js 15 project with TypeScript, App Router, Tailwind
- [ ] Install shadcn/ui, initialize
- [ ] Set up Drizzle + connect to Supabase Postgres
- [ ] Configure environment variables (`.env.local` + Vercel)
- [ ] Set up Better Auth with email/password
- [ ] Run first migration (Better Auth tables)
- [ ] Test sign-up flow locally
- [ ] Deploy to Vercel (skeleton)

**Definition of done:** Can sign up, sign in, sign out. App deployed at a real URL.

## Milestone 1: Schema & Credits (Day 2)

- [ ] Add custom schema (generations, transactions, credit_events, user_credits, exports)
- [ ] Run migration
- [ ] Implement `/lib/credits.ts` (deduct, refund, grant, getBalance)
- [ ] Hook into sign-up to grant 3 free credits
- [ ] Build credit balance display component
- [ ] Add to nav

**Definition of done:** New users get 3 credits on signup, balance visible.

## Milestone 2: Generation MVP — Claude Only (Days 3-5)

- [ ] Build provider interface (`/lib/ai/providers/types.ts`)
- [ ] Implement Claude provider
- [ ] Build prompt templates
- [ ] Implement SVG sanitization
- [ ] Set up Supabase Storage buckets (public + private)
- [ ] Build generation Server Action with credit deduction
- [ ] Build generator form UI
- [ ] Build results grid UI (4 variations)
- [ ] Test end-to-end: form → generate → display SVGs

**Definition of done:** User can input, hit generate, see 4 SVG variations, credits deducted.

## Milestone 3: History & Persistence (Day 6)

- [ ] Save generations to DB
- [ ] Store SVGs in Supabase Storage
- [ ] Build `/history` page with grid
- [ ] Build `/history/[id]` detail page
- [ ] Add "View history" link to nav

**Definition of done:** Past generations persist and are browsable.

## Milestone 4: Export Pipeline (Days 7-8)

- [ ] Implement Sharp-based icon generation
- [ ] Implement ICO generation
- [ ] Implement ZIP assembly
- [ ] Build export Server Action
- [ ] Upload ZIP to Supabase private bucket
- [ ] Return signed URLs
- [ ] Build Export modal UI
- [ ] Test downloads work and ZIPs are valid

**Definition of done:** User can export any generation, ZIP downloads correctly with all formats.

## Milestone 5: Payments (Days 9-11)

- [ ] Create Polar account, organization, products
- [ ] Install Polar SDK
- [ ] Build `/billing` page with pack cards
- [ ] Implement createCheckout Server Action
- [ ] Implement webhook handler (signature verification + idempotency)
- [ ] Test webhook with ngrok locally
- [ ] Build `/billing/success` page
- [ ] Test full purchase flow end-to-end

**Definition of done:** User can buy credits, webhook fires, balance updates.

## Milestone 6: Polish & UX (Days 12-14)

- [ ] Refine form UI (visual logo type + style pickers)
- [ ] Add loading states / progress UI for generation
- [ ] Add error states + credit refunds on failure
- [ ] Add inline color editor on selected variation
- [ ] Add "Regenerate" capability
- [ ] Empty states for all pages
- [ ] Mobile responsive testing
- [ ] Rate limiting on generate endpoint

**Definition of done:** Product feels polished and ready to show to users.

## Milestone 7: Landing & Marketing (Days 15-17)

- [ ] Build landing page hero
- [ ] Build "How it works" section
- [ ] Build aesthetic showcase (generate 12 example logos to display)
- [ ] Build pricing section
- [ ] Build FAQ
- [ ] Add demo video/animation
- [ ] Set up analytics (Vercel Analytics or PostHog)
- [ ] SEO basics (meta tags, sitemap, robots.txt)

**Definition of done:** Landing page converts cold visitors to signups.

## Milestone 8: Recraft Provider (Days 18-19)

- [ ] Get Recraft API access
- [ ] Implement Recraft provider
- [ ] Add quality toggle (Standard / Pro) to form
- [ ] Update credit deduction logic (3 credits for Pro)
- [ ] Test Recraft outputs
- [ ] Compare quality with Claude

**Definition of done:** Pro tier works, users can choose between Claude and Recraft.

## Milestone 9: Pre-Launch (Days 20-21)

- [ ] End-to-end QA pass
- [ ] Set up Sentry for error tracking
- [ ] Privacy policy + Terms of service
- [ ] Email templates (signup confirmation, etc.)
- [ ] Set production DNS + SSL
- [ ] Test webhook in production
- [ ] Soft launch: post on X to a few friends

**Definition of done:** Product is production-ready.

## Milestone 10: Launch (Day 22+)

- [ ] Public launch on X (build-in-public thread)
- [ ] Submit to Product Hunt
- [ ] Submit to indie hacker newsletters
- [ ] Respond to feedback in real-time
- [ ] Iterate

## Post-Launch Priorities (V1.5)

Order by user feedback, but likely:

1. Brand kit (save colors/fonts)
2. Better refinement UI (element-level remixing)
3. Background pattern generator
4. Bulk operations (generate variants for related apps)
5. Team accounts
6. Logo animation / Lottie export

## Risk Areas to Watch

- **Generation quality:** If Claude SVGs aren't good enough, prioritize Recraft sooner
- **Sharp on Vercel:** Verify native binary loads correctly; may need to use Vercel's specific build config
- **Webhook reliability:** Have a manual "refresh balance" button as fallback if webhooks lag
- **Credit fraud:** Monitor for abuse — same email signing up multiple times for free credits

## Definition of "Launch-Ready"

The product is launch-ready when:

1. A random dev can land, sign up, generate, export, and download in <2 minutes
2. The output quality is "I'd actually use this for my app" (not "this looks AI-generated")
3. Payments work end-to-end with verified webhook delivery
4. No 500 errors in normal user flows
5. Mobile-friendly enough that you wouldn't be embarrassed if a tweet drove mobile traffic

## Honest Realistic Timeline

For a focused solo dev with this stack: **3-4 weeks** to launch-ready quality. Faster if some milestones are skipped (e.g., launch with Claude only and add Recraft post-launch).

Don't fall into the trap of building too much before launching. **Milestones 0-7 are enough for launch.** Milestones 8+ are improvements.
