"use client";

import { useCallback } from "react";

interface ScrollToRailLinkProps {
  className?: string;
  children: React.ReactNode;
  testId?: string;
}

/**
 * Anchor to the homepage Rail section. Smooth-scrolls in-page without pushing
 * a hash history entry (so browser Back from /rail restores the scroll
 * position); falls back to normal `#rail` navigation if the section is absent.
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
    <a href="#rail" onClick={handleClick} data-testid={testId} className={className}>
      {children}
    </a>
  );
}
