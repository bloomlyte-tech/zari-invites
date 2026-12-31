import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-clip bg-[radial-gradient(circle_at_50%_40%,#171410_0%,#0B0B0C_55%,#060607_100%)] px-6 py-16 text-center text-[#FAF6F0]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border border-[#C8A24A]/15 m-4 rounded-sm"
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-8">
        <Image
          src="/brand/zari-logo.svg"
          alt="Zari — Bloomlite Technologies"
          width={320}
          height={320}
          priority
          unoptimized
          className="h-auto w-64 sm:w-80 select-none"
        />

        <div className="flex flex-col items-center gap-3">
          <p className="font-serif text-xl sm:text-2xl font-normal tracking-wide text-[#F2D88F]">
            Interactive Digital Invitations Crafted for Every Culture
          </p>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#FAF6F0]/65">
            Bloomlite Technologies · zari.bloomlite.com
          </p>
        </div>

        <nav
          aria-label="Primary actions"
          className="flex flex-wrap items-center justify-center gap-4 pt-2"
        >
          <Link
            href="/demo"
            className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#C8A24A] bg-[#C8A24A] px-7 text-xs font-medium uppercase tracking-[0.18em] text-[#0B0B0C] transition-opacity hover:opacity-90"
          >
            Explore Demos
          </Link>
          <Link
            href="/create"
            className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-[#C8A24A]/65 bg-transparent px-7 text-xs font-medium uppercase tracking-[0.18em] text-[#F2D88F] transition-colors hover:border-[#F2D88F] hover:bg-[#C8A24A]/10"
          >
            Create Invitation
          </Link>
        </nav>

        <p className="pt-8 text-[10px] uppercase tracking-[0.2em] text-[#FAF6F0]/45">
          @zari_invites · Multi-Script · Multi-Currency · Global Timezones
        </p>
      </div>
    </main>
  );
}
