import type { RunwayLook } from "@/models";
import { catalogLooks } from "./vanta/catalog";

export type { RunwayLook };

/**
 * Eleven runway looks backed by the production asset library
 * (look-01 … look-11; look-11 comes from library group IMAGE-012).
 * Regenerate with: node scripts/build-vanta-catalog.mjs
 */
export const runwayLooks: RunwayLook[] = catalogLooks;

export const runwayModels = catalogLooks.map((look) => ({
  id: `model-${String(look.lookNumber).padStart(2, "0")}`,
  name: look.name,
  image: look.modelDesktop,
  lookId: look.id,
}));
