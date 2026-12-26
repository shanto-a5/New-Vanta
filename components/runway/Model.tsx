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
 * The production model images are 2:3 portraits on a pure #FFFFFF background.
 * - The desktop (≤1400 px) and mobile (≤800 px) WebP variants are served via
 *   <picture> so phones never download the larger file.
 * - The frame is a fixed 2:3 box with object-contain / object-bottom, so the
 *   full body — including footwear — is always visible and nothing shifts while
 *   the image loads.
 * - The PNG master is never requested by the browser.
 */
export function Model({ look, position = "center", isActive = true, priority = false, onSelect }: ModelProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const tween = gsap.fromTo(
      element,
      { opacity: 0, y: position === "center" ? 14 : 0, scale: position === "center" ? 0.985 : 0.9 },
      {
        opacity: position === "center" ? 1 : 0.75,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: "power2.out",
        clearProps: "transform",
      }
    );

    return () => {
      tween.kill();
    };
  }, [position, look.id]);

  return (
    <div
      ref={ref}
      onMouseEnter={() => onSelect?.()}
      data-testid="runway-model"
      data-look-id={look.id}
      className={
        position === "center"
          ? "relative z-20 w-full max-w-[430px] select-none"
          : "relative z-10 w-full max-w-[300px] select-none opacity-75"
      }
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-white">
        <picture>
          <source media="(max-width: 768px)" srcSet={look.modelMobile} type="image/webp" />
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
            className="absolute inset-0 h-full w-full object-contain object-bottom"
          />
        </picture>
      </div>
    </div>
  );
}
