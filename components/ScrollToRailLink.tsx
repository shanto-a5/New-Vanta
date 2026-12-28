"use client";

import Link from "next/link";
import { useCallback } from "react";

interface ScrollToRailLinkProps {
  className?: string;
  children: React.ReactNode;
  testId?: string;
}

/**
 * Link to the homepage Rail section (`/#rail`). On the homepage it
 * smooth-scrolls in-page without pushing a hash history entry (so browser Back
 * from another page restores the scroll position); elsewhere it performs a
 * normal navigation to `/#rail`.
 */
export function ScrollToRailLink({ className = "", children, testId }: ScrollToRailLinkProps) {
  const handleClick = useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("rail");
    if (!target) return;
    event.preventDefault();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, []);

  return (
    <Link href="/#rail" onClick={handleClick} data-testid={testId} className={className}>
      {children}
    </Link>
  );
}
