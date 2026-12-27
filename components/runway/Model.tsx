"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { RunwayLook } from "@/data/runway";

interface ModelProps {
  look: RunwayLook;
  position?: "left" | "center" | "right";
  isActive?: boolean;
  priority?: boolean;
  onSelect?: () => void;
}

/**
 * Runway model image.
 *
 * The production model images are 2:3 portraits on a pure #FFFFFF background
 * (not transparent cutouts):
 * - The desktop and mobile WebP variants are served via <picture> so phones
 *   never download the larger file.
 * - `mix-blend-multiply` lets the pure-white studio background disappear into
 *   the warm runway stage, so the model blends into the set instead of sitting
 *   in a visible white rectangle.
 * - `object-contain object-bottom` keeps the whole body — shoes included — in
 *   frame and anchored to the runway floor at every viewport height.
 * - Side models are smaller, dimmed and softly blurred; the centre model is
 *   dominant and sharp. Position classes live on the wrapper so GSAP's
 *   entrance transform never fights the static scale/blur styling.
 */
export function Model({ look, position = "center", isActive = true, priority = false, onSelect }: ModelProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const isCenter = position === "center";

  useEffect(() => {
    const element = innerRef.current;
    if (!element) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const tween = gsap.fromTo(
      element,
      {
        opacity: 0,
        x: isCenter ? 0 : position === "left" ? -28 : 28,
        y: isCenter ? 12 : 0,
        scale: isCenter ? 0.97 : 0.96,
      },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "all",
      }
    );

    return () => {
      tween.kill();
    };
  }, [position, look.id, isCenter]);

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

  if (isCenter) {
    return (
      <div
        data-testid="runway-model"
        data-look-id={look.id}
        data-position="center"
        className="relative z-20 h-full w-[78%] max-w-[330px] desk:w-[46%] desk:max-w-[430px] origin-bottom select-none mix-blend-multiply"
      >
        {image}
      </div>
    );
  }

  const isLeft = position === "left";

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={isLeft ? `Previous look: ${look.name}` : `Next look: ${look.name}`}
      data-testid="runway-model"
      data-look-id={look.id}
      data-position={position}
      className={`group absolute bottom-0 z-10 hidden desk:block h-[78%] w-[28%] max-w-[270px] origin-bottom scale-90 opacity-55 blur-[2.5px] mix-blend-multiply cursor-pointer select-none transition-[opacity,filter,transform] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] hover:opacity-80 hover:blur-[1px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary ${
        isLeft ? "left-[3%]" : "right-[3%]"
      }`}
    >
      {image}
    </button>
  );
}
