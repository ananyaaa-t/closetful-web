import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_CATALOG, DEMO_INITIAL_IDS, demoSavedIdsFromStorage, demoSavedProductsFromStorage } from "./demo-catalog";
import type { ProductSnapshot } from "./catalog-products";

test("legacy stock-photo saves migrate to real products without losing real saved links", () => {
  const ids = demoSavedIdsFromStorage(JSON.stringify([
    "coat", "sweater", "sephora-summer-fridays-balm", "sephora-summer-fridays-balm",
  ]));
  assert.deepEqual(ids, [...DEMO_INITIAL_IDS, "sephora-summer-fridays-balm"]);
});

test("a deliberately empty or real-product-only closet is not repopulated during migration", () => {
  assert.deepEqual(demoSavedIdsFromStorage("[]"), []);
  assert.deepEqual(demoSavedIdsFromStorage('["sephora-summer-fridays-balm"]'), ["sephora-summer-fridays-balm"]);
});

test("retired retailer listings are removed without replacing or losing other saved choices", () => {
  const retired = [
    "aritzia-super-puff", "aritzia-effortless-pant",
    "nordstrom-longchamp-tote", "nordstrom-birkenstock-boston",
    "free-people-hit-the-slopes", "free-people-way-home-shorts",
  ];
  assert.deepEqual(demoSavedIdsFromStorage(JSON.stringify([
    ...retired, "sephora-summer-fridays-balm", "everlane-loose-curve-jean",
  ])), ["sephora-summer-fridays-balm", "everlane-loose-curve-jean"]);
  assert.deepEqual(demoSavedIdsFromStorage(JSON.stringify(retired)), []);
  assert.equal(demoSavedIdsFromStorage(JSON.stringify([...retired, "unknown-product"])), null);
});

test("corrupted or unknown saved data is reported as unreadable, not silently replaced", () => {
  for (const raw of ["invalid json", "{}", '["invented-product"]', '["coat", 1]']) {
    assert.equal(demoSavedIdsFromStorage(raw), null);
  }
});

test("saved snapshots preserve connected and manually entered products alongside migrated saves", () => {
  const product: ProductSnapshot = {
    ...DEMO_CATALOG[0], id: "url:https://shop.example/products/my-find",
    url: "https://shop.example/products/my-find", store: "SHOP",
    name: "My find", price: 0, image_url: null,
  };
  assert.deepEqual(demoSavedProductsFromStorage(JSON.stringify([product, product, DEMO_CATALOG[0]])), [product, DEMO_CATALOG[0]]);
  assert.deepEqual(demoSavedProductsFromStorage('["ulta-power-grip-primer"]'), [DEMO_CATALOG[0]]);
  assert.deepEqual(demoSavedProductsFromStorage("[]"), []);
  assert.deepEqual(demoSavedProductsFromStorage(null), DEMO_CATALOG);
  for (const invalid of [
    { ...product, price: -1 }, { ...product, image_url: "javascript:alert(1)" },
    { ...product, id: "url:https://another.example" }, { ...product, tags: [1] },
  ]) assert.equal(demoSavedProductsFromStorage(JSON.stringify([invalid])), null);
});
