"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CartIndicator } from "@/components/CartIndicator";

const links = [
  { href: "/rail", label: "SHOP" },
  { href: "/about", label: "ABOUT" },
];

export function Nav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/rail" ? pathname === "/rail" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin-mobile md:px-page-margin h-14 desk:h-16 flex items-center justify-between gap-gutter-sm shrink-0">
      <Link
        href="/"
        className="font-display text-headline-md text-light-on-surface tracking-tight uppercase"
        aria-label="VANTA home"
      >
        VANTA
      </Link>

      <nav aria-label="Primary" className="hidden desk:flex items-center gap-gutter-md md:gap-gutter-xl">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`font-label text-label-md uppercase tracking-widest transition-colors duration-state-change border-b pb-1 ${
              isActive(link.href)
                ? "text-light-on-surface border-light-primary"
                : "text-light-on-surface-variant border-transparent hover:text-light-on-surface"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-gutter-md">
        <button
          type="button"
          aria-label="Search collection"
          className="hidden sm:inline-flex items-center justify-center w-9 h-9 text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5" />
            <path d="m12.5 12.5 4 4" strokeLinecap="square" />
          </svg>
        </button>
        <CartIndicator />
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="desk:hidden inline-flex items-center justify-center w-9 h-9 text-light-on-surface"
        >
          {menuOpen ? (
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m4 4 12 12M16 4 4 16" strokeLinecap="square" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 5.5h14M3 10h14M3 14.5h14" strokeLinecap="square" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <div className="desk:hidden absolute left-0 right-0 top-full bg-light-surface border-b border-light-outline-variant px-page-margin-mobile py-2 flex flex-col">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="py-3 font-label text-label-md uppercase tracking-widest text-light-on-surface border-b border-light-outline-variant"
          >
            THE RUNWAY
          </Link>
          <Link
            href="/rail"
            onClick={() => setMenuOpen(false)}
            className="py-3 font-label text-label-md uppercase tracking-widest text-light-on-surface border-b border-light-outline-variant"
          >
            SHOP — THE RAIL
          </Link>
          <Link
            href="/about"
            onClick={() => setMenuOpen(false)}
            className="py-3 font-label text-label-md uppercase tracking-widest text-light-on-surface"
          >
            ABOUT
          </Link>
        </div>
      )}
    </header>
  );
}
