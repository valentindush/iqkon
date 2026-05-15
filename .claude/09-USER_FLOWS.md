# 09 — User Flows & Key Screens

## Overview

This doc maps every key user journey and the screens involved. The product is intentionally narrow — three core screens drive 90% of usage: **Generate**, **Results**, **Export**.

## Primary Flows

### Flow 1: New User → First Generation

```
Landing page
   ↓ [Click "Try Free"]
Sign-up modal
   ↓ [Sign up with Google / GitHub / email]
   ↓ [3 free credits granted automatically]
/generate (form screen)
   ↓ [Fill in app name + description, pick logo type + style + color]
   ↓ [Click "Generate"]
   ↓ [Loading state ~15s]
/generate (results screen — 4 variations shown)
   ↓ [Click on a variation to select]
Editor panel (right side)
   ↓ [Optionally tweak colors / regenerate]
   ↓ [Click "Export"]
   ↓ [Loading state ~5s]
Download triggered automatically (.zip)
   ↓
Success state with "Generate another" CTA
```

**Total time:** ~60 seconds from landing to download.

### Flow 2: Returning User → Buy More Credits

```
/generate (out of credits)
   ↓ [Inline modal: "You're out of credits"]
   ↓ [Click "Buy credits"]
/billing
   ↓ [Pick a pack — Starter / Builder / Pro / Studio]
   ↓ [Click "Buy"]
Polar checkout (hosted by Polar.sh)
   ↓ [Complete payment]
/billing/success
   ↓ [Credits arrive via webhook within ~5 seconds]
/generate
   ↓ [Continue generating]
```

### Flow 3: Returning User → Re-export Old Logo

```
/history
   ↓ [Browse past generations as grid]
   ↓ [Click a generation card]
Generation detail page
   ↓ [See all 4 variations + selected one]
   ↓ [Click "Export" on any variation]
   ↓ [Loading state]
Download triggered
```

## Screen Inventory

### Public

1. **`/`** — Landing page
2. **`/pricing`** — Pricing page (also embedded on landing)
3. **`/login`** — Sign-in page
4. **`/signup`** — Sign-up page

### Authenticated

5. **`/generate`** — Main generator (form + results)
6. **`/history`** — Past generations list
7. **`/history/[id]`** — Single generation detail
8. **`/billing`** — Credit packs + buy
9. **`/billing/success`** — Post-checkout confirmation
10. **`/settings`** — Account settings (email, password, sign-out)

## Detailed Screen Specs

### Landing Page (`/`)

**Hero:**
- Big headline: "App icons for devs and founders. Done in seconds."
- Subhead: "Stop fighting Figma. Generate clean, modern logos and export every format you need — iOS, Android, Play Store, App Store, favicon, all in one click."
- CTA: "Try free — no credit card needed"
- Hero visual: animated demo or before/after carousel

**Section 1: Problem/Solution**
- 3 columns showing the pain (Figma is slow / generic AI tools are corporate / multi-format export is painful) → with checkmarks for the solution

**Section 2: How it works**
- 3-step illustration: Input → Generate → Export

**Section 3: Aesthetic showcase**
- Grid of 12 generated logos showing range of styles
- "Built for the brands of tomorrow" — show Linear, Vercel, etc. style aesthetic

**Section 4: Pricing**
- Embedded pricing table

**Section 5: FAQ**
- Common questions about credits, formats, ownership of generated logos, etc.

**Footer:**
- Standard links, X handle, contact

### Sign-up / Sign-in (`/signup`, `/login`)

- Clean centered card
- Email + password fields
- "Continue with Google" button
- "Continue with GitHub" button
- Link to switch between sign-in / sign-up
- Forgot password link
- Show "3 free credits to start" on signup

### Generate (`/generate`) — Form State

**Layout:** Two-column on desktop, single column on mobile

**Left column (form):**
- App name input (required)
- One-line description (required, 50-150 chars)
- Logo type — visual picker (8 cards with example icons)
- Style — visual picker (12 cards with example styles)
- Color palette — primary color picker (required), optional secondary/accent
- Quality toggle: Standard (1 credit, Claude) | Pro (3 credits, Recraft) — disabled if not enough credits
- Generate button (disabled until form valid, shows credit cost)

