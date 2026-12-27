"use client";

import { Runway } from "./Runway";
import { ProductPanel } from "./ProductPanel";
import { runwayLooks } from "@/data/runway";
import { getAllProducts } from "@/lib/products";
import { useState } from "react";

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path
        d={direction === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"}
        strokeLinecap="square"
      />
    </svg>
  );
}

export function RunwaySection() {
  const products = getAllProducts();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeLook = runwayLooks[activeIndex];
  const totalLooks = runwayLooks.length;

  const goTo = (index: number) => setActiveIndex(((index % totalLooks) + totalLooks) % totalLooks);

  return (
    <section
      className="flex-1 min-h-0 grid grid-cols-1 desk:grid-cols-12 border-b border-light-outline-variant"
      data-testid="runway-section"
    >
      {/* Runway stage — 9/12 (75%) of desktop width */}
      <section
        aria-label="Interactive Runway Stage"
        className="desk:col-span-9 min-w-0 min-h-0 bg-light-surface-container-low relative flex flex-col justify-between overflow-hidden desk:border-r border-light-outline-variant p-4 desk:p-6 xl:p-8"
      >
        <div className="flex items-center justify-between gap-3 z-10 shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant tracking-widest whitespace-nowrap">
              AW26 RUNWAY
            </span>
            <span
              className="font-label text-label-sm uppercase text-light-on-surface tabular-nums whitespace-nowrap"
              data-testid="look-counter"
            >
              LOOK {String(activeIndex + 1).padStart(2, "0")} / {String(totalLooks).padStart(2, "0")}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              className="w-9 h-9 border border-light-outline-variant bg-light-surface flex items-center justify-center hover:border-light-primary transition-colors duration-200"
              aria-label="Previous look"
              data-testid="prev-look"
            >
              <ChevronIcon direction="left" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              className="w-9 h-9 border border-light-outline-variant bg-light-surface flex items-center justify-center hover:border-light-primary transition-colors duration-200"
              aria-label="Next look"
              data-testid="next-look"
            >
              <ChevronIcon direction="right" />
            </button>
          </div>
        </div>

        <Runway activeIndex={activeIndex} onModelIndex={setActiveIndex} />

        <div className="flex items-center justify-between gap-3 z-10 shrink-0 pt-2 desk:pt-3 border-t border-light-outline-variant">
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
            <span className="desk:hidden">SWIPE LOOK</span>
            <span className="hidden desk:inline">DRAG HORIZONTALLY OR SELECT MODEL</span>
          </span>
          <div className="flex items-center gap-2" role="tablist" aria-label="Looks">
            {runwayLooks.map((look, i) => (
              <button
                key={look.id}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                aria-label={`Go to ${look.name}`}
                onClick={() => goTo(i)}
                className={`h-1 transition-all duration-200 ${
                  i === activeIndex
                    ? "w-5 bg-light-primary"
                    : "w-2 bg-light-outline-variant hover:bg-light-primary"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* IN THIS LOOK — 3/12 (25%) of desktop width */}
      <ProductPanel look={activeLook} products={products} />
    </section>
  );
}
