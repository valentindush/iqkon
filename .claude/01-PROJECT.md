# 01 — Project Overview

## The Problem

Developers and founders building modern SaaS, AI apps, and dev tools have a real pain when it comes to logos and app icons:

- **Designers cost too much** for solo devs and indie hackers
- **Figma/Illustrator takes too long** when you just need an icon
- **Generic AI logo tools** (Looka, Brandmark, LogoAI, Tailor Brands) are built for restaurants, fitness brands, hair salons. The output looks corporate and dated.
- **Image generation tools** (Midjourney, DALL-E) produce raster PNGs that can't be edited, don't scale, and require manual cleanup
- **Multi-format export is painful** — devs need iOS sizes, Android sizes, favicons, Play Store icons, App Store icons. Most tools force them to manually export each one.

## The Solution

A focused logo generator that:

1. **Understands the dev/founder aesthetic** — clean, geometric, minimal, modern (Linear, Vercel, Raycast, Supabase, Stripe, Clerk, Resend)
2. **Outputs true SVG** — fully editable vector graphics, not raster pretending to be vector
3. **Exports everything at once** — one click downloads a ZIP with every size/format needed for App Store, Play Store, iOS, Android, web favicons, PWA, Apple Touch icons
4. **Removes the prompting burden** — structured inputs (name, vibe, color) instead of asking users to write AI prompts
5. **Lives outside designer software** — devs and founders never have to open Figma

## Target Users

**Primary:**
- Indie hackers and solo developers shipping side projects
- Bootstrapped SaaS founders launching MVPs
- Build-in-public devs on X/Twitter

**Secondary:**
- Small teams launching new products
- Hackathon participants
- Open-source maintainers needing project logos

## Positioning Statement

> "Stop fighting Figma for app icons. Generate clean, dev-aesthetic logos in seconds — exported in every format you need."

## What This Is NOT

- Not a full brand identity tool (no business cards, letterheads, social media kits for MVP)
- Not for non-tech industries (restaurants, real estate, fitness, etc.)
- Not a complex design editor (limited edit capabilities, just enough to refine)
- Not a free unlimited tool (credit-based)

## MVP Scope (4 Weeks)

### Must Have

- [x] Email/password + Google + GitHub OAuth (via Better Auth)
- [x] Structured logo input form (name, description, type, vibe, colors)
- [x] AI generation via Claude (primary) with provider abstraction for Recraft later
- [x] 4 variations per generation
- [x] Live SVG preview in browser
- [x] Basic refinement (regenerate, change colors)
- [x] Multi-format export (iOS, Android, web, favicon, App Store, Play Store)
- [x] One-click ZIP download
- [x] Polar.sh credit system (10/30/100 credit packs)
- [x] Generation history (saved to account)
- [x] Landing page with demo

### Nice to Have (V1.5)

- [ ] Recraft V4 Vector as "Pro" generation option
- [ ] Brand kit (save colors/fonts across generations)
- [ ] Element-level remixing (pick parts from different variations)
- [ ] Background pattern generator (matching wallpapers for social)

### Not in MVP

- [ ] Team/organization accounts
- [ ] Public gallery of generations
- [ ] Logo style training (custom styles)
- [ ] Animated logos / Lottie export
- [ ] Mobile app
- [ ] Affiliate program

## Success Metrics (First 90 Days)

- 1,000 sign-ups
- 100 paying users
- 50 testimonials from devs on X
- $2,000 MRR equivalent through credits
- 30% of users return for a second generation

## Pricing Model

Credit-based, no subscriptions for MVP:

- **Free tier:** 3 credits on sign-up (try before you buy)
- **Starter:** 10 credits — $9
- **Builder:** 30 credits — $19
- **Pro:** 100 credits — $49
- **Studio:** 250 credits — $99

1 credit = 1 generation batch (4 variations).

Export pipeline is included — no extra cost to download all formats.

## Distribution Strategy

- **Primary channel:** X (Twitter) — build in public, before/after demos, indie hacker community
- **Secondary:** Product Hunt launch at week 4-6
- **Tertiary:** Submit to indie hacker newsletters, Hacker News (Show HN)
- **Long-term:** SEO content on "how to design app icons", "best app icon sizes", etc.
