"use client";

import { useState, useCallback } from "react";
import Image from "next/image";

interface FabricFlipProps {
  frontImage?: string;
  reverseImage?: string;
  label: string;
  note?: string;
  className?: string;
}

/**
 * Fabric swatch interaction. When no photography is supplied (the production
 * asset library has none yet) a documented placeholder is rendered instead of
 * requesting a missing image.
 */
export function FabricFlip({
  frontImage,
  reverseImage,
  label,
  note,
  className = "",
}: FabricFlipProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const toggle = useCallback(() => setIsFlipped((prev) => !prev), []);

  if (!frontImage || !reverseImage) {
    return (
      <div
        className={`flex aspect-square flex-col items-center justify-center gap-2 border border-dashed border-light-outline-variant bg-light-surface-container-low p-4 text-center ${className}`.trim()}
        data-testid="fabric-placeholder"
      >
        <span className="font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant">
          {label}
        </span>
        <span className="font-body text-[11px] leading-[16px] text-light-on-surface-variant">
          {note ?? "Fabric photography pending"}
        </span>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="flip-perspective">
        <div
          className={`flip-card relative aspect-square cursor-pointer ${isFlipped ? "is-flipped" : ""}`}
          onClick={toggle}
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={`${label} — flip swatch`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggle();
            }
          }}
        >
          <div className="flip-face absolute inset-0 overflow-hidden border border-light-outline-variant bg-white">
            <Image
              src={frontImage}
              alt={`${label} — front`}
              fill
              sizes="(max-width: 768px) 100vw, 240px"
              className="object-cover"
            />
          </div>
          <div className="flip-face flip-face-back absolute inset-0 overflow-hidden border border-light-outline-variant bg-white">
            <Image
              src={reverseImage}
              alt={`${label} — reverse`}
              fill
              sizes="(max-width: 768px) 100vw, 240px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
      <span className="mt-3 block font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant">
        {label}
      </span>
    </div>
  );
}
