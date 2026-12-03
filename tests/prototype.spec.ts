import { expect, test } from "@playwright/test";
import { buildBookmarklet } from "../lib/bookmarklet";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/catalog-products?**", (route) => route.fulfill({
    json: { products: [], hasMore: false },
  }));
});

test("real product demo saves persist across reload and remain separate from account saves", async ({ page }) => {
  await page.goto("/demo");
  await expect(page.getByText("Interactive demo:", { exact: false })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "My closet (6)" })).toBeVisible();
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  const form = page.getByRole("region", { name: "Add products", exact: true });
  await form.getByLabel("Product URL", { exact: true }).fill("https://www.sephora.com/product/summer-fridays-lip-butter-balm-P455936");
  await form.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(form.getByLabel("Product name", { exact: true })).toHaveValue("Summer Fridays Lip Butter Balm");
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("button", { name: "My closet (7)" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "My closet (7)" })).toBeVisible();
  await page.getByRole("button", { name: "Remove Summer Fridays Lip Butter Balm from demo closet" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "My closet (6)" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create my real closet" })).toHaveCount(0);
});

test("recommendations react to budget and priorities, preserve comparison, and enforce a three-piece limit", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Help me choose", exact: true }).click();
  await page.getByLabel("Maximum price per item ($)").fill("100");
  await page.getByRole("button", { name: "black", exact: true }).click();
  const desk = page.getByRole("region", { name: "Help me choose", exact: true });
  await expect(desk.getByRole("article")).toHaveCount(4);
  await expect(desk.getByRole("article").first()).toHaveAccessibleName("Daily Legging - Long - Black");
  await expect(desk.getByText("Top tag match")).toBeVisible();
  await expect(desk.getByRole("article", { name: "Performance Jogger - Blue Coast Heather" })).toHaveCount(0);
  for (const name of ["Daily Legging - Long - Black", "Brooklyn Mid Rise Ankle Pant", "e.l.f. Cosmetics Power Grip Primer"]) {
    await page.getByRole("button", { name: `Shortlist ${name}`, exact: true }).click();
  }
  const comparison = page.getByRole("region", { name: "Compare shortlist" });
  await expect(comparison.getByRole("columnheader")).toHaveCount(4);
  await expect(comparison.getByRole("link", { name: "Visit product", exact: true })).toHaveCount(3);
  await page.getByLabel("Maximum price per item ($)").fill("");
  await expect(page.getByRole("button", { name: "Shortlist Performance Jogger - Blue Coast Heather", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "My closet (6)" }).click();
  await page.getByRole("button", { name: "Help me choose", exact: true }).click();
  await expect(comparison).toBeVisible();
  await page.getByRole("button", { name: "Clear shortlist" }).click();
  await expect(comparison).toHaveCount(0);
});

test("mobile has working product photos, visible search/add, and no page-level overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo");
  await expect(page.getByRole("searchbox", { name: "Search demo closet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add product", exact: true })).toBeVisible();
  const closet = page.getByRole("region", { name: "Demo closet" });
  const photos = closet.getByRole("img");
  await expect(photos).toHaveCount(6);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveJSProperty("complete", true);
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), { timeout: 15000 }).toBeGreaterThan(0);
  }
  const primer = closet.getByRole("article", { name: "e.l.f. Cosmetics Power Grip Primer" });
  await expect(primer.getByRole("link", { name: "View at Ulta Beauty", exact: true })).toHaveAttribute(
    "href", "https://www.ulta.com/p/power-grip-primer-pimprod2030073?sku=2591795");
  await expect(primer.getByRole("link", { name: "View at Ulta Beauty", exact: true })).toHaveAttribute("target", "_blank");
  await expect(primer.getByText("$11.00 USD - checked price", { exact: true })).toBeVisible();
  await expect(closet.getByRole("link", { name: /^View at / })).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("searchbox", { name: "Search demo closet" }).fill("jogger");
  await expect(closet.getByRole("article")).toHaveCount(1);
  await page.getByRole("searchbox", { name: "Search demo closet" }).fill("no such item");
  await expect(page.getByText("No matches. Try another search.")).toBeVisible();
});

