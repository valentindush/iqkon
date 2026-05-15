import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh grid lg:grid-cols-2">
      {/* Left panel — brand side */}
      <div className="hidden lg:flex flex-col justify-between bg-[oklch(0.13_0.03_165)] p-12 text-white">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-7 h-7 rounded-lg bg-[#059669] flex items-center justify-center text-white text-xs font-bold tracking-tight">
            iq
          </span>
          <span className="text-sm font-semibold text-white/90 group-hover:text-white transition-colors">
            iqkon
          </span>
        </Link>

        <div className="space-y-6">
          <blockquote className="text-2xl font-light leading-snug text-white/90 tracking-tight">
            "Stop fighting Figma for app icons. Took me 40 seconds to get a logo I actually shipped."
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-zinc-700 overflow-hidden flex items-center justify-center text-zinc-400 text-sm font-medium">
              MK
            </div>
            <div>
              <p className="text-sm font-medium text-white">Marcus K.</p>
              <p className="text-xs text-zinc-500">Solo founder, devtool startup</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-600">
          © 2025 iqkon. Built for builders.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
