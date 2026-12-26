import Image from "next/image";
import type { Product } from "@/models";
import { formatCheckedDate } from "@/lib/format";

interface ProductCardProps {
  product: Product;
}

/**
 * Product card backed by the canonical catalog record.
 * Uses the pure-white catalogue WebP (object-contain on white), shows the
 * retailer's listed price with its check date and links out to the retailer.
 */
export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group flex flex-col border border-light-outline-variant bg-white">
      <div className="relative aspect-square overflow-hidden bg-white">
        <Image
          src={product.images.heroWhite}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.verificationLabel && (
          <span className="absolute left-3 top-3 border border-light-outline bg-white px-2 py-0.5 font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant">
            {product.verificationLabel}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-light-outline-variant p-4">
        <span className="font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant">
          {product.category} · {product.retailerShort}
        </span>
        <h3
          title={product.title}
          className="font-title text-title-md text-light-on-surface line-clamp-2"
        >
          {product.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-title text-title-md text-light-on-surface tabular-nums">
            {product.priceText}
          </span>
          <span className="font-body text-[11px] text-light-on-surface-variant">
            checked {formatCheckedDate(product.priceCheckedOn)}
          </span>
        </div>
        <a
          href={product.productUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center justify-center border border-light-primary bg-light-primary px-4 py-2 font-label text-label-md uppercase tracking-widest text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container"
        >
          View at {product.retailerShort} ↗
        </a>
      </div>
    </article>
  );
}
