"use client";

import Image from "next/image";
import { Product } from "@/models";

interface RailItemProps {
  product: Product;
  isSelected: boolean;
  onSelect: (product: Product) => void;
  priority?: boolean;
  className?: string;
}

/**
 * One garment on the rail. Selecting an item lifts the garment off the hanger
 * (leaving the empty hanger visible) and opens its detail panel below the rail.
 * Garment-only cutouts are preferred; otherwise the pure-white catalogue image is used.
 */
export function RailItem({ product, isSelected, onSelect, priority = false, className = "" }: RailItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      aria-pressed={isSelected}
      aria-label={`${product.title} — ${product.priceText}`}
      data-testid="rail-item"
      data-product-id={product.id}
      className={`group relative flex w-[148px] shrink-0 snap-start flex-col items-center text-center focus:outline-none ${className}`}
    >
      {/* Hanger — stays on the rail when the garment is lifted */}
      <div className="relative flex h-9 w-16 items-end justify-center" aria-hidden="true">
        <svg
          viewBox="0 0 64 36"
          className="h-9 w-16 text-light-outline"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M32 9c0-2.5 1.8-4 4-4s4 1.5 4 4c0 2.4-3 3.2-4 5.2" />
          <path d="M32 14.2 8 27c-1.6 1-1 3.8 1.4 3.8h45.2c2.4 0 3-2.8 1.4-3.8L32 14.2Z" />
        </svg>
      </div>

      {/* Garment */}
      <div
        className={`relative h-[176px] w-[132px] overflow-hidden border bg-white transition-colors duration-state-change ${
          isSelected ? "border-light-primary" : "border-light-outline-variant group-hover:border-light-outline"
        }`}
      >
        <Image
          src={product.images.rail}
          alt={product.title}
          fill
          sizes="132px"
          loading={priority ? "eager" : "lazy"}
          draggable={false}
          className={`object-contain p-2 transition-all duration-500 ease-out ${
            isSelected ? "-translate-y-4 scale-90 opacity-0" : "opacity-100 group-hover:scale-[1.03]"
          }`}
        />
        {isSelected && (
          <span className="absolute inset-0 flex items-center justify-center font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant">
            Picked
          </span>
        )}
        {product.verificationLabel && (
          <span className="absolute left-1.5 top-1.5 border border-light-outline bg-white/95 px-1 py-px font-label text-[9px] uppercase tracking-widest text-light-on-surface-variant">
            {product.verificationLabel}
          </span>
        )}
      </div>

      <span
        title={product.title}
        className="mt-2 w-full font-title text-[11px] leading-[15px] text-light-on-surface line-clamp-2"
      >
        {product.title}
      </span>
      <span className="mt-1 font-label text-[11px] text-light-on-surface-variant tabular-nums">
        {product.priceText}
      </span>
    </button>
  );
}
