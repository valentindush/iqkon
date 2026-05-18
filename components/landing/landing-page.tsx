'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CREDIT_PACKS } from '@/lib/polar';
import { cn } from '@/lib/utils';

interface LandingPageProps {
  isLoggedIn: boolean;
}

export function LandingPage({ isLoggedIn }: LandingPageProps) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Nav isLoggedIn={isLoggedIn} />
      <Hero isLoggedIn={isLoggedIn} />
      <Problems />
      <HowItWorks />
      {/* <Showcase /> */}
      <Pricing isLoggedIn={isLoggedIn} />
      <FAQ />
      <Footer />
    </div>
  );
}

/* ── Nav ──────────────────────────────────────────────────── */

function Nav({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
        <div className="flex items-center">
          <img src="/favicon.svg" alt="iqkon" className="h-24 w-auto" />
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How it works</a>
          <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
          <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
        </nav>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <Link
              href="/generate"
              className="h-8 px-4 rounded-lg bg-foreground text-background text-xs font-semibold hover:opacity-80 transition-opacity flex items-center"
            >
              Go to app →
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="h-8 px-4 rounded-lg bg-foreground text-background text-xs font-semibold hover:opacity-80 transition-opacity flex items-center"
              >
                Try free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/* ── Hero ─────────────────────────────────────────────────── */

function Hero({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="max-w-6xl mx-auto px-5 pt-20 pb-16 md:pt-28 md:pb-24">
      <div className="grid md:grid-cols-[1fr_420px] gap-12 items-center">
        <div className="space-y-7">
          <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-foreground text-balance">
            App icons for devs.<br />Done in seconds.
          </h1>

          <p className="text-lg text-muted-foreground leading-relaxed max-w-[48ch]">
            Stop fighting Figma. Generate clean, geometric logos tuned for the dev/founder aesthetic — then export every format you need in one click.
          </p>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <Link
              href={isLoggedIn ? '/generate' : '/signup'}
              className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-[#f26419] hover:bg-[#ea580c] text-white text-sm font-semibold transition-colors active:scale-[0.98]"
            >
              {isLoggedIn ? 'Go to generator →' : 'Get started for free'}
            </Link>
            
          </div>

          <div className="flex items-center gap-6 pt-2">
            {[
              { label: 'iOS, Android, web', icon: '📦' },
              { label: 'True SVG output', icon: '◈' },
              { label: 'One-click ZIP', icon: '⬇' },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-1.5">
                <span className="text-[#f26419] text-xs">{f.icon}</span>
                <span className="text-xs text-muted-foreground">{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hero visual — logo mosaic */}
        <div className="hidden md:grid grid-cols-4 gap-2.5">
          {DEMO_LOGOS.map((src, i) => (
            <div
              key={i}
              className="aspect-square rounded-xl border border-border bg-card flex items-center justify-center p-4 hover:border-[#f26419]/30 transition-colors"
            >
              <img src={src} alt="" className="w-full h-full object-contain" draggable={false} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Problems ─────────────────────────────────────────────── */

function Problems() {
  return (
    <section className="border-y border-border bg-secondary/30">
      <div className="max-w-6xl mx-auto px-5 py-12">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-8">
          Sound familiar?
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              pain: 'Figma takes forever',
              fix: 'Describe your product. Get 4 variations in 20 seconds.',
            },
            {
              pain: 'Generic AI logos look corporate',
              fix: 'Tuned for Linear/Vercel aesthetics — not restaurants.',
            },
            {
              pain: 'Multi-format export is painful',
              fix: 'One click. ZIP with iOS, Android, favicons, Play Store.',
            },
          ].map((item) => (
            <div key={item.pain} className="space-y-2">
              <p className="text-sm text-muted-foreground line-through decoration-muted-foreground/50">{item.pain}</p>
              <p className="text-sm font-medium text-foreground">{item.fix}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── How it works ─────────────────────────────────────────── */

function HowItWorks() {
  return (
    <section id="how-it-works" className="max-w-6xl mx-auto px-5 py-20">
      <div className="max-w-xs mb-12">
        <p className="text-xs font-medium text-[#f26419] uppercase tracking-widest mb-2">How it works</p>
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Three steps. One minute.</h2>
      </div>

      <div className="grid md:grid-cols-3 gap-px bg-border rounded-2xl overflow-hidden">
        {[
          {
            step: '01',
            title: 'Describe your product',
            body: 'Name, description, logo type, style, and color. No prompting required — structured inputs get better results.',
          },
          {
            step: '02',
            title: 'Get 4 variations',
            body: 'Recraft V4 Vector generates four distinct interpretations. Pick the one that fits, or regenerate.',
          },
          {
            step: '03',
            title: 'Export everything',
            body: 'One ZIP: App Store 1024px, iOS @3x, Android adaptive, web favicons, PWA icons, OG image. Xcode-ready.',
          },
        ].map((s) => (
          <div key={s.step} className="bg-background p-8 space-y-3">
            <p className="text-4xl font-bold text-border tabular-nums leading-none">{s.step}</p>
            <h3 className="text-base font-semibold text-foreground">{s.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Showcase ─────────────────────────────────────────────── */

function Showcase() {
  return (
    <section className="bg-foreground py-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 mb-10">
        <p className="text-xs font-medium text-[#f26419] uppercase tracking-widest mb-2">Examples</p>
        <h2 className="text-2xl font-bold text-background tracking-tight">
          The dev/founder aesthetic.
        </h2>
        <p className="text-sm text-background/50 mt-1">Generated with iqkon. Minimal, geometric, ownable.</p>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 px-5 md:px-0 md:max-w-6xl md:mx-auto md:grid md:grid-cols-8 md:overflow-visible">
        {DEMO_LOGOS.map((src, i) => (
          <div
            key={i}
            className="shrink-0 w-28 md:w-auto aspect-square rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center p-5 hover:bg-white/10 transition-colors"
          >
            <img src={src} alt="" className="w-full h-full object-contain" draggable={false} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Pricing ──────────────────────────────────────────────── */

function Pricing({ isLoggedIn }: { isLoggedIn: boolean }) {
  const packs = Object.values(CREDIT_PACKS);

  return (
    <section id="pricing" className="max-w-5xl mx-auto px-5 py-20">
      <div className="mb-12">
        <p className="text-xs font-medium text-[#f26419] uppercase tracking-widest mb-2">Pricing</p>
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Credits, not subscriptions.</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Buy when you need. Credits never expire. Exports are always free.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1.35fr_1fr_1fr] gap-3 items-stretch mb-6">
        {packs.map((pack) => (
          <div
            key={pack.id}
            className={cn(
              'flex flex-col rounded-2xl p-5',
              pack.popular
                ? 'bg-[#7c2d12] text-white'
                : 'border border-border bg-card'
            )}
          >
            {pack.popular && (
              <p className="text-[10px] font-semibold text-orange-400 uppercase tracking-widest mb-3">Most popular</p>
            )}
            <p className={cn('text-sm font-semibold mb-3', pack.popular ? 'text-white' : 'text-foreground')}>
              {pack.label}
            </p>
            <p className={cn('font-bold tabular-nums tracking-tight mb-1', pack.popular ? 'text-5xl text-white' : 'text-2xl text-foreground')}>
              ${pack.priceUsd}
            </p>
            <p className={cn('text-xs mb-4', pack.popular ? 'text-orange-200/80' : 'text-muted-foreground')}>
              {pack.credits} generations · ${(pack.priceUsd / pack.credits).toFixed(2)}/gen
            </p>
            <Link
              href={isLoggedIn ? '/billing' : '/signup'}
              className={cn(
                'mt-auto w-full h-9 rounded-xl text-xs font-semibold flex items-center justify-center transition-all active:scale-[0.98]',
                pack.popular
                  ? 'bg-white text-[#7c2d12] hover:bg-orange-50'
                  : 'bg-foreground text-background hover:opacity-80'
              )}
            >
              {isLoggedIn ? 'Buy' : 'Get started'}
            </Link>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="w-1.5 h-1.5 rounded-full bg-[#f26419]/50" />
        New accounts get 3 free credits — no card required
      </div>
    </section>
  );
}

/* ── FAQ ──────────────────────────────────────────────────── */

const FAQ_ITEMS = [
  {
    q: 'What makes iqkon different from Looka or Brandmark?',
    a: "Those tools are built for restaurants, fitness brands, and hair salons — the output looks corporate and dated. iqkon is tuned for the dev/founder aesthetic: geometric, minimal, clean. The reference brands are Linear, Vercel, Supabase, Stripe — not TGI Fridays.",
  },
  {
    q: 'Is it really SVG? Can I edit it?',
    a: 'Yes. Recraft V4 Vector generates native SVG — not a raster image pretending to be vector. Open it in Figma, Illustrator, or a text editor. Every path is editable.',
  },
  {
    q: 'What formats does the export ZIP include?',
    a: 'iOS (all sizes + Xcode Contents.json), Android (mipmap-mdpi through xxxhdpi + adaptive icons + Play Store 512px), Web (favicons 16/32/48, Apple Touch 180, PWA 192/512 maskable, OG image 1200×630), Windows (.ico), and the original SVG.',
  },
  {
    q: 'Do credits expire?',
    a: "No. Buy once, use whenever. There's no monthly pressure.",
  },
  {
    q: 'Who owns the generated logos?',
    a: 'You do. No attribution required. Use them commercially, modify them, ship them.',
  },
  {
    q: 'What if the output quality isn\'t what I expected?',
    a: "Regenerate — it costs 1 credit and you'll get 4 new variations. Prompt quality matters: the more specific your description, logo type, and style selection, the stronger the output.",
  },
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="max-w-3xl mx-auto px-5 py-20">
      <div className="mb-10">
        <p className="text-xs font-medium text-[#f26419] uppercase tracking-widest mb-2">FAQ</p>
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Common questions</h2>
      </div>

      <div className="divide-y divide-border">
        {FAQ_ITEMS.map((item, i) => (
          <div key={i} className="py-4">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between gap-4 text-left group"
            >
              <span className="text-sm font-medium text-foreground group-hover:text-[#f26419] transition-colors">
                {item.q}
              </span>
              <span className={cn(
                'text-muted-foreground transition-transform duration-200 shrink-0',
                open === i ? 'rotate-45' : ''
              )}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </span>
            </button>
            {open === i && (
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed pr-8">
                {item.a}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Footer ───────────────────────────────────────────────── */

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="max-w-6xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="iqkon" className="h-24 w-auto" />
          <span className="text-xs text-muted-foreground">© 2025 iqkon</span>
        </div>
        <div className="flex items-center gap-5">
          <a href="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
          <a href="/terms" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms</a>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-foreground transition-colors">X / Twitter</a>
        </div>
      </div>
    </footer>
  );
}

const DEMO_LOGOS = [
  '/examples/Beacon.svg',
  '/examples/Nexus.svg',
  '/examples/atlas.svg',
  '/examples/cypher.svg',
  '/examples/flux.svg',
  '/examples/onyx.svg',
  '/examples/radar.svg',
  '/examples/sprout.svg',
];
