import raw from "./catalog.generated.json";
import type { Collection, Product, RunwayLook } from "@/models";

export interface VantaCatalog {
  generatedFrom: string | null;
  priceCheckedOn: string;
  publicPrefix: string;
  totals: {
    looks: number;
    uniqueProducts: number;
    purchasableProductRecords: number;
    nonPurchasableRecords: number;
    sharedProducts: number;
  };
  skippedGroups: { reference_image_id: string; reason: string }[];
  products: Product[];
  looks: RunwayLook[];
  collections: Collection[];
}

/**
 * Typed access to data/vanta/catalog.generated.json, which is produced by
 * scripts/build-vanta-catalog.mjs from the read-only production asset library.
 * Regenerate with: node scripts/build-vanta-catalog.mjs
 */
export const catalog = raw as unknown as VantaCatalog;

export const catalogProducts: Product[] = catalog.products;
export const catalogLooks: RunwayLook[] = catalog.looks;
export const catalogCollections: Collection[] = catalog.collections;
