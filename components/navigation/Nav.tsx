"use client";

import Link from "next/link";
import { CartIndicator } from "@/components/CartIndicator";

export function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin-mobile md:px-page-margin h-16 flex items-center justify-between gap-gutter-sm">
      <Link
        href="/"
        className="font-display text-headline-md text-light-on-surface tracking-tight uppercase"
      >
        VANTA
      </Link>

      <nav aria-label="Primary" className="flex items-center gap-gutter-md md:gap-gutter-xl">
        <Link
          href="/"
          className="font-label text-label-md text-light-on-surface-variant uppercase tracking-widest hover:text-light-on-surface transition-colors duration-state-change"
        >
          SHOP
        </Link>
        <Link
          href="/"
          className="font-label text-label-md text-light-on-surface-variant uppercase tracking-widest hover:text-light-on-surface transition-colors duration-state-change"
        >
          ABOUT
        </Link>
      </nav>

      <div className="flex items-center gap-gutter-md">
        <button
          type="button"
          aria-label="Search collection"
          className="inline-flex items-center justify-center w-9 h-9 text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5" />
            <path d="m12.5 12.5 4 4" strokeLinecap="square" />
          </svg>
        </button>
        <CartIndicator />
      </div>
    </header>
  );
}