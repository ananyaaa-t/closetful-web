import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SaveItemForm } from "../app/save/save-item-form";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/catalog-products?**", (route) => route.fulfill({
    json: { products: [], hasMore: false },
  }));
});

test("blocked product previews expose editable details and fit on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  const styles = await page.locator('link[rel="stylesheet"]').evaluateAll((links) =>
    links.map((link) => link.outerHTML).join(""));
  const preview = renderToStaticMarkup(createElement(SaveItemForm, {
    url: "https://www.sephora.com/product/example-P123",
    name: null, price: null, imageUrl: null, suggestedCategory: null, metadataUnavailable: true,
  }));
  await page.setContent(`<html><head>${styles}</head><body><main class="flex min-h-screen flex-col items-center px-6 py-10">${preview}</main></body></html>`);
  await expect(page.locator("form").getByRole("alert")).toContainText("couldn't retrieve this page's product details");
  await page.getByLabel("Product name", { exact: true }).fill("My retailer find");
  await page.getByLabel("Price (optional)", { exact: true }).fill("0");
  await page.getByLabel("Photo URL (optional)", { exact: true }).fill("https://images.example/product.jpg");
  await expect(page.getByLabel("Product name", { exact: true })).toHaveValue("My retailer find");
  await expect(page.getByLabel("Price (optional)", { exact: true })).toHaveValue("0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("shop across retailers and save a real product into the demo closet without leaving", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  await expect(shop.getByRole("article")).toHaveCount(22);
  await shop.getByRole("button", { name: "Sephora", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(2);
  for (const photo of await shop.getByRole("img").all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), { timeout: 15000 }).toBeGreaterThan(100);
  }
  await shop.getByRole("searchbox", { name: "Search products", exact: true }).fill("balm");
  await expect(shop.getByRole("article")).toHaveCount(1);
  const balm = shop.getByRole("article", { name: "Summer Fridays Lip Butter Balm" });
  await expect(balm.getByRole("link", { name: "View at Sephora" })).toHaveAttribute(
    "href", "https://www.sephora.com/product/summer-fridays-lip-butter-balm-P455936",
  );
  await balm.getByRole("button", { name: "Save Summer Fridays Lip Butter Balm" }).click();
  await expect(balm.getByRole("button", { name: "Unsave Summer Fridays Lip Butter Balm" })).toBeEnabled();
  await expect(page).toHaveURL(/\/demo$/);
  await page.getByRole("button", { name: "My closet (7)" }).click();
  const saved = page.getByRole("region", { name: "Demo closet" });
  await expect(saved.getByRole("article", { name: "Summer Fridays Lip Butter Balm" })).toBeVisible();
  const savedPhoto = saved.getByRole("article", { name: "Summer Fridays Lip Butter Balm" }).getByRole("img");
  const savedPhotoUrl = new URL((await savedPhoto.getAttribute("src"))!, page.url());
  expect(savedPhotoUrl.searchParams.get("url")).toBe("https://www.sephora.com/productimages/sku/s2495505-main-zoom.jpg");
  await expect(saved.getByRole("article", { name: "Summer Fridays Lip Butter Balm" }).getByText("Price at retailer")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "My closet (7)" })).toBeVisible();
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  await expect(shop.getByRole("button", { name: "Unsave Summer Fridays Lip Butter Balm" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "My closet (7)" }).click();
  await page.getByRole("button", { name: "Remove Summer Fridays Lip Butter Balm from demo closet" }).click();
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  await expect(shop.getByRole("button", { name: "Save Summer Fridays Lip Butter Balm" })).toBeEnabled();
});

