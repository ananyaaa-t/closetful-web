import assert from "node:assert/strict";
import { test } from "node:test";
import {
  approvedRetailerImage, parseRetailerProductId, retailerProductFromUrl, CATALOG_PAGE_SIZE,
} from "./catalog-sources";
import { catalogProductUrl, mergeCatalogProducts } from "./catalog-products";
import { CURATED_CATALOG } from "./curated-catalog";
import { fetchRetailerCatalog, fetchRetailerProduct, normalizeRetailerProduct } from "./retailer-catalog";

const image = "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/product.jpg?v=123";
const rawProduct = {
  title: "Retailer jeans", handle: "retailer-jeans", product_type: "Denim",
  images: [{ src: image }],
  variants: [{ price: "59.00", available: false }, { price: "65.50", available: true }],
};

test("connected product URLs and IDs resolve only exact supported stores and bounded handles", () => {
  assert.equal(retailerProductFromUrl("https://everlane.com/products/retailer-jeans?variant=1")?.source.key, "everlane");
  assert.equal(catalogProductUrl("retailer:everlane:retailer-jeans"), "https://www.everlane.com/products/retailer-jeans");
  for (const url of [
    "https://everlane.com.another.example/products/retailer-jeans",
    "https://user:password@everlane.com/products/retailer-jeans",
    "https://everlane.com:444/products/retailer-jeans",
    "https://everlane.com/products/../collections/all", "http://everlane.com/products/retailer-jeans",
  ]) assert.equal(retailerProductFromUrl(url), null);
  for (const id of ["retailer:unknown:jeans", "retailer:everlane:../products.json", `retailer:everlane:${"a".repeat(201)}`]) {
    assert.equal(parseRetailerProductId(id), null);
    assert.equal(catalogProductUrl(id), null);
  }
});

test("photos must belong to the selected merchant, not another Shopify store or an executable asset", () => {
  assert.equal(approvedRetailerImage(image, "everlane"), true);
  assert.equal(approvedRetailerImage(image, "alo"), false);
  assert.equal(approvedRetailerImage(image.replace("3734", "9999")), false);
  assert.equal(approvedRetailerImage(image.replace(".jpg", ".svg")), false);
  assert.equal(approvedRetailerImage(image.replace("https:", "http:")), false);
  assert.equal(approvedRetailerImage(image.replace("cdn.shopify.com", "cdn.shopify.com.another.example")), false);
});

test("retailer metadata chooses a usable variant and merchant photo without copying internal tags", () => {
  const product = normalizeRetailerProduct({ ...rawProduct, tags: ["internal-only"] }, "everlane");
  assert.ok(product);
  assert.equal(product.price, 65.5);
  assert.equal(product.image_url, image);
  assert.equal(product.category, "clothing");
  assert.deepEqual(product.tags, []);
  assert.equal(normalizeRetailerProduct({ ...rawProduct, title: "Gift Card" }, "everlane"), null);
  assert.equal(normalizeRetailerProduct({ ...rawProduct, images: [{ src: "https://another.example/jeans.jpg" }] }, "everlane"), null);
  assert.equal(normalizeRetailerProduct({ ...rawProduct, variants: [{ price: "NaN" }] }, "everlane"), null);
  assert.equal(normalizeRetailerProduct({ ...rawProduct, variants: [{ price: "1", available: false }] }, "everlane"), null);
  assert.throws(() => normalizeRetailerProduct({ title: "Broken" }, "everlane"), /unrecognized product format/);
});

test("pagination follows raw page size even when products without usable photos are filtered", async () => {
  const original = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = async (input, options) => {
    calls.push(String(input));
    assert.equal(options?.redirect, "error");
    const products = Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) =>
      ({ ...rawProduct, handle: `retailer-jeans-${index}`, images: index === 0 ? [] : rawProduct.images }));
    return Response.json({ products });
  };
  try {
    const page = await fetchRetailerCatalog("everlane", 2);
    assert.equal(page.products.length, CATALOG_PAGE_SIZE - 1);
    assert.equal(page.hasMore, true);
    assert.equal(calls[0], `https://www.everlane.com/products.json?limit=${CATALOG_PAGE_SIZE}&page=2`);
    assert.equal((await fetchRetailerCatalog("everlane", 50)).hasMore, false);
    await assert.rejects(() => fetchRetailerCatalog("everlane", 0), /supported store and catalog page/);
    assert.equal(calls.length, 2);
  } finally { globalThis.fetch = original; }
});

test("single product metadata may omit availability but must match the requested product", async () => {
  const original = globalThis.fetch;
  let mismatch = false;
  globalThis.fetch = async (input) => {
    assert.equal(String(input), "https://www.everlane.com/products/retailer-jeans.json");
    return Response.json({ product: {
      ...rawProduct, handle: mismatch ? "another-product" : rawProduct.handle, variants: [{ price: "0.00" }],
    } });
  };
  try {
    assert.equal((await fetchRetailerProduct("retailer:everlane:retailer-jeans")).price, 0);
    mismatch = true;
    await assert.rejects(() => fetchRetailerProduct("retailer:everlane:retailer-jeans"), /no longer has usable/);
  } finally { globalThis.fetch = original; }
});

test("blocked and malformed catalog responses fail explicitly", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response("Access denied", { status: 403 });
    await assert.rejects(() => fetchRetailerCatalog("everlane", 1), /HTTP 403/);
    globalThis.fetch = async () => new Response("<html>Challenge</html>", { headers: { "content-type": "text/html" } });
    await assert.rejects(() => fetchRetailerCatalog("everlane", 1), /blocked page/);
    globalThis.fetch = async () => Response.json({ products: null });
    await assert.rejects(() => fetchRetailerCatalog("everlane", 1), /unrecognized catalog/);
  } finally { globalThis.fetch = original; }
});

test("merging discovered pages preserves curated IDs and removes duplicates within a page", () => {
  const curated = CURATED_CATALOG[0];
  const duplicate = { ...curated, id: "another-id", name: "Changed upstream" };
  const discovered = normalizeRetailerProduct(rawProduct, "everlane");
  assert.ok(discovered);
  assert.deepEqual(mergeCatalogProducts([curated], [duplicate, discovered, discovered]), [curated, discovered]);
});
