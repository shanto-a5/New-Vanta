"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Product } from "@/models";
import { useCart } from "@/lib/cart";
import { formatCheckedDate } from "@/lib/format";
import { playSizePrompt, SizePromptBubble } from "@/components/SizePrompt";

interface RailDetailProps {
  product: Product;
  onClose: () => void;
}

/** Selected garment panel shown under the rail. */
export function RailDetail({ product, onClose }: RailDetailProps) {
  const cart = useCart();
  const [selectedSize, setSelectedSize] = useState("");
  const [added, setAdded] = useState(false);
  // 0 = hidden; any higher number is the current prompt run (re-clicks bump it).
  const [sizeWarning, setSizeWarning] = useState(0);
  const warningTl = useRef<gsap.core.Timeline | null>(null);
  const sizeGroupRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const needsSize = Boolean(product.sizes && product.sizes.length > 0);

  // Play the size prompt (bounce + "SELECT YOUR SIZE FIRST") when ADD is clicked without a size.
  useEffect(() => {
    if (sizeWarning === 0) return;
    const group = sizeGroupRef.current;
    const chips = group ? Array.from(group.querySelectorAll<HTMLElement>('[data-testid="size-option"]')) : [];
    return playSizePrompt({
      tlRef: warningTl,
      chips,
      bubble: bubbleRef.current,
      onDone: () => setSizeWarning(0),
    });
  }, [sizeWarning]);

  const handleAdd = useCallback(() => {
    // Size is optional at add time: chosen size is saved, otherwise the line
    // enters the bag with an unset size. A missing size only triggers the
    // gentle bounce + helper reminder — it never blocks the add.
    const size = needsSize ? selectedSize : "";
    if (needsSize && !size) {
      setSizeWarning((n) => n + 1);
    }
    cart.addItem(product.id, size, product.colourText, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }, [cart, needsSize, product.id, product.colourText, selectedSize]);

  const selectSize = useCallback(
    (size: string) => {
      // Sticky selection: tapping the selected size keeps it selected.
      setSelectedSize(size);
      setSizeWarning(0);
      // If this garment is already in the bag without a size, give that line the size.
      cart.changeSize(product.id, "", product.colourText, size);
    },
    [cart, product.id, product.colourText]
  );

  return (
    <div
      className="mb-8 border border-light-outline-variant bg-white"
      data-testid="rail-detail"
      data-product-id={product.id}
    >
      <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant px-4 py-2.5">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          Selected garment · {product.category}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface"
          data-testid="rail-detail-close"
        >
          Back to rail
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-12 md:gap-8 md:p-6">
        <div className="relative mx-auto aspect-square w-full max-w-[320px] border border-light-outline-variant bg-white md:col-span-4">
          <Image
            src={product.images.heroWhite}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 80vw, 320px"
            className="object-contain p-4"
          />
        </div>

        <div className="flex flex-col gap-3 md:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              {product.retailer}
            </span>
            {product.verificationLabel && (
              <span className="inline-flex items-center border border-light-outline px-1.5 py-px font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant">
                {product.verificationLabel}
              </span>
            )}
          </div>
          <h3 className="font-headline text-headline-md uppercase tracking-tight text-light-on-surface">
            {product.title}
          </h3>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-title text-title-md text-light-on-surface tabular-nums">{product.priceText}</span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              checked {formatCheckedDate(product.priceCheckedOn)}
            </span>
          </div>
          {product.colourText && (
            <p className="font-body text-body-sm leading-[20px] text-light-on-surface-variant">{product.colourText}</p>
          )}

          {needsSize ? (
            <div ref={sizeGroupRef} className="relative mt-1 flex flex-col gap-1.5">
              <div
                className="flex items-center gap-1.5 flex-wrap"
                role="group"
                aria-label={`Select size for ${product.title}`}
              >
                {(product.sizes ?? []).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => selectSize(size)}
                    aria-pressed={selectedSize === size}
                    data-testid="size-option"
                    className={
                      selectedSize === size
                        ? "min-w-[32px] h-8 px-2 font-label text-label-sm bg-light-primary text-light-on-primary border border-light-primary"
                        : "min-w-[32px] h-8 px-2 font-label text-label-sm text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change"
                    }
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeWarning > 0 && <SizePromptBubble id="size-warning-rail" bubbleRef={bubbleRef} />}
            </div>
          ) : (
            <p className="font-body text-body-sm italic text-light-on-surface-variant">
              Select size on the retailer&apos;s page
            </p>
          )}

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleAdd}
              aria-describedby={sizeWarning > 0 ? "size-warning-rail" : undefined}
              data-testid="add-to-bag"
              className="inline-flex h-10 items-center justify-center bg-light-primary px-gutter-lg font-label text-label-md uppercase tracking-widest text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container"
            >
              {added ? "ADDED ✓" : "ADD TO BAG"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
