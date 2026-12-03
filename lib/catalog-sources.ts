import type { RetailerName } from "./retailers";

type CatalogSource = {
  key: string;
  name: RetailerName;
  origin: string;
  imagePath: string;
};

export const CATALOG_SOURCES = [
  { key: "everlane", name: "Everlane", origin: "https://www.everlane.com", imagePath: "/s/files/1/0623/7916/3734/" },
  { key: "alo", name: "Alo Yoga", origin: "https://www.aloyoga.com", imagePath: "/s/files/1/2185/2813/" },
  { key: "girlfriend", name: "Girlfriend Collective", origin: "https://girlfriend.com", imagePath: "/s/files/1/0019/2217/0943/" },
  { key: "allbirds", name: "Allbirds", origin: "https://www.allbirds.com", imagePath: "/s/files/1/1104/4168/" },
  { key: "dagne-dover", name: "Dagne Dover", origin: "https://www.dagnedover.com", imagePath: "/s/files/1/0260/1439/" },
] as const satisfies readonly CatalogSource[];

export type CatalogSourceKey = (typeof CATALOG_SOURCES)[number]["key"];
export const CATALOG_PAGE_SIZE = 24;
export const CATALOG_MAX_PAGE = 50;

export function catalogSource(key: string) {
  return CATALOG_SOURCES.find((source) => source.key === key);
}

export function parseRetailerProductId(id: string) {
  const match = /^retailer:([a-z-]+):([a-z0-9][a-z0-9-]{0,199})$/.exec(id);
  const source = match ? catalogSource(match[1]) : undefined;
  return source && match ? { source, handle: match[2] } : null;
}

export function retailerProductFromUrl(raw: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
    const source = CATALOG_SOURCES.find((entry) =>
      new URL(entry.origin).hostname.replace(/^www\./, "") === url.hostname.replace(/^www\./, ""));
    const match = /^\/products\/([a-z0-9][a-z0-9-]{0,199})\/?$/.exec(url.pathname);
    return source && match ? { source, handle: match[1] } : null;
  } catch {
    return null;
  }
}

export function approvedRetailerImage(raw: string, sourceKey?: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && url.hostname === "cdn.shopify.com" &&
      !url.port && !url.username && !url.password &&
      /\.(avif|gif|jpe?g|png|webp)$/i.test(url.pathname) &&
      CATALOG_SOURCES.some((source) => (!sourceKey || source.key === sourceKey) &&
        url.pathname.startsWith(source.imagePath));
  } catch {
    return false;
  }
}

export const CATALOG_IMAGE_PATTERNS = CATALOG_SOURCES.map((source) => ({
  protocol: "https" as const,
  hostname: "cdn.shopify.com",
  port: "",
  pathname: `${source.imagePath}**`,
}));
