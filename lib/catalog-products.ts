import { findCuratedProduct, type CuratedProduct } from "./curated-catalog";
import { parseRetailerProductId } from "./catalog-sources";
import { RETAILERS } from "./retailers";

export type ProductSnapshot = Omit<CuratedProduct, "store" | "image_url"> & {
  store: string;
  image_url: string | null;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function productUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.href : null;
  } catch {
    return null;
  }
}

export function catalogProductUrl(id: string): string | null {
  const curated = findCuratedProduct(id);
  if (curated) return new URL(curated.url).href;
  const retailer = parseRetailerProductId(id);
  return retailer ? `${retailer.source.origin}/products/${retailer.handle}` : null;
}

export function isProductSnapshot(value: unknown): value is ProductSnapshot {
  if (!isRecord(value) || typeof value.id !== "string" || value.id.length > 3000 ||
      typeof value.url !== "string" || value.url.length > 2000 || !productUrl(value.url) ||
      typeof value.name !== "string" || !value.name.trim() || value.name.length > 500 ||
      typeof value.store !== "string" || !value.store.trim() || value.store.length > 100 ||
      !(value.price === null || (typeof value.price === "number" && Number.isFinite(value.price) && value.price >= 0)) ||
      !(value.image_url === null || (typeof value.image_url === "string" && productUrl(value.image_url))) ||
      !(value.image_source_url === undefined || (typeof value.image_source_url === "string" && productUrl(value.image_source_url))) ||
      !(value.category === null || (typeof value.category === "string" && value.category.length <= 100)) ||
      !(value.notes === null || (typeof value.notes === "string" && value.notes.length <= 10000)) ||
      !Array.isArray(value.tags) || value.tags.length > 50 ||
      !value.tags.every((tag) => typeof tag === "string" && tag.length <= 100) ||
      typeof value.reviewedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.reviewedAt)) return false;
  return value.id === `url:${productUrl(value.url)}` || catalogProductUrl(value.id) === productUrl(value.url);
}

export function isCatalogProduct(value: unknown): value is CuratedProduct {
  return isProductSnapshot(value) && typeof value.image_url === "string" &&
    catalogProductUrl(value.id) === productUrl(value.url) &&
    RETAILERS.some((retailer) => retailer.name === value.store);
}

export function mergeCatalogProducts(
  existing: CuratedProduct[],
  incoming: CuratedProduct[],
): CuratedProduct[] {
  const urls = new Set(existing.map((product) => new URL(product.url).href));
  return [...existing, ...incoming.filter((product) => {
    const url = new URL(product.url).href;
    if (urls.has(url)) return false;
    urls.add(url);
    return true;
  })];
}