**Right column (info / preview area):**
- Empty state: "Your variations will appear here"
- Credit balance display
- Recent history (last 3 generations as thumbnails)

### Generate (`/generate`) — Results State

After clicking Generate, the screen shifts to results view:

**Top:**
- Back button (returns to form, preserves inputs)
- Generation info: app name + style used

**Center: 4 variations grid**
- Each card shows SVG rendered + variation number
- Hover state: subtle scale
- Click to select → highlight border + open editor on right

**Right panel (when variation selected):**
- Large preview of selected variation
- Inline edit options:
  - Color swap (change primary, secondary, accent)
  - "Regenerate variations" (uses 1 credit)
- "Export" button (primary CTA) → opens export modal
- "Save to history" (automatic, no action needed)

### Export Modal

- Preview of selected logo
- Platforms checklist (all checked by default):
  - [✓] iOS (App Store + all device sizes)
  - [✓] Android (Play Store + adaptive icons)
  - [✓] Web (favicons + PWA)
  - [✓] Windows (.ico)
- Estimated size: ~2-5MB ZIP
- "Download all" button (primary)
- Note: "Export is free — only generation uses credits"

### History (`/history`)

- Grid of past generations (4 columns on desktop, 1 on mobile)
- Each card shows: selected variation thumbnail, app name, date, style
- Click → opens generation detail
- Empty state: "No generations yet. Make your first one →"
- Infinite scroll / pagination at 20 per page

### Generation Detail (`/history/[id]`)

- Header: app name, date, inputs used
- 4 variations shown (same as results screen)
- Re-select / re-export any variation
- "Regenerate with same inputs" button (uses credits)
- Delete generation (with confirmation)

### Billing (`/billing`)

**Credit balance card** at top:
- Current balance: "12 credits"
- "Last topped up: 2 days ago, 30 credits ($19)"

**Credit packs grid:**
- 4 cards: Starter / Builder (highlighted as "popular") / Pro / Studio
- Each shows credits, price, per-credit cost
- "Buy" button on each

**Recent transactions** table:
- Date, amount, credits added, status

### Settings (`/settings`)

- Email (read-only, with "Change" option)
- Name
- Connected accounts (Google, GitHub) — connect/disconnect
- Password change (if email auth)
- Delete account (danger zone)

## Component Library Decisions

**Use shadcn/ui** for primitives:
- Button, Input, Select, Dialog, Tabs, Card, Badge, Skeleton

**Custom components:**
- `<VibePicker />` — visual style/type selector
- `<ColorPicker />` — minimal hex input + native color picker fallback
- `<LogoCard />` — variation display card
- `<CreditBalance />` — credit display widget (reusable in nav)
- `<GenerationGrid />` — history grid

## Loading States

- **Generation:** Progressive — show "Analyzing inputs..." → "Generating designs..." → "Refining..." with subtle progress bar (faked but smooth)
- **Export:** Brief spinner with "Preparing files..."
- **Skeleton** components for history page

## Error States

- **Generation failed:** "Something went wrong. We've refunded your credit. Try again?"
- **Out of credits:** Inline modal with "Buy credits" CTA
- **Network error:** Toast with retry
- **Invalid input:** Inline form errors

## Empty States

- **History (no generations):** Illustration + "Make your first logo →"
- **Generate (no credits):** Banner above form + Buy credits CTA

## Mobile Considerations

The product works on mobile but is **desktop-optimized** since the export workflow is more useful on dev machines. Mobile users should still be able to:
- Sign up / sign in
- Generate a logo
- Preview variations
- Buy credits
- Download ZIP (browser handles this)

Defer to desktop for V1.5: bulk operations, brand kit management.

## Build-in-Public Touches

These touches resonate with the X/indie-hacker audience:

- "Built by [your handle] in [N] days" footer link to X
- Open changelog page (`/changelog`)
- Public roadmap link (Polar's built-in features list or Notion)
- "Powered by Claude + Recraft" footnote (transparent about tech)
