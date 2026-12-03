import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { CURATED_CATALOG, filterCuratedCatalog } from "./curated-catalog";
import { saveCatalogItemForUser, unsaveCatalogItemForUser } from "./save-catalog-item";
import { saveItemForUser } from "./save-item";
import { isRetailerProductUrl, retailerForUrl } from "./retailers";

class ClientWebSocket extends EventTarget {
  readonly CONNECTING = 0;
  readonly OPEN = 1;
  readonly CLOSING = 2;
  readonly CLOSED = 3;
  readonly readyState = 3;
  readonly url = "";
  readonly protocol = "";
  onopen = null;
  onmessage = null;
  onclose = null;
  onerror = null;
  constructor() {
    super();
    throw new Error("Save tests must not open a realtime connection");
  }
  close() { throw new Error("Unexpected realtime close"); }
  send() { throw new Error("Unexpected realtime send"); }
}

test("combined shopping filters retailer and product names together", () => {
  assert.deepEqual(filterCuratedCatalog("  balm ", "All").map((item) => item.id), ["sephora-summer-fridays-balm"]);
  assert.deepEqual(filterCuratedCatalog(" JEAN ", "Everlane").map((item) => item.id), ["everlane-loose-curve-jean"]);
  assert.deepEqual(filterCuratedCatalog("balm", "Aerie"), []);
  assert.deepEqual(filterCuratedCatalog("jogger", "Vuori").map((item) => item.id), ["vuori-performance-jogger"]);
  assert.deepEqual(filterCuratedCatalog("bag", "lululemon").map((item) => item.id), ["lululemon-everywhere-belt-bag"]);
});

test("retailer matching recognizes storefront subdomains but not lookalikes or category pages", () => {
  const athleta = new URL("https://athleta.gap.com/browse/product.do?pid=5313219420022");
  assert.equal(retailerForUrl(athleta)?.name, "Athleta");
  assert.equal(isRetailerProductUrl(athleta), true);
  assert.equal(isRetailerProductUrl(new URL("https://athleta.gap.com/browse/product.do")), false);
  assert.equal(retailerForUrl(new URL("https://shop.lululemon.com/p/align/item"))?.name, "lululemon");
  assert.equal(retailerForUrl(new URL("https://sephora.com.another.example/product/item")), undefined);
  assert.equal(isRetailerProductUrl(new URL("https://www.sephora.com/")), false);
  assert.equal(isRetailerProductUrl(new URL("https://www.ulta.com/brand/elf-cosmetics")), false);
});

test("catalog save uses server-selected metadata and the existing account save pipeline", async () => {
  let payload: unknown;
  const methods: string[] = [];
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async (_url, options) => {
      const method = options?.method ?? "GET";
      methods.push(method);
      if (method === "POST") {
        payload = JSON.parse(String(options?.body));
        return new Response(JSON.stringify({ id: "new-item", ...JSON.parse(String(options?.body)) }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("[]", { headers: { "Content-Type": "application/json" } });
    } },
  });
  const product = CURATED_CATALOG[0];
  const saved = await saveCatalogItemForUser(supabase, "test-user-new-catalog-save", product.id);
  assert.equal(saved.ok, true);
  assert.deepEqual(methods, ["GET", "POST"]);
  assert.deepEqual(payload, {
    user_id: "test-user-new-catalog-save", url: product.url, name: product.name,
    price: product.price, image_url: product.image_url, category: product.category, tags: [], notes: null,
  });
});

test("resaving a curated link preserves existing price, photo, tags, and private note", async () => {
  let patch: unknown;
  const existing = {
    id: "existing", name: "My blush", price: 27,
    image_url: "https://example.com/my-verified-photo.jpg",
    category: "makeup", tags: ["pink"], notes: "My own note",
  };
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async (_url, options) => {
      if (options?.method === "PATCH") {
        patch = JSON.parse(String(options.body));
        return new Response(JSON.stringify({ ...existing, ...JSON.parse(String(options.body)) }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify([existing]), { headers: { "Content-Type": "application/json" } });
    } },
  });
  const product = CURATED_CATALOG.find((item) => item.id === "ulta-power-grip-primer");
  assert.ok(product);
  assert.equal((await saveCatalogItemForUser(supabase, "test-user-existing-catalog-save", product.id)).ok, true);
  assert.deepEqual(patch, {
    name: product.name, price: 27, image_url: existing.image_url,
    category: "makeup", tags: ["pink"], notes: "My own note",
  });
});

test("unknown catalog IDs cannot trigger any product scrape or database write", async () => {
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async () => { throw new Error("Unexpected database request"); } },
  });
  assert.deepEqual(await saveCatalogItemForUser(supabase, "test-user", "not-a-catalog-id"), {
    ok: false, error: "This product isn't in the curated catalog.",
  });
  assert.deepEqual(await unsaveCatalogItemForUser(supabase, "test-user", "not-a-catalog-id"), {
    ok: false, error: "This product isn't in the curated catalog.",
  });
});

