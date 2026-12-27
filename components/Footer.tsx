import Link from "next/link";

export function Footer() {
  return (
    <footer className="px-page-margin-mobile md:px-page-margin py-gutter-md bg-light-surface flex flex-wrap items-center justify-between gap-gutter-md text-light-on-surface-variant shrink-0">
      <span className="font-label text-label-sm uppercase">VANTA © 2026 — VANTA.SHOPPING</span>
      <div className="flex items-center gap-gutter-lg">
        <Link href="/" className="font-label text-label-sm uppercase hover:text-light-on-surface transition-colors">
          RUNWAY
        </Link>
        <Link href="/rail" className="font-label text-label-sm uppercase hover:text-light-on-surface transition-colors">
          THE RAIL
        </Link>
        <Link href="/about#materials" className="font-label text-label-sm uppercase hover:text-light-on-surface transition-colors">
          FABRIC
        </Link>
      </div>
    </footer>
  );
}
