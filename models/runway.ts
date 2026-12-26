export interface RunwayLook {
  /** Website look id: look-01 … look-11. */
  id: string;
  /** Display name: LOOK 01 … LOOK 11. */
  name: string;
  lookNumber: number;
  /** Library group the look came from, e.g. "IMAGE-012" for look-11. */
  sourceGroup: string;
  /** Always "" — walking-model video is still a HUMAN ACTION REQUIRED item. */
  modelVideo: string;
  /** Desktop WebP model image (same as modelDesktop; kept for convenience). */
  modelImage: string;
  /** ≤1400 px wide WebP on pure #FFFFFF, 2:3 portrait. */
  modelDesktop: string;
  /** ≤800 px wide WebP on pure #FFFFFF, 2:3 portrait. */
  modelMobile: string;
  /** Library-relative master PNG path (archive only — never sent to the browser). */
  modelMaster: string;
  aspectRatio: string;
  modelQcStatus: string;
  /** Internal Pinterest reference filename — never rendered. */
  referencePhoto: string;
  /** Canonical product ids (asset ids) shown in this look. */
  products: string[];
  /** Records excluded from the look (e.g. IMAGE-001-P02) — never rendered. */
  nonPurchasableRecords: string[];
}
