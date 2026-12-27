"use client";

import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ScrollToRailLink } from "@/components/ScrollToRailLink";
import { playSizePrompt, SizePromptBubble } from "@/components/SizePrompt";
import gsap from "gsap";
import { Product } from "@/models";
import { RunwayLook } from "@/data/runway";
import { useCart } from "@/lib/cart";
import { useMediaQuery } from "@/hooks/useMediaQuery";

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
          ? "min-w-[28px] h-7 px-1.5 font-label text-[11px] leading-none bg-light-primary text-light-on-primary border border-light-primary"
          : "min-w-[28px] h-7 px-1.5 font-label text-[11px] leading-none text-light-on-surface-variant border border-transparent hover:border-light-outline-variant transition-colors duration-200"
      }
    >
      {size}
    </button>
  );
}

export function ProductPanel({ look, products, className = "" }: ProductPanelProps) {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [buttonStates, setButtonStates] = useState<Record<string, "idle" | "adding" | "added">>({});
  const [sizeWarning, setSizeWarning] = useState<{ productId: string; nonce: number } | null>(null);
  const warningTl = useRef<gsap.core.Timeline | null>(null);
  const sizeWarningBubbleRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cart = useCart();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  // Play the size prompt (bounce + "SELECT YOUR SIZE FIRST") for the flagged row.
  useEffect(() => {
    if (!sizeWarning) return;
    const row = panelRef.current?.querySelector(
      `[data-testid="look-product"][data-product-id="${sizeWarning.productId}"]`
    );
    const chips = row ? Array.from(row.querySelectorAll<HTMLElement>('[data-testid="size-option"]')) : [];
    const bubble = row?.querySelector<HTMLElement>('[data-testid="size-required-hint"]') ?? null;
    return playSizePrompt({
      tlRef: warningTl,
      chips,
      bubble,
      onDone: () => setSizeWarning(null),
    });
  }, [sizeWarning]);

  const lookProducts = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return look.products
      .map((id) => byId.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [look.products, products]);

  const handleAddToBag = useCallback(
    (product: Product) => {
      const needsSize = Boolean(product.sizes && product.sizes.length > 0);
      // Size is optional at add time: a chosen size is saved, otherwise the
      // item enters the bag with an unset size ("").
      const size = needsSize ? selectedSizes[product.id] ?? "" : "";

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

  /**
   * ADD click entry point. The item is always added — with the selected size,
   * or with an unset size when none is chosen. When a garment has listed sizes
   * and none is selected yet, the size options bounce once and the helper
   * bubble points at them for ~3 s as a gentle reminder (never a restriction).
   */
  const handleAddClick = useCallback(
    (product: Product) => {
      const needsSize = Boolean(product.sizes && product.sizes.length > 0);
      const size = needsSize ? selectedSizes[product.id] ?? "" : "";
      if (needsSize && !size) {
        setSizeWarning((prev) => ({
          productId: product.id,
          nonce: prev && prev.productId === product.id ? prev.nonce + 1 : 1,
        }));
      }
      handleAddToBag(product);
    },
    [selectedSizes, handleAddToBag]
  );

  const selectSize = useCallback(
    (product: Product, size: string) => {
      // Sticky selection: tapping the already-selected size keeps it selected.
      setSelectedSizes((prev) => ({ ...prev, [product.id]: size }));
      setSizeWarning(null);
      // If this garment is already in the bag without a size, give that line the size.
      cart.changeSize(product.id, "", product.colourText, size);
    },
    [cart]
  );

  return (
    <aside
      ref={panelRef}
      aria-label="In This Look"
      className={`desk:col-span-3 min-w-0 min-h-0 bg-light-surface flex flex-col justify-between border-t desk:border-t-0 border-light-outline-variant p-4 xl:p-8 ${className}`.trim()}
      data-testid="product-panel"
    >
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-light-outline-variant shrink-0">
          <h2 className="font-headline text-[18px] leading-[24px] xl:text-headline-md uppercase tracking-tight whitespace-nowrap">
            IN THIS LOOK
          </h2>
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant tabular-nums whitespace-nowrap">
            {look.name}
          </span>
        </div>

        <div
          className="flex-1 min-h-0 overflow-y-auto divide-y divide-light-outline-variant"
          data-testid="look-products"
        >
          {lookProducts.map((product, index) => {
            const state = buttonStates[product.id] || "idle";
            const needsSize = Boolean(product.sizes && product.sizes.length > 0);
            const selectedSize = selectedSizes[product.id] ?? "";
            const warningVisible = sizeWarning?.productId === product.id;

            return (
              <article
                key={product.id}
                className="py-4 first:pt-4 flex flex-col gap-2.5"
                data-testid="look-product"
                data-product-id={product.id}
                data-verification={product.verification}
              >
                <div className="flex gap-3 items-start">
                  <div className="relative w-12 h-[60px] xl:w-16 xl:h-20 bg-white border border-light-outline-variant shrink-0 overflow-hidden">
                    <Image
                      src={product.images.heroWhite}
                      alt={product.title}
                      fill
                      sizes="64px"
                      loading={index === 0 ? "eager" : "lazy"}
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3
                        title={product.title}
                        className="font-title text-[13px] leading-[17px] text-light-on-surface line-clamp-2"
                      >
                        {product.title}
                      </h3>
                      <span className="font-title text-[13px] leading-[17px] text-light-on-surface tabular-nums shrink-0">
                        {product.priceText}
                      </span>
                    </div>
                    {product.colourText && (
                      <p
                        title={product.colourText}
                        className="font-body text-[11px] leading-[15px] text-light-on-surface-variant line-clamp-2"
                      >
                        {product.colourText}
                      </p>
                    )}
                    {product.verificationLabel && (
                      <span
                        className="inline-flex items-center border border-light-outline px-1 py-px font-label text-[9px] leading-[12px] uppercase tracking-widest text-light-on-surface-variant"
                        data-testid="verification-badge"
                      >
                        {product.verificationLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="relative flex flex-col gap-1 min-w-0">
                    {needsSize ? (
                      <div
                        className="flex items-center gap-1 flex-wrap"
                        role="group"
                        aria-label={`Select size for ${product.title}`}
                      >
                        {(product.sizes ?? []).map((size) => (
                          <SizeOption
                            key={size}
                            size={size}
                            productTitle={product.title}
                            selected={selectedSize === size}
                            onSelect={() => selectSize(product, size)}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="font-body text-[10px] leading-[14px] italic text-light-on-surface-variant">
                        Size on retailer&apos;s page
                      </p>
                    )}
                    {warningVisible && (
                      <SizePromptBubble id={`size-warning-${product.id}`} bubbleRef={sizeWarningBubbleRef} />
                    )}
                  </div>

                  <button
                    ref={(el) => {
                      buttonRefs.current[product.id] = el;
                    }}
                    type="button"
                    onClick={() => handleAddClick(product)}
                    disabled={state === "adding"}
                    aria-describedby={warningVisible ? `size-warning-${product.id}` : undefined}
                    data-testid="add-to-bag"
                    className="shrink-0 inline-flex items-center justify-center h-7 px-3 bg-light-primary text-light-on-primary border border-light-primary uppercase tracking-widest hover:bg-light-primary-container transition-colors duration-200 font-label text-[11px] leading-none"
                  >
                    {state === "adding" ? "ADDING…" : state === "added" ? "ADDED ✓" : "ADD"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2 shrink-0">
        <ScrollToRailLink
          testId="explore-the-rail"
          className="font-label text-[11px] leading-[16px] xl:text-label-md uppercase tracking-wider xl:tracking-widest text-light-on-surface hover:text-accent transition-colors duration-200 inline-flex items-center gap-1 whitespace-nowrap"
        >
          <span>EXPLORE THE RAIL</span>
          <span aria-hidden="true">↓</span>
        </ScrollToRailLink>
        <Link
          href="/about#materials"
          className="font-label text-[11px] leading-[16px] xl:text-label-sm uppercase tracking-wider xl:tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-200 whitespace-nowrap"
        >
          MATERIALS
        </Link>
      </div>
    </aside>
  );
}