test("catalog unsaves are idempotent and delete only the current owner's matching product", async () => {
  const requests: URL[] = [];
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async (url, options) => {
      assert.equal(options?.method, "DELETE");
      requests.push(new URL(String(url)));
      return new Response(null, { status: 204 });
    } },
  });
  const product = CURATED_CATALOG[0];
  for (let attempt = 0; attempt < 2; attempt++) {
    assert.deepEqual(await unsaveCatalogItemForUser(supabase, "test-owner", product.id), { ok: true });
  }
  assert.equal(requests.length, 2);
  for (const url of requests) {
    assert.equal(url.pathname, "/rest/v1/items");
    assert.equal(url.searchParams.get("user_id"), "eq.test-owner");
    assert.equal(url.searchParams.get("url"), `eq.${new URL(product.url).href}`);
  }
});

test("unsaving reports a database failure instead of claiming the product was removed", async () => {
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async () => new Response(JSON.stringify({
      message: "Database unavailable", code: "XX000", details: null, hint: null,
    }), { status: 500, headers: { "Content-Type": "application/json" } }) },
  });
  assert.deepEqual(await unsaveCatalogItemForUser(supabase, "test-owner", CURATED_CATALOG[0].id), {
    ok: false, error: "Database unavailable",
  });
});

test("blocked imports and retailer homepages fail before any database write", async () => {
  const original = globalThis.fetch;
  let scrapes = 0;
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async () => { throw new Error("Unexpected database request"); } },
  });
  globalThis.fetch = async () => {
    scrapes++;
    return new Response("Access Denied", { status: 403 });
  };
  try {
    const blocked = await saveItemForUser(supabase, "test-blocked-import", CURATED_CATALOG[0].url);
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.match(blocked.error, /Sephora blocked automatic product imports\. Nothing was saved/);
    const homepage = await saveItemForUser(supabase, "test-homepage-import", "https://www.sephora.com/");
    assert.equal(homepage.ok, false);
    if (!homepage.ok) assert.match(homepage.error, /product page URL, not a homepage or search page/);
    assert.equal(scrapes, 1);
  } finally {
    globalThis.fetch = original;
  }
});

test("manual imports skip a blocked retailer request and preserve an explicitly entered zero price", async () => {
  const original = globalThis.fetch;
  let payload: Record<string, unknown> | undefined;
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async (_url, options) => {
      if (options?.method === "POST") {
        payload = JSON.parse(String(options.body));
        return new Response(JSON.stringify({ id: "manual-save", ...payload }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("[]", { headers: { "Content-Type": "application/json" } });
    } },
  });
  globalThis.fetch = async () => { throw new Error("Manual entry must not fetch the retailer or AI provider"); };
  try {
    const url = "https://www.freepeople.com/fpmovement/shop/hit-the-slopes-fleece-jacket/";
    const result = await saveItemForUser(supabase, "test-manual-import", url, {
      name: "Hit The Slopes Fleece Jacket", price: 0, category: "clothing",
    });
    assert.equal(result.ok, true);
    assert.equal(payload?.url, url);
    assert.equal(payload?.name, "Hit The Slopes Fleece Jacket");
    assert.equal(payload?.price, 0);
    assert.equal(payload?.image_url, null);
  } finally {
    globalThis.fetch = original;
  }
});

test("connected saves resolve retailer metadata on the server and unsave without contacting the retailer", async () => {
  const original = globalThis.fetch;
  let saved: Record<string, unknown> | undefined;
  let deletes = 0;
  const supabase = createClient("https://example.supabase.co", "test-anon-key", {
    realtime: { transport: ClientWebSocket },
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: async (input, options) => {
      if (options?.method === "DELETE") {
        const url = new URL(String(input));
        assert.equal(url.searchParams.get("user_id"), "eq.test-connected-owner");
        assert.equal(url.searchParams.get("url"), "eq.https://www.everlane.com/products/my-jeans");
        deletes++;
        return new Response(null, { status: 204 });
      }
      if (options?.method === "POST") {
        saved = JSON.parse(String(options.body));
        return Response.json({ id: "saved-connected", ...saved });
      }
      return Response.json([]);
    } },
  });
  globalThis.fetch = async (input) => {
    assert.equal(String(input), "https://www.everlane.com/products/my-jeans.json");
    return Response.json({ product: {
      title: "My jeans", handle: "my-jeans", product_type: "Denim",
      images: [{ src: "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/jeans.jpg" }],
      variants: [{ price: "43.00" }],
    } });
  };
  try {
    assert.equal((await saveCatalogItemForUser(supabase, "test-connected-owner", "retailer:everlane:my-jeans")).ok, true);
    assert.equal(saved?.price, 43);
    assert.equal(saved?.url, "https://www.everlane.com/products/my-jeans");
    globalThis.fetch = async () => { throw new Error("Retailer offline"); };
    assert.deepEqual(await saveCatalogItemForUser(supabase, "test-connected-owner", "retailer:everlane:my-jeans"), {
      ok: false, error: "Retailer offline",
    });
    assert.deepEqual(await unsaveCatalogItemForUser(supabase, "test-connected-owner", "retailer:everlane:my-jeans"), { ok: true });
    assert.equal(deletes, 1);
  } finally { globalThis.fetch = original; }
});
