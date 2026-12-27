"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { getProductById } from "@/lib/products";
import { formatBdt } from "@/lib/format";

/**
 * Checkout entry view. Reuses the shared cart state (no duplicated cart logic)
 * and shows an honest order summary. No payment provider is connected yet, so
 * no order is placed and no payment is taken.
 *
 * Items that were added without a size can be given one here: any product
 * whose listing exposes size options must have a size selected before an
 * order can be completed. Products without listed sizes (sizes: null) are
 * never blocked and no sizes are invented for them.
 */
export function CheckoutView() {
  const cart = useCart();
  const [completeAttempted, setCompleteAttempted] = useState(false);

  const rows = cart.items
    .map((item) => ({ item, product: getProductById(item.productId) }))
    .filter(
      (row): row is { item: (typeof cart.items)[number]; product: NonNullable<ReturnType<typeof getProductById>> } =>
        Boolean(row.product)
    );

  const missingSizeRows = rows.filter(
    ({ item, product }) => Boolean(product.sizes && product.sizes.length > 0) && !item.size
  );
  const hasMissingSize = missingSizeRows.length > 0;

  if (rows.length === 0) {
    return (
      <section
        className="px-page-margin-mobile md:px-page-margin py-16 md:py-24"
        data-testid="checkout-empty"
      >
        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          Checkout
        </span>
        <h1 className="mt-2 font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[60px] font-extrabold uppercase tracking-tight text-light-on-surface">
          YOUR BAG IS EMPTY
        </h1>
        <p className="mt-4 max-w-md font-body text-body-md text-light-on-surface-variant">
          Add a piece from the runway or the rail to review it here.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center bg-light-primary px-gutter-lg font-label text-label-md uppercase tracking-widest text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container"
          >
            BACK TO THE RUNWAY
          </Link>
          <Link
            href="/#rail"
            className="inline-flex h-10 items-center justify-center border border-light-outline-variant px-gutter-lg font-label text-label-md uppercase tracking-widest text-light-on-surface transition-colors duration-state-change hover:border-light-primary"
          >
            EXPLORE THE RAIL
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      className="px-page-margin-mobile md:px-page-margin py-10 md:py-14"
      data-testid="checkout-view"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div>
          <h1 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[60px] font-extrabold uppercase tracking-tight text-light-on-surface">
            CHECKOUT
          </h1>
          <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
            Review your bag before continuing.
          </p>
        </div>
        <Link
          href="/"
          className="font-label text-label-md uppercase tracking-widest text-light-on-surface hover:text-accent transition-colors duration-state-change"
        >
          ← BACK TO THE RUNWAY
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <h2 className="mb-3 font-label text-label-md uppercase tracking-widest text-light-on-surface-variant tabular-nums">
            YOUR ITEMS ({cart.count})
          </h2>
          <div className="divide-y divide-light-outline-variant border-y border-light-outline-variant">
            {rows.map(({ item, product }) => {
              const needsSize = Boolean(product.sizes && product.sizes.length > 0);
              const sizeMissing = needsSize && !item.size;
              return (
                <article
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-start gap-gutter-md py-gutter-lg"
                  data-testid="checkout-item"
                  data-product-id={item.productId}
                  data-size-missing={sizeMissing ? "true" : undefined}
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden border border-light-outline-variant bg-white">
                    <Image
                      src={product.images.heroWhite}
                      alt={product.title}
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
                    <div className="flex items-baseline justify-between gap-gutter-sm">
                      <h3 className="font-title text-title-md text-light-on-surface line-clamp-2">
                        {product.title}
                      </h3>
                      <span className="shrink-0 font-title text-title-md text-light-on-surface tabular-nums">
                        {formatBdt(product.price * item.quantity)}
                      </span>
                    </div>
                    {needsSize ? (
                      <div className="flex flex-col gap-1.5">
                        {sizeMissing && (
                          <span
                            className="font-label text-label-sm uppercase tracking-wide text-accent"
                            data-testid="checkout-item-size-status"
                          >
                            Select a size to continue
                          </span>
                        )}
                        <div
                          className="flex items-center gap-1.5 flex-wrap"
                          role="group"
                          aria-label={`Select size for ${product.title}`}
                        >
                          {(product.sizes ?? []).map((size) => (
                            <button
                              key={size}
                              type="button"
                              onClick={() => cart.changeSize(item.productId, item.size, item.color, size)}
                              aria-pressed={item.size === size}
                              aria-label={`Size ${size} for ${product.title}`}
                              data-testid="checkout-size-option"
                              className={
                                item.size === size
                                  ? "min-w-[32px] h-8 px-2 font-label text-label-sm bg-light-primary text-light-on-primary border border-light-primary"
                                  : "min-w-[32px] h-8 px-2 font-label text-label-sm text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change"
                              }
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                        <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                          {item.size ? `Size ${item.size} · Qty ${item.quantity}` : `Qty ${item.quantity}`}
                        </span>
                      </div>
                    ) : (
                      <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                        Size selected at retailer · Qty {item.quantity}
                      </span>
                    )}
                    <span className="font-body text-[11px] text-light-on-surface-variant">
                      {product.priceText} each
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-5 xl:col-span-4">
          <div className="flex flex-col gap-gutter-md border border-light-outline-variant bg-light-surface-container-low p-gutter-lg">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant">
                Items
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums" data-testid="checkout-count">
                {cart.count}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-light-outline-variant pt-gutter-md">
              <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface">
                Subtotal
              </span>
              <span
                className="font-title text-title-md text-light-on-surface tabular-nums"
                data-testid="checkout-subtotal"
              >
                {formatBdt(cart.subtotal)}
              </span>
            </div>

            {hasMissingSize && (
              <div
                className="border-t border-light-outline-variant pt-gutter-md"
                data-testid="checkout-size-missing"
                role="status"
              >
                <p className="font-label text-label-sm uppercase tracking-widest text-accent">
                  Size required before checkout
                </p>
                <p className="mt-2 font-body text-body-sm leading-[18px] text-light-on-surface-variant">
                  Select a size for{" "}
                  {missingSizeRows.map(({ item, product }) => product.title).join(", ")} above, then
                  continue.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setCompleteAttempted(true)}
              disabled={hasMissingSize}
              aria-disabled={hasMissingSize}
              aria-describedby={hasMissingSize ? "checkout-size-missing" : undefined}
              data-testid="checkout-complete"
              className={
                hasMissingSize
                  ? "inline-flex h-11 w-full items-center justify-center bg-light-primary text-light-on-primary border border-light-primary font-label text-label-md uppercase tracking-widest opacity-40 cursor-not-allowed"
                  : "inline-flex h-11 w-full items-center justify-center bg-light-primary text-light-on-primary border border-light-primary font-label text-label-md uppercase tracking-widest transition-colors duration-state-change hover:bg-light-primary-container"
              }
            >
              COMPLETE ORDER
            </button>

            {hasMissingSize ? (
              <p
                className="font-body text-[11px] leading-[16px] text-light-on-surface-variant"
                data-testid="checkout-complete-hint"
              >
                Choose a size for each item that has size options to enable checkout.
              </p>
            ) : (
              completeAttempted && (
                <p
                  className="font-body text-[11px] leading-[16px] text-light-on-surface-variant"
                  data-testid="checkout-complete-status"
                  role="status"
                >
                  Online payment is not connected yet. No order has been placed and no payment has
                  been taken.
                </p>
              )
            )}

            <div
              className="border-t border-light-outline-variant pt-gutter-md"
              data-testid="checkout-notice"
            >
              <p className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">
                Payment not connected yet
              </p>
              <p className="mt-2 font-body text-body-sm leading-[18px] text-light-on-surface-variant">
                Online payment is not enabled on VANTA yet. No order has been placed and no payment
                has been taken. Your bag is saved on this device.
              </p>
            </div>

            <Link
              href="/"
              data-testid="continue-shopping"
              className="mt-1 inline-flex h-10 items-center justify-center border border-light-outline-variant bg-light-surface px-gutter-lg font-label text-label-md uppercase tracking-widest text-light-on-surface transition-colors duration-state-change hover:border-light-primary"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
