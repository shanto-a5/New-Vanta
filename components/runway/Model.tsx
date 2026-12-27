"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { RunwayLook } from "@/data/runway";

export type RunwaySlot = "far-left" | "left" | "center" | "right" | "far-right" | "hidden";

interface ModelProps {
  look: RunwayLook;
  slot: RunwaySlot;
  isActive: boolean;
  priority?: boolean;
  onSelect?: () => void;
  registerEl?: (id: string, el: HTMLElement | null) => void;
}

/**
 * Fallback slot styling. On both desktop and mobile, Runway's GSAP track takes
 * over after hydration and sets inline geometry every frame. These classes are
 * the first paint / SSR fallback so the page looks right before JavaScript runs.
 *
 * Desktop shows five models; mobile shows three. Centre slot keeps the existing
 * mobile size (78% / 330px max). Side slots are visible on mobile as smaller,
 * faded, blurred models that sit behind the centre model in the gutters.
 *
 * The centre slot is centred with `left-0 right-0 mx-auto` rather than
 * `left-1/2 -translate-x-1/2`: Tailwind v4 compiles translate utilities to the
 * standalone `translate` property, which composes with the track's inline
 * `transform` and would shift the active model half its width to the left.
 */
const SLOT_CLASS: Record<RunwaySlot, string> = {
  center:
    "left-0 right-0 mx-auto z-30 w-[78%] max-w-[330px] desk:w-[46%] desk:max-w-[430px] opacity-100",
  left: "block left-0 z-10 w-[36%] max-w-[130px] opacity-50 blur-[2px] desk:left-[8%] desk:w-[27%] desk:max-w-[250px] desk:opacity-60 desk:blur-[1.4px]",
  right: "block right-0 z-10 w-[36%] max-w-[130px] opacity-50 blur-[2px] desk:right-[8%] desk:w-[27%] desk:max-w-[250px] desk:opacity-60 desk:blur-[1.4px]",
  "far-left": "hidden desk:block left-[-5.5%] z-0 w-[21%] max-w-[190px] opacity-30 blur-[3px]",
  "far-right": "hidden desk:block right-[-5.5%] z-0 w-[21%] max-w-[190px] opacity-30 blur-[3px]",
  hidden: "hidden",
};

/**
 * Runway model image.
 *
 * The production model images are 2:3 portraits on a pure #FFFFFF background:
 * - The desktop and mobile WebP variants are served via <picture> so phones
 *   never download the larger file.
 * - `mix-blend-multiply` lets the pure-white studio background disappear into
 *   the warm runway stage, so the model blends into the set instead of sitting
 *   in a visible white rectangle.
 * - `object-contain object-bottom` keeps the whole body — shoes included — in
 *   frame and anchored to the runway floor at every viewport height.
 * - The outer element is positioned by the Runway track (imperative GSAP
 *   layout); the inner element only plays a one-off entrance tween on mount so
 *   the two never fight over transforms.
 */
export function Model({ look, slot, isActive, priority = false, onSelect, registerEl }: ModelProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const isCenter = slot === "center";

  useEffect(() => {
    const element = innerRef.current;
    if (!element) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const tween = gsap.fromTo(
      element,
      { opacity: 0, y: 12, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power2.out", clearProps: "all" }
    );

    return () => {
      tween.kill();
    };
  }, []);

  const image = (
    <div ref={innerRef} className="h-full w-full">
      <picture>
        <source media="(max-width: 899px)" srcSet={look.modelMobile} type="image/webp" />
        {/* Plain <img> is intentional: it lets us serve the dedicated mobile WebP
            through <picture> and keeps the exact 2:3 intrinsic size (no CLS). */}
        <img
          src={look.modelDesktop}
          alt={`${look.name} — runway model`}
          width={1400}
          height={2100}
          loading={priority || isActive ? "eager" : "lazy"}
          fetchPriority={priority && isActive ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className="h-full w-full select-none object-contain object-bottom pointer-events-none"
        />
      </picture>
    </div>
  );

  const baseClass = `absolute inset-y-0 h-full origin-bottom select-none mix-blend-multiply ${SLOT_CLASS[slot]}`;

  const isLeftSide = slot === "left" || slot === "far-left";
  const label = isCenter
    ? undefined
    : slot === "left"
      ? `Previous look: ${look.name}`
      : slot === "right"
        ? `Next look: ${look.name}`
        : `${isLeftSide ? "Earlier" : "Later"} look: ${look.name}`;

  // Always the same element type so the DOM node survives slot changes — the
  // track's inline geometry stays intact while a model slides between slots.
  return (
    <button
      type="button"
      ref={(el) => registerEl?.(look.id, el)}
      onClick={isCenter ? undefined : onSelect}
      tabIndex={isCenter ? -1 : 0}
      aria-label={label}
      data-testid="runway-model"
      data-look-id={look.id}
      data-position={slot}
      data-active={isCenter ? "true" : "false"}
      className={`${baseClass} ${
        isCenter
          ? "cursor-grab"
          : "cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
      }`}
    >
      {image}
    </button>
  );
}
