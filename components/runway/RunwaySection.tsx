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
      className="flex-1 grid grid-cols-12 border-b border-light-outline-variant lg:min-h-[780px]"
      data-testid="runway-section"
    >
      <div className="col-span-12 lg:col-span-8 xl:col-span-9 bg-white relative flex flex-col overflow-hidden lg:border-r border-light-outline-variant">
        <div className="flex items-center justify-between gap-3 px-page-margin-mobile md:px-page-margin pt-5 pb-3 z-10">
          <div className="flex items-center gap-gutter-md min-w-0">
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
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              className="w-9 h-9 border border-light-outline-variant bg-white flex items-center justify-center hover:border-light-primary transition-colors duration-state-change"
              aria-label="Previous look"
              data-testid="prev-look"
            >
              <ChevronIcon direction="left" />
            </button>
            <div className="hidden sm:flex items-center gap-gutter-sm" role="tablist" aria-label="Looks">
              {runwayLooks.map((look, i) => (
                <button
                  key={look.id}
                  type="button"
                  role="tab"
                  aria-selected={i === activeIndex}
                  aria-label={`Go to ${look.name}`}
                  onClick={() => goTo(i)}
                  className={`h-1.5 w-3 transition-colors duration-state-change ${
                    i === activeIndex ? "bg-light-primary" : "bg-light-outline-variant hover:bg-light-primary"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              className="w-9 h-9 border border-light-outline-variant bg-white flex items-center justify-center hover:border-light-primary transition-colors duration-state-change"
              aria-label="Next look"
              data-testid="next-look"
            >
              <ChevronIcon direction="right" />
            </button>
          </div>
        </div>

        <Runway
          className="px-page-margin-mobile md:px-page-margin"
          activeIndex={activeIndex}
          onModelIndex={setActiveIndex}
        />

        <div className="flex items-center justify-between gap-3 z-10 px-page-margin-mobile md:px-page-margin pt-3 pb-4 border-t border-light-outline-variant">
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
            DRAG HORIZONTALLY OR USE THE ARROWS
          </span>
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant tabular-nums">
            {activeLook.name} · {activeLook.products.length} PIECES
          </span>
        </div>
      </div>

      <ProductPanel look={activeLook} products={products} />
    </section>
  );
}
