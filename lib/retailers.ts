export const RETAILERS = [
  { name: "Sephora", domain: "sephora.com", url: "https://www.sephora.com/", productPath: /\/product\/[^/]+/ },
  { name: "Everlane", domain: "everlane.com", url: "https://www.everlane.com/", productPath: /^\/products\/[^/]+/ },
  { name: "Ulta Beauty", domain: "ulta.com", url: "https://www.ulta.com/", productPath: /^\/p\/[^/]+/ },
  { name: "Dagne Dover", domain: "dagnedover.com", url: "https://www.dagnedover.com/", productPath: /^\/products\/[^/]+/ },
  { name: "Alo Yoga", domain: "aloyoga.com", url: "https://www.aloyoga.com/", productPath: /^\/products\/[^/]+/ },
  { name: "Vuori", domain: "vuoriclothing.com", url: "https://vuoriclothing.com/", productPath: /^\/products\/[^/]+/ },
  { name: "Athleta", domain: "athleta.gap.com", url: "https://athleta.gap.com/", productPath: /^\/browse\/product\.do$/ },
  { name: "lululemon", domain: "lululemon.com", url: "https://shop.lululemon.com/", productPath: /^\/p\/[^/]+/ },
  { name: "Aerie", domain: "ae.com", url: "https://www.ae.com/us/en/c/aerie/cat4840006", productPath: /\/p\/[^/]+/ },
  { name: "Girlfriend Collective", domain: "girlfriend.com", url: "https://girlfriend.com/", productPath: /^\/products\/[^/]+/ },
  { name: "Allbirds", domain: "allbirds.com", url: "https://www.allbirds.com/", productPath: /^\/products\/[^/]+/ },
] as const;

export type RetailerName = (typeof RETAILERS)[number]["name"];

export function retailerForUrl(url: URL) {
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return undefined;
  return RETAILERS.find(({ domain }) => url.hostname === domain || url.hostname.endsWith(`.${domain}`));
}

export function isRetailerProductUrl(url: URL): boolean {
  const retailer = retailerForUrl(url);
  if (!retailer) return false;
  return retailer.productPath.test(url.pathname) &&
    (retailer.name !== "Athleta" || /^\d+$/.test(url.searchParams.get("pid") ?? ""));
}
