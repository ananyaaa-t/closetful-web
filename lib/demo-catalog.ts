import { CURATED_CATALOG } from "@/lib/curated-catalog";
import { isProductSnapshot, type ProductSnapshot } from "@/lib/catalog-products";

export const PUBLIC_DEMO_CATALOG = CURATED_CATALOG;
export const DEMO_INITIAL_IDS = [
  "ulta-power-grip-primer", "ulta-clinique-almost-lipstick",
  "vuori-performance-jogger", "vuori-daily-legging-long",
  "athleta-salutation-stash", "athleta-brooklyn-ankle-pant",
];
export const DEMO_CATALOG = CURATED_CATALOG.filter((product) => DEMO_INITIAL_IDS.includes(product.id));

const LEGACY_SAMPLE_IDS = new Set([
  "coat", "jacket", "sweater", "bag", "handbag", "backpack", "shoes", "jewelry",
]);
const RETIRED_PRODUCT_IDS = new Set([
  "aritzia-super-puff", "aritzia-effortless-pant",
  "nordstrom-longchamp-tote", "nordstrom-birkenstock-boston",
  "free-people-hit-the-slopes", "free-people-way-home-shorts",
]);

export function demoSavedIdsFromStorage(raw: string | null): string[] | null {
  if (raw === null) return [...DEMO_INITIAL_IDS];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every((id) =>
      typeof id === "string" &&
      (LEGACY_SAMPLE_IDS.has(id) || RETIRED_PRODUCT_IDS.has(id) || PUBLIC_DEMO_CATALOG.some((item) => item.id === id))
    )) return null;
    const realIds = parsed.filter((id) => !LEGACY_SAMPLE_IDS.has(id) && !RETIRED_PRODUCT_IDS.has(id));
    // Replace stock-photo samples while preserving active saves and deliberately empty closets.
    return [...new Set<string>([
      ...(parsed.some((id) => LEGACY_SAMPLE_IDS.has(id)) ? DEMO_INITIAL_IDS : []),
      ...realIds,
    ])];
  } catch {
    return null;
  }
}

export function demoSavedProductsFromStorage(raw: string | null): ProductSnapshot[] | null {
  if (raw === null) return [...DEMO_CATALOG];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    if (parsed.every((entry) => typeof entry === "string")) {
      const ids = demoSavedIdsFromStorage(raw);
      return ids === null ? null : CURATED_CATALOG.filter((product) => ids.includes(product.id));
    }
    if (!parsed.every(isProductSnapshot)) return null;
    const urls = new Set<string>();
    return parsed.filter((product) => {
      const url = new URL(product.url).href;
      if (urls.has(url)) return false;
      urls.add(url);
      return true;
    });
  } catch {
    return null;
  }
}
