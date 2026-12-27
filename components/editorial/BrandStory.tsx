"use client";

import { FabricFlip } from "@/components/editorial/FabricFlip";
import { catalog } from "@/data/vanta/catalog";
import { formatCheckedDate } from "@/lib/format";

interface BrandStoryProps {
  className?: string;
}

const fabricPlaceholders = [
  { label: "Fabric macro 01", note: "Front / reverse photography pending" },
  { label: "Fabric macro 02", note: "Front / reverse photography pending" },
  { label: "Fabric macro 03", note: "Front / reverse photography pending" },
];

export function BrandStory({ className = "" }: BrandStoryProps) {
  const lookCount = catalog.looks.length;
  const productCount = catalog.products.length;
  const checkedOn = formatCheckedDate(catalog.priceCheckedOn);
  const retailers = Array.from(new Set(catalog.products.map((p) => p.retailerShort))).join(", ");

  return (
    <section className={`bg-light-surface py-16 md:py-24 ${className}`.trim()} data-testid="brand-story">
      <div className="px-page-margin-mobile md:px-page-margin">
        <div className="max-w-3xl">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            The Edit
          </span>
          <h2 className="mt-3 font-headline text-headline-lg md:text-display-lg uppercase tracking-tight text-light-on-surface">
            {lookCount} Looks. {productCount} Pieces.
          </h2>
          <p className="mt-5 max-w-2xl font-body text-body-md leading-[24px] text-light-on-surface-variant">
            VANTA is a curated runway edit. Every look is styled from real, purchasable pieces
            sourced from independent retailers — {retailers}. Prices are the retailers&apos; listed
            prices, checked {checkedOn}; purchases are completed on the retailer&apos;s own page.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div
              className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 border border-dashed border-light-outline-variant bg-light-surface-container-low p-6 text-center"
              data-testid="editorial-placeholder"
            >
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Editorial image
              </span>
              <span className="max-w-xs font-body text-body-sm leading-[18px] text-light-on-surface-variant">
                Placeholder — awaiting VANTA editorial photography. See HUMAN_ACTION_REQUIRED.md.
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-10 lg:col-span-7">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div>
                <h3 className="font-headline text-headline-md uppercase tracking-tight text-light-on-surface">
                  Real pieces, real links
                </h3>
                <p className="mt-3 font-body text-body-md leading-[24px] text-light-on-surface-variant">
                  Each garment in a look links straight to the retailer listing it was checked
                  against. Shared pieces — like the white Bata SURGE sneakers — appear in several
                  looks but are listed once on the rail.
                </p>
              </div>
              <div>
                <h3 className="font-headline text-headline-md uppercase tracking-tight text-light-on-surface">
                  Labelled honestly
                </h3>
                <p className="mt-3 font-body text-body-md leading-[24px] text-light-on-surface-variant">
                  Where the closest available listing differs from the styling reference, the piece
                  is tagged Alternative or Similar. Nothing is presented as an exact match when it
                  isn&apos;t.
                </p>
              </div>
            </div>

            <div id="materials" className="scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-headline text-headline-md uppercase tracking-tight text-light-on-surface">
                  Tactile materials
                </h3>
                <span className="font-label text-[10px] uppercase tracking-widest text-light-on-surface-variant">
                  Placeholder
                </span>
              </div>
              <p className="mt-2 font-body text-body-sm leading-[18px] text-light-on-surface-variant">
                Fabric macro photography is not in the production asset library yet. These swatches
                stay as documented placeholders until it is supplied.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {fabricPlaceholders.map((swatch) => (
                  <FabricFlip key={swatch.label} label={swatch.label} note={swatch.note} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
