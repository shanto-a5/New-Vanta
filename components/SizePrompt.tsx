"use client";

import type { RefObject } from "react";
import gsap from "gsap";

interface PlaySizePromptOptions {
  /** Ref holding the one active prompt timeline, so repeated clicks never stack animations. */
  tlRef: { current: gsap.core.Timeline | null };
  /** Every size option button in the group that should bounce once. */
  chips: HTMLElement[];
  /** The helper bubble element (mounted before this runs). */
  bubble: HTMLElement | null;
  /** Called once the prompt has fully faded out. */
  onDone: () => void;
}

/**
 * Size-selection micro-interaction shared by IN THIS LOOK and the Rail detail.
 *
 * - Every available size option plays ONE gentle bounce with a subtle stagger.
 * - The "SELECT YOUR SIZE FIRST" bubble fades in, holds for ~3 s, then fades out.
 * - Any prompt already running is killed first, so repeated ADD clicks restart
 *   cleanly instead of overlapping.
 * - With `prefers-reduced-motion: reduce` the bounce and slide are skipped and
 *   the bubble simply appears and fades.
 *
 * Returns a cleanup that stops the timeline and restores the chips' original
 * appearance (no leftover transform).
 */
export function playSizePrompt({ tlRef, chips, bubble, onDone }: PlaySizePromptOptions): () => void {
  const resetChips = () => {
    if (chips.length === 0) return;
    gsap.killTweensOf(chips);
    gsap.set(chips, { clearProps: "transform" });
  };

  tlRef.current?.kill();
  resetChips();

  const reduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tl = gsap.timeline({
    onComplete: () => {
      tlRef.current = null;
      onDone();
    },
  });
  tlRef.current = tl;

  if (!reduced && chips.length > 0) {
    tl.fromTo(
      chips,
      { y: 0 },
      {
        y: -5,
        duration: 0.16,
        ease: "power2.out",
        stagger: 0.045,
        yoyo: true,
        repeat: 1,
        // Drop the inline transform as soon as the bounce finishes so the
        // options are back to their untouched styling while the message fades.
        onComplete: () => resetChips(),
      },
      0
    );
  }

  if (bubble) {
    if (reduced) {
      tl.set(bubble, { opacity: 1 }, 0);
      tl.to(bubble, { opacity: 0, duration: 0.25, ease: "power1.in" }, 3);
    } else {
      tl.fromTo(
        bubble,
        { opacity: 0, y: 4 },
        { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" },
        0
      );
      tl.to(bubble, { opacity: 0, duration: 0.35, ease: "power1.in" }, 3);
    }
  } else {
    tl.to({}, { duration: 3.3 });
  }

  return () => {
    tl.kill();
    resetChips();
  };
}

/**
 * Small helper bubble that points down at the size selectors. Positioned
 * absolutely so showing or hiding it never shifts the surrounding layout.
 */
export function SizePromptBubble({
  id,
  bubbleRef,
}: {
  id: string;
  bubbleRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={bubbleRef}
      id={id}
      role="alert"
      data-testid="size-required-hint"
      className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 flex flex-col items-start opacity-0"
    >
      <span className="inline-flex h-6 items-center whitespace-nowrap border border-light-primary bg-light-surface px-2 font-label text-[10px] leading-none uppercase tracking-widest text-light-primary">
        SELECT YOUR SIZE FIRST
      </span>
      <span
        aria-hidden="true"
        className="-mt-px ml-3 h-0 w-0 border-x-[5px] border-t-[5px] border-x-transparent border-t-light-primary"
      />
    </div>
  );
}
