import Link from "next/link";
import { ScrollToRailLink } from "@/components/ScrollToRailLink";

interface FooterProps {
  /** Show the subtle scroll cue to the homepage Rail section (desktop only). */
  showRailCue?: boolean;
}

export function Footer({ showRailCue = false }: FooterProps) {
  return (
    <footer className="px-page-margin-mobile md:px-page-margin py-gutter-md bg-light-surface flex flex-wrap items-center justify-between gap-gutter-md text-light-on-surface-variant shrink-0">
      <span className="font-label text-label-sm uppercase">VANTA © 2026 — VANTA.SHOPPING</span>

      {showRailCue && (
        <ScrollToRailLink
          testId="scroll-to-rail"
          className="hidden desk:inline-flex items-center gap-1.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors whitespace-nowrap"
        >
          <span>SCROLL TO EXPLORE THE RAIL</span>
          <span aria-hidden="true">↓</span>
        </ScrollToRailLink>
      )}

      <div className="flex items-center gap-gutter-lg">
        <Link href="/" className="font-label text-label-sm uppercase hover:text-light-on-surface transition-colors">
          RUNWAY
        </Link>
        <ScrollToRailLink className="font-label text-label-sm uppercase hover:text-light-on-surface transition-colors">
          THE RAIL
        </ScrollToRailLink>
        <Link href="/about#materials" className="font-label text-label-sm uppercase hover:text-light-on-surface transition-colors">
          FABRIC
        </Link>
      </div>
    </footer>
  );
}
