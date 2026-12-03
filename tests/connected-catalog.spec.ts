import { expect, test, type Page } from "@playwright/test";
import { CATALOG_SOURCES } from "../lib/catalog-sources";
import { isCatalogProduct } from "../lib/catalog-products";
import { CURATED_CATALOG, type CuratedProduct } from "../lib/curated-catalog";

const jeans: CuratedProduct = {
  id: "retailer:everlane:connected-jeans", store: "Everlane", name: "Connected jeans",
  url: "https://www.everlane.com/products/connected-jeans",
  image_url: CURATED_CATALOG.find((product) => product.store === "Everlane")!.image_url,
  category: "clothing", price: 65, tags: [], notes: null, reviewedAt: "2026-12-03",
};
const jacket: CuratedProduct = {
  ...jeans, id: "retailer:everlane:connected-jacket", name: "Connected jacket",
  url: "https://www.everlane.com/products/connected-jacket",
};

async function emptyCatalogs(page: Page) {
  await page.route("**/api/catalog-products?**", (route) => route.fulfill({
    json: { products: [], hasMore: false },
  }));
}

test("connected pages merge without duplicates and newly discovered saves toggle with a stable Save label", async ({ page }) => {
  await page.route("**/api/catalog-products?**", (route) => {
    const url = new URL(route.request().url());
    const first = url.searchParams.get("page") === "1";
    return route.fulfill({ json: url.searchParams.get("source") === "everlane"
      ? { products: first ? [CURATED_CATALOG[2], jeans] : [jeans, jacket], hasMore: first }
      : { products: [], hasMore: false } });
  });
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save", exact: true });
  await expect(shop.getByRole("article")).toHaveCount(23);
  await shop.getByRole("button", { name: "Everlane", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(3);
  await shop.getByRole("button", { name: "Load more products", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(4);
  await expect(shop.getByRole("button", { name: "Load more products", exact: true })).toHaveCount(0);
  await shop.getByRole("searchbox", { name: "Search products", exact: true }).fill("connected jeans");
  await expect(shop.getByRole("article")).toHaveCount(1);
  const card = shop.getByRole("article", { name: jeans.name, exact: true });
  await card.getByRole("button", { name: `Save ${jeans.name}`, exact: true }).click();
  await expect(card.getByRole("button", { name: `Unsave ${jeans.name}`, exact: true })).toHaveText("Save");
  await expect(page.getByRole("button", { name: "My closet (7)", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("region", { name: "Demo closet", exact: true })
    .getByRole("article", { name: jeans.name, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  await shop.getByRole("button", { name: "Everlane", exact: true }).click();
  await card.getByRole("button", { name: `Unsave ${jeans.name}`, exact: true }).click();
  await expect(card.getByRole("button", { name: `Save ${jeans.name}`, exact: true })).toHaveText("Save");
  await page.reload();
  await expect(page.getByRole("button", { name: "My closet (6)", exact: true })).toBeVisible();
});

test("a failed store can retry the same page without discarding other connected products", async ({ page }) => {
  const pages: string[] = [];
  let fail = true;
  const other: CuratedProduct = {
    ...jeans, id: "retailer:allbirds:connected-runner", store: "Allbirds",
    name: "Connected runner", url: "https://www.allbirds.com/products/connected-runner",
  };
  await page.route("**/api/catalog-products?**", (route) => {
    const url = new URL(route.request().url());
    const source = url.searchParams.get("source");
    if (source === "everlane") {
      pages.push(url.searchParams.get("page")!);
      return route.fulfill(fail
        ? { status: 502, json: { error: "Everlane isn't sharing more products right now." } }
        : { json: { products: [jeans], hasMore: false } });
    }
    return route.fulfill({ json: { products: source === "allbirds" ? [other] : [], hasMore: false } });
  });
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save", exact: true });
  await expect(shop.getByRole("article", { name: other.name, exact: true })).toBeVisible();
  await expect(shop.getByRole("alert")).toContainText("Everlane isn't sharing");
  fail = false;
  await shop.getByRole("button", { name: "Retry Everlane", exact: true }).click();
  await expect(shop.getByRole("article", { name: jeans.name, exact: true })).toBeVisible();
  await expect(shop.getByRole("article", { name: other.name, exact: true })).toBeVisible();
  await expect(shop.getByRole("alert")).toHaveCount(0);
  expect(pages).toEqual(["1", "1"]);
});

test("pasting an unsupported link provides manual details, preserves zero price, and saves on mobile", async ({ page }) => {
  await emptyCatalogs(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  const form = page.getByRole("region", { name: "Add products", exact: true });
  await form.getByLabel("Product URL", { exact: true }).fill("https://shop.example/products/my-find");
  await form.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("Automatic details aren't available");
  await form.getByLabel("Product name", { exact: true }).fill("My retailer find");
  await form.getByLabel("Price in USD (optional)", { exact: true }).fill("0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await form.getByRole("button", { name: "Save", exact: true }).click();
  const card = page.getByRole("region", { name: "Demo closet", exact: true })
    .getByRole("article", { name: "My retailer find", exact: true });
  await expect(card.getByText("$0.00 USD - checked price", { exact: true })).toBeVisible();
  await expect(card.getByRole("link", { name: "View at SHOP", exact: true }))
    .toHaveAttribute("href", "https://shop.example/products/my-find");
  await page.reload();
  await expect(card).toBeVisible();
  await page.getByRole("button", { name: "Help me choose", exact: true }).click();
  await page.getByRole("button", { name: "Shortlist My retailer find", exact: true }).click();
  await expect(page.getByRole("region", { name: "Compare shortlist", exact: true })
    .getByRole("columnheader", { name: "My retailer find", exact: false })).toBeVisible();
  await page.getByRole("button", { name: "My closet (7)", exact: true }).click();
  await card.getByRole("button", { name: "Remove My retailer find from demo closet", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "My closet (6)", exact: true })).toBeVisible();
});

test("editing a link cancels an older preview instead of replacing the new input", async ({ page }) => {
  await emptyCatalogs(page);
  let release = () => {};
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/api/product-preview", async (route) => {
    await gate;
    await route.fulfill({ json: { product: jeans } });
  });
  await page.goto("/demo");
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  const form = page.getByRole("region", { name: "Add products", exact: true });
  await form.getByLabel("Product URL", { exact: true }).fill(jeans.url);
  const requested = page.waitForRequest("**/api/product-preview");
  await form.getByRole("button", { name: "Preview", exact: true }).click();
  await requested;
  const cancelled = page.waitForEvent("requestfailed", (request) => request.url().endsWith("/api/product-preview"));
  await form.getByLabel("Product URL", { exact: true }).fill(jacket.url);
  release();
  await cancelled;
  await expect(form.getByLabel("Product URL", { exact: true })).toHaveValue(jacket.url);
  await expect(form.getByLabel("Product name", { exact: true })).toHaveCount(0);
  await expect(form.getByRole("button", { name: "Preview", exact: true })).toBeEnabled();
});

test("preview and listing APIs reject untrusted input and accept validated saved-link comparisons", async ({ request, baseURL }) => {
  if (!baseURL) throw new Error("App URL is required");
  const headers = { origin: new URL(baseURL).origin };
  expect((await request.post("/api/product-preview", {
    headers: { origin: "https://another.example" }, data: { url: jeans.url },
  })).status()).toBe(403);
  expect((await request.post("/api/product-preview", { headers, data: { url: "javascript:alert(1)" } })).status()).toBe(400);
  expect((await request.get("/api/catalog-products?source=unknown&page=1")).status()).toBe(400);
  expect((await request.get("/api/catalog-products?source=everlane&page=51")).status()).toBe(400);
  const snapshot = { ...jeans, id: "url:https://shop.example/products/my-find", url: "https://shop.example/products/my-find" };
  const response = await request.post("/api/retrieve", { headers, data: {
    mode: "demo", query: "An inexpensive find", itemIds: [snapshot.id], demoProducts: [snapshot],
    maxPrice: 1, category: "All", priorities: [],
  } });
  expect(response.status()).toBe(200);
  expect((await response.json()).selection.picks).toEqual([]);
});

test("live connections load retailer photos, paginate, and preview a real product link", async ({ page, request, baseURL }) => {
  test.skip(process.env.CLOSETFUL_LIVE_CATALOGS !== "1", "Opt in to real retailer network checks.");
  test.setTimeout(240000);
  if (!baseURL) throw new Error("App URL is required");
  const responses = CATALOG_SOURCES.map((source) => page.waitForResponse((response) =>
    response.url().includes(`/api/catalog-products?source=${source.key}&page=1`)));
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save", exact: true });
  const firstPages = await Promise.all(responses);
  let pasted: CuratedProduct | undefined;
  for (const [index, response] of firstPages.entries()) {
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.products.length).toBeGreaterThan(2);
    expect(body.products.every(isCatalogProduct)).toBe(true);
    await shop.getByRole("button", { name: CATALOG_SOURCES[index].name, exact: true }).click();
    await expect.poll(() => shop.getByRole("article").count()).toBeGreaterThan(2);
    for (const photo of await shop.getByRole("img").all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), { timeout: 20000 }).toBeGreaterThan(100);
    }
    const products: CuratedProduct[] = body.products;
    const product = products.find((entry) => !CURATED_CATALOG.some((seed) => seed.url === entry.url));
    if (!product) throw new Error("The connected page needs a product beyond the curated selection");
    const preview = await request.post("/api/product-preview", {
      headers: { origin: new URL(baseURL).origin }, data: { url: product.url },
    });
    expect(preview.status()).toBe(200);
    expect((await preview.json()).product.id).toBe(product.id);
    if (product.store === "Girlfriend Collective") pasted = product;
  }
  const secondPage = await request.get("/api/catalog-products?source=everlane&page=2");
  expect(secondPage.status()).toBe(200);
  expect((await secondPage.json()).products.length).toBeGreaterThan(0);
  if (!pasted) throw new Error("A real product is required for the paste/save check");
  await page.setViewportSize({ width: 390, height: 844 });
  await shop.getByRole("button", { name: pasted.store, exact: true }).click();
  await shop.getByRole("button", { name: `Save ${pasted.name}`, exact: true }).click();
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  const form = page.getByRole("region", { name: "Add products", exact: true });
  await form.getByLabel("Product URL", { exact: true }).fill(pasted.url);
  await form.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(form.getByLabel("Product name", { exact: true })).toHaveValue(pasted.name);
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("button", { name: "My closet (7)", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.reload();
  const card = page.getByRole("region", { name: "Demo closet", exact: true })
    .getByRole("article", { name: pasted.name, exact: true });
  await expect(card).toBeVisible();
  const photo = card.getByRole("img");
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(100);
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  await shop.getByRole("button", { name: pasted.store, exact: true }).click();
  await shop.getByRole("button", { name: `Unsave ${pasted.name}`, exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "My closet (6)", exact: true })).toBeVisible();
});
