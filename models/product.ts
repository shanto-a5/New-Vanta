export type VerificationStatus = "verified" | "alternative" | "partial";

export interface ProductCutout {
  /** WebP cutout URL. */
  src: string;
  /**
   * "garment" = clean garment/product cutout.
   * "subject" = the retailer photo showed a model/scene, so the cutout contains it.
   */
  kind: "garment" | "subject";
}

export interface ProductImages {
  /** Pure-white 1200×1200 catalogue WebP of the hero image. */
  heroWhite: string;
  /** ≤1600 px WebP gallery image of the hero photo. */
  heroGallery: string;
  /** ≤800 px WebP thumbnail of the hero photo. */
  heroThumb: string;
  /** Transparent cutout of the hero photo, when one exists. */
  heroCutout: string | null;
  /** Preferred image for the clothing rail (garment cutout when available, else white hero). */
  rail: string;
  railKind: "garment" | "white";
  gallery: string[];
  thumbs: string[];
  catalogue: string[];
  cutouts: ProductCutout[];
}

/**
 * Canonical product record. One per asset_id in the production asset library.
 * Prices, titles, retailers and URLs come verbatim from the library manifests;
 * nothing here is invented. Fields the library does not provide (fabric,
 * sustainability, inventory, stock) intentionally do not exist.
 */
export interface Product {
  /** Asset id, e.g. "IMAGE-001-P04". Also the canonical product id. */
  id: string;
  productCode: string;
  slug: string;
  /** Decoded retailer page title (display title). */
  title: string;
  rawPageTitle: string;
  category: string;
  retailer: string;
  /** Short retailer label for buttons, e.g. "Daraz BD". */
  retailerShort: string;
  productUrl: string;
  /** Numeric value derived from priceText — used only to total listed prices in the bag. */
  price: number;
  currency: string;
  /** Retailer price as recorded in the manifests, e.g. "৳1,150". Display verbatim. */
  priceText: string;
  /** ISO date the price was checked at the retailer, e.g. "2026-12-24". */
  priceCheckedOn: string;
  colourText: string;
  verification: VerificationStatus;
  /** "Alternative" | "Similar" | null */
  verificationLabel: string | null;
  /** Known sizes from the retailer listing, or null when the listing exposes none. */
  sizes: string[] | null;
  /** Look ids (look-01 … look-11) this product appears in. */
  looks: string[];
  shared: boolean;
  assetDir: string;
  images: ProductImages;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  products: string[];
  featured: boolean;
  season: string;
  year: number;
}

export interface CartItem {
  productId: string;
  /** Selected size, or "" when the retailer listing exposes no size options. */
  size: string;
  color: string;
  quantity: number;
  selectedImageIndex: number;
}
