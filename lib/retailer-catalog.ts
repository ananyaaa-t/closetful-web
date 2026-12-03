import type { CuratedProduct } from "./curated-catalog";
import {
  approvedRetailerImage, catalogSource, CATALOG_PAGE_SIZE, CATALOG_MAX_PAGE,
  parseRetailerProductId, type CatalogSourceKey,
} from "./catalog-sources";
import { isRecord } from "./catalog-products";

export type CatalogPage = { products: CuratedProduct[]; hasMore: boolean };

function categoryFromType(type: string): string {
  const value = type.toLowerCase();
  if (/shoe|footwear|sneaker|boot|flat|slipper/.test(value)) return "shoes";
  if (/bag|backpack|carryall|tote|pouch|duffel|wallet|organizer/.test(value)) return "bags";
  if (/sock|hat|beanie|cap|glove|scarf|headband|accessor/.test(value)) return "accessories";
  if (/clothing|tee|top|pant|trouser|denim|jean|dress|bra|tank|bodysuit|sweater|sweat|short|shirt|jacket|outerwear|hoodie|legging|skirt|vest|coat|fleece/.test(value)) return "clothing";
  return "other";
}

export function normalizeRetailerProduct(raw: unknown, sourceKey: CatalogSourceKey): CuratedProduct | null {
  const source = catalogSource(sourceKey);
  if (!source || !isRecord(raw) || typeof raw.title !== "string" || !raw.title.trim() ||
      typeof raw.handle !== "string" || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(raw.handle) ||
      !Array.isArray(raw.images) || !Array.isArray(raw.variants)) {
    throw new Error("The store returned an unrecognized product format.");
  }
  const type = typeof raw.product_type === "string" ? raw.product_type : "";
  if (/gift[\s-]*card/i.test(`${raw.title} ${type}`)) return null;
  const image = raw.images.find((entry) => isRecord(entry) &&
    typeof entry.src === "string" && approvedRetailerImage(entry.src, sourceKey));
  const variant = raw.variants.find((entry) => isRecord(entry) &&
    entry.available !== false && typeof entry.price === "string" &&
    /^\d+(?:\.\d{1,2})?$/.test(entry.price));
  if (!isRecord(image) || typeof image.src !== "string" ||
      !isRecord(variant) || typeof variant.price !== "string") return null;
  const price = Number(variant.price);
  if (!Number.isFinite(price)) throw new Error("The store returned an invalid price.");
  return {
    id: `retailer:${source.key}:${raw.handle}`,
    store: source.name,
    name: raw.title.trim().slice(0, 500),
    url: `${source.origin}/products/${raw.handle}`,
    image_url: image.src,
    price,
    category: categoryFromType(type),
    tags: [],
    notes: "Product details from the retailer's public catalog. Confirm size, options, price, and availability at the store.",
    reviewedAt: new Date().toISOString().slice(0, 10),
  };
}

async function retailerJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    next: { revalidate: 600 },
  });
  if (!response.ok) throw new Error(`The store couldn't share product details (HTTP ${response.status}).`);
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("The store returned a blocked page instead of product details.");
  }
  return response.json();
}

export async function fetchRetailerCatalog(sourceKey: CatalogSourceKey, page: number): Promise<CatalogPage> {
  const source = catalogSource(sourceKey);
  if (!source || !Number.isInteger(page) || page < 1 || page > CATALOG_MAX_PAGE) {
    throw new Error("Choose a supported store and catalog page.");
  }
  const body = await retailerJson(`${source.origin}/products.json?limit=${CATALOG_PAGE_SIZE}&page=${page}`);
  if (!isRecord(body) || !Array.isArray(body.products)) throw new Error("The store returned an unrecognized catalog format.");
  const products = body.products
    .map((product) => normalizeRetailerProduct(product, sourceKey))
    .filter((product): product is CuratedProduct => product !== null);
  return { products, hasMore: body.products.length === CATALOG_PAGE_SIZE && page < CATALOG_MAX_PAGE };
}

export async function fetchRetailerProduct(id: string): Promise<CuratedProduct> {
  const parsed = parseRetailerProductId(id);
  if (!parsed) throw new Error("Choose a product from a connected store.");
  const body = await retailerJson(`${parsed.source.origin}/products/${parsed.handle}.json`);
  if (!isRecord(body)) throw new Error("The store returned an unrecognized product format.");
  const product = normalizeRetailerProduct(body.product, parsed.source.key);
  if (!product || product.id !== id) throw new Error("This product no longer has usable product details and a photo.");
  return product;
}
