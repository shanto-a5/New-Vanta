"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { getProductById } from "@/lib/products";
import { formatBdt } from "@/lib/format";
import { useState, useCallback, useEffect } from "react";

function BagIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M4 6.5h12l-1 10.5H5L4 6.5Z" />
      <path d="M7.2 6.5V5.2a2.8 2.8 0 0 1 5.6 0v1.3" />
    </svg>
  );
}

export function CartIndicator() {
  const cart = useCart();
  const [isOpen, setIsOpen] = useState(false);

  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const rows = cart.items
    .map((item) => ({ item, product: getProductById(item.productId) }))
    .filter((row): row is { item: (typeof cart.items)[number]; product: NonNullable<ReturnType<typeof getProductById>> } =>
      Boolean(row.product)
    );

  const hasSizedItems = rows.some(({ item }) => item.size !== "");

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleCart}
        data-testid="shopping-bag"
        aria-expanded={isOpen}
        aria-label={`Shopping bag, ${cart.count} items`}
        className="shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change"
      >
        <BagIcon />
        <span className="font-label text-label-md uppercase tabular-nums" data-testid="bag-count">
          BAG ({cart.count})
        </span>
      </button>

      {isOpen && <div className="fixed inset-0 bg-light-primary/35 z-40" onClick={closeCart} />}

      {isOpen && (
        <div
          className="fixed top-0 right-0 bottom-0 w-full max-w-lg bg-light-surface text-light-on-surface border-l border-light-outline-variant z-50 flex flex-col justify-between"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          data-testid="bag-drawer"
        >
          <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-headline-md uppercase tracking-tight tabular-nums">
              BAG ({cart.count})
            </h2>
            <button
              type="button"
              onClick={closeCart}
              className="font-label text-label-sm uppercase text-light-on-surface-variant hover:text-light-on-surface border border-light-outline-variant px-gutter-sm py-gutter-xs"
              data-testid="bag-close"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-gutter-xl divide-y divide-light-outline-variant">
            {rows.length === 0 ? (
              <div className="py-gutter-lg text-center text-light-on-surface-variant font-body text-body-md">
                Your bag is empty
              </div>
            ) : (
              rows.map(({ item, product }) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="py-gutter-lg flex gap-gutter-md items-start"
                  data-testid="bag-item"
                  data-product-id={item.productId}
                >
                  <div className="relative w-20 h-24 bg-white border border-light-outline-variant shrink-0 overflow-hidden">
                    <Image
                      src={product.images.heroWhite}
                      alt={product.title}
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-baseline justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface line-clamp-2">
                        {product.title}
                      </span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums shrink-0">
                        {formatBdt(product.price * item.quantity)}
                      </span>
                    </div>
                    <span className="font-body text-[11px] text-light-on-surface-variant">
                      {product.retailer} · {product.priceText} each
                    </span>
                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                      {item.size
                        ? `Size ${item.size}`
                        : product.sizes && product.sizes.length > 0
                          ? "Size not selected"
                          : "Size selected at retailer"}{" "}
                      × {item.quantity}
                    </span>
                    <div className="flex items-center justify-between gap-2 pt-gutter-sm">
                      <div className="inline-flex items-center border border-light-outline-variant">
                        <button
                          type="button"
                          onClick={() => cart.updateQty(item.productId, item.size, item.color, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                          aria-label={`Decrease quantity of ${product.title}`}
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-label text-label-sm tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => cart.updateQty(item.productId, item.size, item.color, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                          aria-label={`Increase quantity of ${product.title}`}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => cart.removeItem(item.productId, item.size, item.color)}
                        data-testid="bag-remove"
                        className="font-label text-label-sm uppercase text-light-on-surface-variant hover:text-accent underline"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-gutter-xl py-gutter-lg border-t border-light-outline-variant">
            <div className="flex items-center justify-between mb-gutter-sm">
              <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface">
                Bag subtotal
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums" data-testid="bag-subtotal">
                {formatBdt(cart.subtotal)}
              </span>
            </div>
            <p className="font-body text-[11px] leading-[16px] text-light-on-surface-variant">
              Sum of the retailers&apos; listed prices, checked 24 Dec 2026. VANTA does not process
              payments — complete each purchase on the retailer&apos;s page
              {hasSizedItems ? ", where sizes and availability are confirmed" : ""}.
            </p>
            {rows.length > 0 ? (
              <Link
                href="/checkout"
                onClick={closeCart}
                data-testid="checkout-button"
                className="mt-gutter-md inline-flex w-full h-11 items-center justify-center bg-light-primary text-light-on-primary border border-light-primary font-label text-label-md uppercase tracking-widest hover:bg-light-primary-container transition-colors duration-state-change"
              >
                CHECKOUT
              </Link>
            ) : (
              <button
                type="button"
                disabled
                data-testid="checkout-button"
                className="mt-gutter-md inline-flex w-full h-11 items-center justify-center bg-light-primary text-light-on-primary border border-light-primary font-label text-label-md uppercase tracking-widest opacity-40 cursor-not-allowed"
              >
                CHECKOUT
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