test("decision filters support keyboard disclosure without losing their values", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: "Help me choose", exact: true }).click();
  await page.getByLabel("Compare within").selectOption("clothing");
  await page.getByLabel("Maximum price per item ($)").fill("100");
  await page.getByLabel("Put first").selectOption("price");
  await page.getByRole("button", { name: "black", exact: true }).click();

  const filters = page.getByRole("button", { name: "Fine-tune category, budget and priorities" });
  await filters.press("Enter");
  await expect(page.getByLabel("Maximum price per item ($)")).toBeHidden();
  await expect(filters).toBeFocused();
  await filters.press("Enter");
  await expect(page.getByLabel("Maximum price per item ($)")).toBeVisible();
  await expect(page.getByLabel("Maximum price per item ($)")).toHaveValue("100");
  await expect(page.getByLabel("Compare within")).toHaveValue("clothing");
  await expect(page.getByLabel("Put first")).toHaveValue("price");
  await expect(page.getByRole("button", { name: "black", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("a failed photo is explicit and can be retried without a generic replacement", async ({ page }) => {
  let fail = true;
  await page.route((url) => url.pathname === "/_next/image" &&
    url.searchParams.get("url") === "https://media.ulta.com/i/ulta/2591795?w=500&h=500", async (route) => {
    if (fail) await route.abort();
    else await route.continue();
  });

  await page.goto("/demo");
  const coat = page.getByRole("region", { name: "Demo closet" })
    .getByRole("article", { name: "e.l.f. Cosmetics Power Grip Primer" });
  await expect(coat.getByText("Photo couldn't load")).toBeVisible();
  fail = false;
  await coat.getByRole("button", { name: "Retry photo" }).click();
  await expect(coat.getByRole("img")).toBeVisible();
  await expect.poll(() => coat.getByRole("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test("legacy sample closets become real products while preserving real saved links", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("closetful-demo-saved-v1", JSON.stringify([
      "coat", "jacket", "sweater", "bag", "handbag", "shoes", "sephora-summer-fridays-balm",
    ]));
  });
  await page.goto("/demo");
  await expect(page.getByRole("button", { name: "My closet (7)" })).toBeVisible();
  const closet = page.getByRole("region", { name: "Demo closet" });
  await expect(closet.getByRole("article", { name: "Summer Fridays Lip Butter Balm" })).toBeVisible();
  await expect(closet.getByRole("article", { name: "e.l.f. Cosmetics Power Grip Primer" })).toBeVisible();
  await expect(closet.getByRole("article", { name: "Camel belted coat" })).toHaveCount(0);
  await expect(closet.locator('a[href*="example.com"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Remove Summer Fridays Lip Butter Balm from demo closet" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "My closet (6)" })).toBeVisible();
  await expect(closet.getByRole("article", { name: "Summer Fridays Lip Butter Balm" })).toHaveCount(0);
});

test("retired retailer demo saves do not break remaining saves or add unwanted replacements", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("closetful-demo-saved-v2", JSON.stringify([
      "aritzia-super-puff", "nordstrom-longchamp-tote", "free-people-hit-the-slopes", "ulta-power-grip-primer",
    ]));
  });
  await page.goto("/demo");
  await expect(page.getByRole("button", { name: "My closet (1)", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Demo closet" }).getByRole("article"))
    .toHaveAccessibleName("e.l.f. Cosmetics Power Grip Primer");
  await page.getByRole("button", { name: "Shop & save", exact: true }).click();
  const shop = page.getByRole("region", { name: "Shop and save" });
  await shop.getByRole("button", { name: "Everlane", exact: true }).click();
  await shop.getByRole("button", { name: "Save Loose Curve Jean - Tungsten Bright", exact: true }).click();
  await expect(page.getByRole("button", { name: "My closet (2)", exact: true })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("closetful-demo-saved-v3")!).map((item: { id: string }) => item.id)))
    .toEqual(["ulta-power-grip-primer", "everlane-loose-curve-jean"]);
});

test("the bookmarklet captures Amazon's main photo and original URL, not the page preview", async ({ page }) => {
  const productUrl = "https://www.amazon.com/dp/B0BZ4FHFV4?th=1";
  await page.route("https://www.amazon.com/**", (route) => route.fulfill({
    contentType: "text/html",
    body: `<meta property="og:image" content="https://images.example/toolboxes.jpg">
      <span id="productTitle">Coffee syrup dispenser bottles</span>
      <img id="landingImage" src="https://images.example/thumbnail.jpg"
        data-old-hires="https://images.example/bottles.jpg">
      <div id="corePrice_feature_div"><span class="a-offscreen">$24.00</span></div>`,
  }));
  await page.goto(productUrl);
  const popup = page.waitForEvent("popup");
  await page.evaluate(buildBookmarklet("http://127.0.0.1:3000"));
  const opened = await popup;
  await opened.waitForURL("**/save?**");
  const captured = new URL(opened.url()).searchParams;
  expect(captured.get("url")).toBe(productUrl);
  expect(captured.get("image_url")).toBe("https://images.example/bottles.jpg");
  expect(captured.get("name")).toBe("Coffee syrup dispenser bottles");
  expect(captured.get("price")).toBe("$24.00");
});