test("saved products toggle between save and unsave and persist both changes", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  await shop.getByRole("button", { name: "Athleta", exact: true }).click();
  const product = shop.getByRole("article", { name: "Salutation Stash High Rise 7/8 Legging" });
  const save = product.getByRole("button", { name: "Save Salutation Stash High Rise 7/8 Legging", exact: true });
  const unsave = product.getByRole("button", { name: "Unsave Salutation Stash High Rise 7/8 Legging", exact: true });
  await expect(unsave).toHaveAttribute("aria-pressed", "true");
  await expect(unsave).toHaveText("Save");
  await unsave.click();
  await expect(save).toHaveAttribute("aria-pressed", "false");
  await expect(save).toHaveText("Save");
  await expect(save).toBeFocused();
  await page.getByRole("button", { name: "My closet (5)", exact: true }).click();
  await expect(page.getByRole("region", { name: "Demo closet" })
    .getByRole("article", { name: "Salutation Stash High Rise 7/8 Legging" })).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  await shop.getByRole("button", { name: "Athleta", exact: true }).click();
  await expect(save).toBeEnabled();
  await save.click();
  await expect(unsave).toHaveAttribute("aria-pressed", "true");
  await expect(unsave).toBeFocused();
  await expect(page.getByRole("button", { name: "My closet (6)", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("region", { name: "Demo closet" })
    .getByRole("article", { name: "Salutation Stash High Rise 7/8 Legging" })).toBeVisible();
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  await shop.getByRole("button", { name: "Athleta", exact: true }).click();
  await expect(unsave).toBeEnabled();
});

test("Athleta photos load without direct third-party browser requests", async ({ page, request }) => {
  await page.route("https://content.gapinc.com/**", (route) => route.abort());
  await page.goto("/demo");
  const closet = page.getByRole("region", { name: "Demo closet" });
  for (const name of ["Salutation Stash High Rise 7/8 Legging", "Brooklyn Mid Rise Ankle Pant"]) {
    const photo = closet.getByRole("article", { name, exact: true }).getByRole("img");
    await photo.scrollIntoViewIfNeeded();
    const src = new URL((await photo.getAttribute("src"))!, page.url());
    expect(src.origin).toBe(new URL(page.url()).origin);
    expect(src.pathname).toBe("/_next/image");
    expect(new URL(src.searchParams.get("url")!).hostname).toBe("content.gapinc.com");
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), { timeout: 15000 }).toBeGreaterThan(100);
  }
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  await shop.getByRole("button", { name: "Athleta", exact: true }).click();
  await expect(shop.getByRole("img")).toHaveCount(2);
  for (const photo of await shop.getByRole("img").all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), { timeout: 15000 }).toBeGreaterThan(100);
  }
  expect((await request.get("/_next/image", { params: {
    url: "https://content.gapinc.com/b/0062/642/746/cn62642746.png?width=737&unapproved=1",
    w: "640", q: "75",
  } })).status()).toBe(400);
});

test("every catalog photo decodes and blocked brands are not offered", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  await expect(shop.getByRole("article")).toHaveCount(22);
  await expect(shop.getByRole("img")).toHaveCount(22);
  for (const brand of ["Aritzia", "Nordstrom", "Free People"]) {
    await expect(shop.getByRole("button", { name: brand, exact: true })).toHaveCount(0);
    await expect(shop.getByRole("link", { name: `Browse ${brand}`, exact: true })).toHaveCount(0);
  }
  for (const photo of await shop.getByRole("img").all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), { timeout: 15000 }).toBeGreaterThan(100);
    await expect(photo).toHaveJSProperty("complete", true);
  }
  await expect(shop.getByText("Photo unavailable", { exact: true })).toHaveCount(0);
  await expect(shop.getByText("Photo couldn't load", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Interactive demo:", { exact: false })).toHaveCount(0);
  await expect(shop.getByRole("heading", { name: "Import a product link" })).toHaveCount(0);
});

