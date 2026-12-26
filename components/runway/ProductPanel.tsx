"use client";

import { useRef, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Product } from "@/models";
import { RunwayLook } from "@/data/runway";
import { useCart } from "@/lib/cart";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { formatCheckedDate } from "@/lib/format";

interface ProductPanelProps {
  look: RunwayLook;
  products: Product[];
  className?: string;
}

function SizeOption({
  size,
  selected,
  onSelect,
  productTitle,
}: {
  size: string;
  selected: boolean;
  onSelect: () => void;
  productTitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Size ${size} for ${productTitle}`}
      data-testid="size-option"
      className={
        selected
          ? "min-w-[28px] h-7 px-2 font-label text-label-sm bg-light-primary text-light-on-primary border border-light-primary"
          : "min-w-[28px] h-7 px-2 font-label text-label-sm text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change"
      }
    >
      {size}
    </button>
  );
}

export function ProductPanel({ look, products, className = "" }: ProductPanelProps) {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [buttonStates, setButtonStates] = useState<Record<string, "idle" | "adding" | "added">>({});
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cart = useCart();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const lookProducts = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return look.products
      .map((id) => byId.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [look.products, products]);

  const handleAddToBag = useCallback(
    (product: Product) => {
      const needsSize = Boolean(product.sizes && product.sizes.length > 0);
      const size = needsSize ? selectedSizes[product.id] ?? "" : "";
      if (needsSize && !size) return;

      cart.addItem(product.id, size, product.colourText, 1);

      const triggerElement = buttonRefs.current[product.id] ?? null;
      const bagEl = document.querySelector('[data-testid="shopping-bag"]') as HTMLElement | null;

      if (!triggerElement || !bagEl) {
        setButtonStates((prev) => ({ ...prev, [product.id]: "added" }));
        window.setTimeout(() => setButtonStates((prev) => ({ ...prev, [product.id]: "idle" })), 1500);
        return;
      }

      setButtonStates((prev) => ({ ...prev, [product.id]: "adding" }));

      const triggerRect = triggerElement.getBoundingClientRect();
      const bagRect = bagEl.getBoundingClientRect();

      const clone = triggerElement.cloneNode(true) as HTMLElement;
      clone.style.position = "fixed";
      clone.style.left = `${triggerRect.left}px`;
      clone.style.top = `${triggerRect.top}px`;
      clone.style.width = `${triggerRect.width}px`;
      clone.style.height = `${triggerRect.height}px`;
      clone.style.margin = "0";
      clone.style.pointerEvents = "none";
      clone.style.zIndex = "9999";
      clone.style.opacity = "1";
      clone.style.transition = "none";
      clone.setAttribute("aria-hidden", "true");
      clone.tabIndex = -1;
      document.body.appendChild(clone);

      const tl = gsap.timeline({
        onComplete: () => {
          clone.remove();
          setButtonStates((prev) => ({ ...prev, [product.id]: "added" }));
          window.setTimeout(() => {
            setButtonStates((prev) => ({ ...prev, [product.id]: "idle" }));
          }, 1500);
        },
      });

      tl.to(clone, {
        x: bagRect.left + bagRect.width / 2 - (triggerRect.left + triggerRect.width / 2),
        y: bagRect.top + bagRect.height / 2 - (triggerRect.top + triggerRect.height / 2),
        scale: reducedMotion ? 1 : 0.25,
        opacity: reducedMotion ? 0.7 : 0,
        duration: reducedMotion ? 0.3 : 0.55,
        ease: "power2.inOut",
      });
    },
    [selectedSizes, cart, reducedMotion]
  );

  return (
    <aside
      className={`col-span-12 lg:col-span-4 xl:col-span-3 bg-light-surface flex flex-col border-t lg:border-t-0 border-light-outline-variant lg:max-h-[860px] ${className}`}
      data-testid="product-panel"
    >
      <div className="px-5 lg:px-6 pt-5 pb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-px h-4 bg-light-primary" />
          <h2 className="font-headline text-headline-md uppercase tracking-tight">IN THIS LOOK</h2>
        </div>
        <span className="font-label text-label-sm uppercase text-light-on-surface-variant tabular-nums whitespace-nowrap">
          {lookProducts.length} PIECES
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-5 lg:px-6 pb-5 divide-y divide-light-outline-variant" data-testid="look-products">
        {lookProducts.map((product) => {
          const state = buttonStates[product.id] || "idle";
          const needsSize = Boolean(product.sizes && product.sizes.length > 0);
          const selectedSize = selectedSizes[product.id] ?? "";
          const addDisabled = needsSize && !selectedSize;

          return (
            <article
              key={product.id}
              className="py-4 first:pt-2 flex flex-col gap-2.5"
              data-testid="look-product"
              data-product-id={product.id}
              data-verification={product.verification}
            >
              <div className="flex gap-3 items-start">
                <div className="relative w-16 h-20 bg-white border border-light-outline-variant shrink-0 overflow-hidden">
                  <Image
                    src={product.images.heroWhite}
                    alt={product.title}
                    fill
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3
                    title={product.title}
                    className="font-title text-[13px] leading-[18px] text-light-on-surface line-clamp-2"
                  >
                    {product.title}
                  </h3>
                  <div className="mt-1 flex items-center gap-x-2 gap-y-1 flex-wrap">
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      {product.priceText}
                    </span>
                    <span className="font-body text-[11px] leading-[16px] text-light-on-surface-variant">
                      checked {formatCheckedDate(product.priceCheckedOn)}
                    </span>
                    {product.verificationLabel && (
                      <span
                        className="inline-flex items-center border border-light-outline px-1.5 py-px font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant"
                        data-testid="verification-badge"
                      >
                        {product.verificationLabel}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-body text-[11px] leading-[16px] text-light-on-surface-variant">
                    {product.retailer}
                  </p>
                </div>
              </div>

              {product.colourText && (
                <p
                  title={product.colourText}
                  className="font-body text-[11px] leading-[16px] text-light-on-surface-variant line-clamp-2"
                >
                  {product.colourText}
                </p>
              )}

              {needsSize ? (
                <div
                  className="flex items-center gap-1.5 flex-wrap"
                  role="group"
                  aria-label={`Select size for ${product.title}`}
                >
                  {(product.sizes ?? []).map((size) => (
                    <SizeOption
                      key={size}
                      size={size}
                      productTitle={product.title}
                      selected={selectedSize === size}
                      onSelect={() =>
                        setSelectedSizes((prev) => ({
                          ...prev,
                          [product.id]: prev[product.id] === size ? "" : size,
                        }))
                      }
                    />
                  ))}
                </div>
              ) : (
                <p className="font-body text-[11px] leading-[16px] italic text-light-on-surface-variant">
                  Select size on the retailer&apos;s page
                </p>
              )}

              <div className="flex flex-col gap-1.5">
                <button
                  ref={(el) => {
                    buttonRefs.current[product.id] = el;
                  }}
                  type="button"
                  onClick={() => handleAddToBag(product)}
                  disabled={addDisabled || state === "adding"}
                  data-testid="add-to-bag"
                  className="inline-flex items-center justify-center h-9 px-gutter-md bg-light-primary text-light-on-primary border border-light-primary uppercase tracking-widest hover:bg-light-primary-container transition-colors duration-state-change font-label text-label-md disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {state === "adding" ? "ADDING…" : state === "added" ? "ADDED ✓" : "ADD TO BAG"}
                </button>
                <a
                  href={product.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="retailer-link"
                  className="inline-flex items-center justify-center gap-1 py-1 font-label text-[11px] uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface underline underline-offset-4 transition-colors duration-state-change"
                >
                  View at {product.retailerShort} ↗
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}
