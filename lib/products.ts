import { Product, Collection, RunwayLook } from '../models';
import { products as productData, collections as collectionData } from '../data/products';
import { runwayLooks } from '../data/runway';

export function getAllProducts(): Product[] {
  return productData;
}

export function getProductById(id: string): Product | undefined {
  return productData.find((p) => p.id === id);
}

export function getProductsByIds(ids: string[]): Product[] {
  return ids
    .map((id) => getProductById(id))
    .filter((p): p is Product => Boolean(p));
}

export function getProductBySlug(slug: string): Product | undefined {
  return productData.find(p => p.slug === slug);
}

/**
 * The library has no editorial "featured" flag, so this returns the first
 * products in catalog order. Kept so existing call-sites keep working.
 */
export function getFeaturedProducts(limit?: number): Product[] {
  return limit ? productData.slice(0, limit) : productData;
}

export function getAllLooks(): RunwayLook[] {
  return runwayLooks;
}

export function getLookById(id: string): RunwayLook | undefined {
  return runwayLooks.find((l) => l.id === id);
}

export function getAllCollections(): Collection[] {
  return collectionData;
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return collectionData.find(c => c.slug === slug);
}
