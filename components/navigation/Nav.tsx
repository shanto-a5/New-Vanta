import Link from "next/link";
import { CartIndicator } from "@/components/CartIndicator";

/**
 * Minimal header: VANTA wordmark on the left, BAG indicator on the right.
 * `className` lets the page override the sticky behaviour for the mobile copy.
 */
export function Nav({ className = "" }: { className?: string }) {
  return (
    <header
      className={`sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin-mobile md:px-page-margin h-14 desk:h-16 flex items-center justify-between gap-gutter-sm shrink-0 ${className}`.trim()}
    >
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
