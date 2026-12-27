import Link from "next/link";
import { CartIndicator } from "@/components/CartIndicator";

/**
 * Minimal header: VANTA wordmark on the left, BAG indicator on the right.
 */
export function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin-mobile md:px-page-margin h-14 desk:h-16 flex items-center justify-between gap-gutter-sm shrink-0">
      <Link
        href="/"
        className="font-display text-headline-md text-light-on-surface tracking-tight uppercase"
        aria-label="VANTA home"
      >
        VANTA
      </Link>

      <CartIndicator />
    </header>
  );
}