test("retailer filters and product links work without the storefront grid", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  await expect(shop.getByRole("heading", { name: "Browse retailer websites" })).toHaveCount(0);
  await expect(shop.getByRole("link", { name: /^Browse / })).toHaveCount(0);
  for (const [name, host] of [
    ["Sephora", "www.sephora.com"], ["Everlane", "www.everlane.com"],
    ["Ulta Beauty", "www.ulta.com"], ["Dagne Dover", "www.dagnedover.com"],
    ["Alo Yoga", "www.aloyoga.com"], ["Vuori", "vuoriclothing.com"],
    ["Athleta", "athleta.gap.com"], ["lululemon", "shop.lululemon.com"],
    ["Aerie", "www.ae.com"], ["Girlfriend Collective", "girlfriend.com"],
    ["Allbirds", "www.allbirds.com"],
  ]) {
    await shop.getByRole("button", { name, exact: true }).click();
    await expect(shop.getByRole("article")).toHaveCount(2);
    const links = shop.getByRole("link", { name: `View at ${name}`, exact: true });
    await expect(links).toHaveCount(2);
    for (const link of await links.all()) {
      expect(new URL((await link.getAttribute("href"))!).host).toBe(host);
      await expect(link).toHaveAttribute("target", "_blank");
    }
  }
  await shop.getByRole("button", { name: "lululemon", exact: true }).click();
  await shop.getByRole("article", { name: "Everywhere Belt Bag 1L" })
    .getByRole("button", { name: "Save Everywhere Belt Bag 1L", exact: true }).click();
  await page.reload();
  await page.getByRole("button", { name: "My closet (7)" }).click();
  await expect(page.getByRole("region", { name: "Demo closet" })
    .getByRole("article", { name: "Everywhere Belt Bag 1L" })).toBeVisible();
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  await expect(shop.getByRole("heading", { name: "Import a product link" })).toHaveCount(0);
  await expect(shop.getByText("URL imports require an account.", { exact: false })).toHaveCount(0);
  await expect(shop.getByRole("link", { name: "Create an account to import links" })).toHaveCount(0);
});

test("mobile combined shopping filters stay visible and do not imply live inventory", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  await shop.getByRole("button", { name: "Everlane", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(2);
  await shop.getByRole("button", { name: "Aerie", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(2);
  await expect(shop.getByRole("img")).toHaveCount(2);
  for (const photo of await shop.getByRole("img").all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), { timeout: 15000 }).toBeGreaterThan(100);
  }
  await shop.getByRole("button", { name: "Ulta Beauty", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(2);
  await shop.getByRole("button", { name: "lululemon", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(2);
  await shop.getByRole("button", { name: "Girlfriend Collective", exact: true }).click();
  await expect(shop.getByRole("article")).toHaveCount(2);
  await shop.getByRole("searchbox", { name: "Search products", exact: true }).fill("not in the catalog");
  await expect(shop.getByText("No products match. Try another search or shop.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("catalog API requires account authentication and rejects cross-site writes or invented product data", async ({ request, baseURL }) => {
  if (!baseURL) throw new Error("App URL is required");
  const headers = { origin: new URL(baseURL).origin };
  for (const method of ["post", "delete"] as const) {
    expect((await request[method]("/api/catalog-save", { headers, data: { catalogId: "sephora-summer-fridays-balm" } })).status()).toBe(401);
    expect((await request[method]("/api/catalog-save", {
      headers: { origin: "https://another.example" }, data: { catalogId: "sephora-summer-fridays-balm" },
    })).status()).toBe(403);
    expect((await request[method]("/api/catalog-save", { headers, data: { catalogId: "invented" } })).status()).toBe(400);
    expect((await request[method]("/api/catalog-save", {
      headers, data: { catalogId: "sephora-summer-fridays-balm", url: "https://another.example", price: 1 },
    })).status()).toBe(400);
  }
});

test("failed browser persistence is visible and is not reported as a successful save", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
  });
  await page.goto("/demo");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  const balm = shop.getByRole("article", { name: "Summer Fridays Lip Butter Balm" });
  await balm.getByRole("button", { name: "Save Summer Fridays Lip Butter Balm" }).click();
  await expect(balm.getByText("Your browser couldn't save this product. Allow local storage and retry.")).toBeVisible();
  await expect(balm.getByRole("button", { name: "Save Summer Fridays Lip Butter Balm" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "My closet (6)" })).toBeVisible();
  await shop.getByRole("button", { name: "Athleta", exact: true }).click();
  const legging = shop.getByRole("article", { name: "Salutation Stash High Rise 7/8 Legging" });
  await legging.getByRole("button", { name: "Unsave Salutation Stash High Rise 7/8 Legging", exact: true }).click();
  await expect(legging.getByText("Your browser couldn't unsave this product. Allow local storage and retry.")).toBeVisible();
  await expect(legging.getByRole("button", { name: "Unsave Salutation Stash High Rise 7/8 Legging", exact: true }))
    .toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "My closet (6)" })).toBeVisible();
});
