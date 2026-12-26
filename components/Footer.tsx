import Link from "next/link";

export function Footer() {
  return (
    <footer className="px-page-margin py-gutter-md bg-light-surface flex items-center justify-between text-light-on-surface-variant">
      <span className="font-label text-label-sm uppercase">VANTA © 2026 — VANTA.SHOPPING</span>
      <div className="flex items-center gap-gutter-lg">
        <Link href="/" className="font-label text-label-sm uppercase hover:text-light-on-surface">
          RUNWAY
        </Link>
        <Link href="/" className="font-label text-label-sm uppercase hover:text-light-on-surface">
          THE RAIL
        </Link>
        <Link href="/" className="font-label text-label-sm uppercase hover:text-light-on-surface">
          FABRIC
        </Link>
      </div>
    </footer>
  );
}