"use client";

import { useState, useRef, useCallback } from "react";
import { RailItem } from "./RailItem";
import { RailDetail } from "./RailDetail";
import { getAllProducts, getProductById } from "@/lib/products";
import { Product } from "@/models";

interface RailProps {
  className?: string;
}

/**
 * The clothing rail: all 29 canonical products, once each (shared products
 * appear in several looks but only once here). Drag or scroll horizontally;
 * select a garment to lift it off its hanger and open its detail panel.
 */
export function Rail({ className = "" }: RailProps) {
  const products = getAllProducts();
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [isDragging, setIsDragging] = useState(false);

  const selectedProduct: Product | undefined = selectedProductId
    ? getProductById(selectedProductId)
    : undefined;

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || e.button !== 0) return;
    dragRef.current = { active: true, startX: e.clientX, scrollLeft: rail.scrollLeft, moved: false };
    setIsDragging(true);
  }, [setIsDragging]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!rail || !drag.active) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) drag.moved = true;
    rail.scrollLeft = drag.scrollLeft - dx;
  }, []);

  const handleDragEnd = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    // Let the click event that follows mouseup see `moved`, then reset it.
    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 0);
  }, [setIsDragging]);

  const handleSelect = useCallback(
    (product: Product) => {
      if (dragRef.current.moved) return;
      setSelectedProductId((prev) => (prev === product.id ? null : product.id));
    },
    [setSelectedProductId]
  );

  const scrollByAmount = useCallback((amount: number) => {
    const rail = railRef.current;
    if (rail) rail.scrollBy({ left: amount, behavior: "smooth" });
  }, []);

  return (
    <section
      className={`border-b border-light-outline-variant bg-light-surface py-10 md:py-14 ${className}`.trim()}
      data-testid="rail-section"
    >
      <div className="px-page-margin-mobile md:px-page-margin">
        {/* Selected garment presentation sits at the top of the Rail section */}
        {selectedProduct && (
          <RailDetail
            key={selectedProduct.id}
            product={selectedProduct}
            onClose={() => setSelectedProductId(null)}
          />
        )}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="h-4 w-px bg-light-primary" />
            <h2 className="font-headline text-headline-md uppercase tracking-tight whitespace-nowrap">THE RAIL</h2>
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {products.length} PIECES
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount(-360)}
              className="h-9 border border-light-outline-variant bg-light-surface px-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors duration-state-change hover:border-light-primary hover:text-light-on-surface"
              aria-label="Scroll rail left"
            >
              ← PREV
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(360)}
              className="h-9 border border-light-outline-variant bg-light-surface px-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors duration-state-change hover:border-light-primary hover:text-light-on-surface"
              aria-label="Scroll rail right"
            >
              NEXT →
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          data-testid="rail-scroller"
          className={`rail-scroll -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-4 pt-1 ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
        >
          {products.map((product, index) => (
            <RailItem
              key={product.id}
              product={product}
              isSelected={selectedProductId === product.id}
              onSelect={handleSelect}
              priority={index < 4}
            />
          ))}
        </div>

        <p className="mt-2 font-label text-label-sm uppercase text-light-on-surface-variant">
          SELECT A GARMENT TO LIFT IT FROM THE HANGER
        </p>
      </div>
    </section>
  );
}
