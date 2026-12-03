import type { Item } from "@/app/closet/item-card";
import type { RetailerName } from "./retailers";

export type CatalogStore = RetailerName;
export type CuratedProduct = Item & {
  name: string;
  image_url: string;
  store: CatalogStore;
  reviewedAt: string;
  image_source_url?: string;
};

// Checked snapshots, not a live feed. Only products with verified photos are listed.
export const CURATED_CATALOG: CuratedProduct[] = [
  {
    id: "sephora-rare-beauty-blush", store: "Sephora",
    name: "Rare Beauty Soft Pinch Liquid Blush",
    url: "https://www.sephora.com/product/rare-beauty-by-selena-gomez-soft-pinch-liquid-blush-P97989778",
    category: "makeup", price: null,
    image_url: "https://www.sephora.com/productimages/sku/s2362085-main-hero.jpg",
    image_source_url: "https://apify.com/getdataforme/sephora-scraper",
    tags: ["makeup", "blush"],
    notes: "Curated retailer link, not live inventory. Check shades and price at Sephora.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "sephora-summer-fridays-balm", store: "Sephora",
    name: "Summer Fridays Lip Butter Balm",
    url: "https://www.sephora.com/product/summer-fridays-lip-butter-balm-P455936",
    category: "makeup", price: null,
    image_url: "https://www.sephora.com/productimages/sku/s2495505-main-zoom.jpg",
    image_source_url: "https://docs.happyendpoint.com/sephora/product-details/",
    tags: ["makeup", "lip balm"],
    notes: "Curated retailer link, not live inventory. Check shades and price at Sephora.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "everlane-loose-curve-jean", store: "Everlane",
    name: "Loose Curve Jean - Tungsten Bright",
    url: "https://www.everlane.com/products/womens-mid-rise-baggy-jean-tungsten-bright",
    category: "clothing", price: 43,
    image_url: "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/41f2ecc1_da83.jpg?v=1765843207",
    tags: ["denim", "everyday"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Everlane.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "everlane-box-cut-tee", store: "Everlane",
    name: "The Box-Cut Tee in Essential Cotton - Rose Violet (No Pocket)",
    url: "https://www.everlane.com/products/womens-organic-cotton-box-cut-tee-rose-violet",
    category: "clothing", price: 20,
    image_url: "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/Reshoot_2026-07-05_F-T-CTN-ORGN-BOX-VIOL_01.jpg?v=1783986247",
    tags: ["everyday", "cotton"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Everlane.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "ulta-power-grip-primer", store: "Ulta Beauty",
    name: "e.l.f. Cosmetics Power Grip Primer",
    url: "https://www.ulta.com/p/power-grip-primer-pimprod2030073?sku=2591795",
    category: "makeup", price: 11,
    image_url: "https://media.ulta.com/i/ulta/2591795?w=500&h=500",
    tags: ["makeup", "everyday", "primer"],
    notes: "Curated retailer link, not live inventory. Check size and price at Ulta Beauty.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "ulta-clinique-almost-lipstick", store: "Ulta Beauty",
    name: "Clinique Almost Lipstick",
    url: "https://www.ulta.com/p/almost-lipstick-xlsImpprod10792007",
    category: "makeup", price: 25,
    image_url: "https://media.ulta.com/i/ulta/2640692?w=500&h=500",
    tags: ["makeup", "everyday", "lip color"],
    notes: "Curated retailer link, not live inventory. Check shades and price at Ulta Beauty.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "dagne-dover-rue-shoulder-bag", store: "Dagne Dover",
    name: "Rue Shoulder Bag in Onyx Satin",
    url: "https://www.dagnedover.com/products/rue-shoulder-bag-in-onyx-satin",
    category: "bags", price: 145,
    image_url: "https://cdn.shopify.com/s/files/1/0260/1439/files/Holiday26_Satin_Rue_NA_Onyx_Front_1_1.jpg?v=1794512139",
    tags: ["black", "everyday"],
    notes: "Curated retailer link, not live inventory. Check colors and price at Dagne Dover.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "dagne-dover-landon-carryall", store: "Dagne Dover",
    name: "Landon Carryall in Onyx Satin - Medium",
    url: "https://www.dagnedover.com/products/landon-carryall-in-onyx-satin-medium",
    category: "bags", price: 210,
    image_url: "https://cdn.shopify.com/s/files/1/0260/1439/files/Holiday26_Satin_Landon_M_Onyx_Front_1_1.jpg?v=1794513470",
    tags: ["black", "work", "travel"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Dagne Dover.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "alo-airlift-double-trouble-bra", store: "Alo Yoga",
    name: "Airlift Double Trouble Bra - Wild Berry",
    url: "https://www.aloyoga.com/products/w9620r-airlift-double-trouble-bra-wild-berry",
    category: "clothing", price: 40,
    image_url: "https://cdn.shopify.com/s/files/1/2185/2813/files/W9620R_05132_b1_s1_a1_1_m177.jpg?v=1702058625",
    tags: ["athletic", "yoga"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Alo Yoga.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "alo-suit-up-trouser", store: "Alo Yoga",
    name: "Suit Up Trouser (Regular) - Gravel",
    url: "https://www.aloyoga.com/products/w51432r-suit-up-trouser-regular-gravel",
    category: "clothing", price: 148,
    image_url: "https://cdn.shopify.com/s/files/1/2185/2813/files/W51432R_05438_b1_s1_a1_dSP26_m191.jpg?v=1772820824",
    tags: ["work", "everyday"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Alo Yoga.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "vuori-performance-jogger", store: "Vuori",
    name: "Performance Jogger - Blue Coast Heather",
    url: "https://vuoriclothing.com/products/womens-performance-jogger-blue-coast-heather",
    category: "clothing", price: 110,
    image_url: "https://cdn.shopify.com/s/files/1/0022/4008/6074/files/VW303BTH_FA26_W_BOTTOMS_FRONT_2.png?v=1781561503&width=800&height=1000&crop=center",
    tags: ["athletic", "blue", "everyday"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Vuori.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "vuori-daily-legging-long", store: "Vuori",
    name: "Daily Legging - Long - Black",
    url: "https://vuoriclothing.com/products/womens-daily-legging-long-black",
    category: "clothing", price: 98,
    image_url: "https://cdn.shopify.com/s/files/1/0022/4008/6074/files/VW323BLK_FA26_W_BOTTOMS_FRONT_1_f6bb0354-bd10-4477-953c-de223efc2d4c.png?v=1789757769",
    tags: ["athletic", "black", "everyday"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Vuori.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "athleta-salutation-stash", store: "Athleta",
    name: "Salutation Stash High Rise 7/8 Legging",
    url: "https://athleta.gap.com/browse/product.do?pid=5313219420022",
    category: "clothing", price: 109,
    image_url: "https://content.gapinc.com/b/0062/642/746/cn62642746.png?width=737",
    tags: ["athletic", "black", "yoga"],
    notes: "Curated retailer link, not live inventory. Check colors, sizes, and price at Athleta.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "athleta-brooklyn-ankle-pant", store: "Athleta",
    name: "Brooklyn Mid Rise Ankle Pant",
    url: "https://athleta.gap.com/browse/product.do?pid=1986714721610",
    category: "clothing", price: 69.3,
    image_url: "https://content.gapinc.com/b/0062/822/617/cn62822617.png?width=737",
    tags: ["black", "work", "travel"],
    notes: "Curated retailer link, not live inventory. Check colors, sizes, and price at Athleta.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "lululemon-align-pant", store: "lululemon",
    name: 'Align High-Rise Pant 25"',
    url: "https://shop.lululemon.com/p/align-pant-2/i4goprzy85",
    category: "clothing", price: null,
    image_url: "https://images.lululemon.com/is/image/lululemon/LW5CT3S_030210_1?size=1200,1200",
    image_source_url: "https://www.lululemon.com.hk/en-hk/p/lululemon-align%E2%84%A2-high-rise-pant-25%22/prod2020012.html",
    tags: ["athletic", "gray", "yoga"],
    notes: "Photo shows Graphite Grey. Check colors, sizes, and price at lululemon; this is not live inventory.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "lululemon-everywhere-belt-bag", store: "lululemon",
    name: "Everywhere Belt Bag 1L",
    url: "https://shop.lululemon.com/p/bags/Everywhere-Belt-Bag/_/prod8900747?sz=ONESIZE",
    category: "bags", price: null,
    image_url: "https://images.lululemon.com/is/image/lululemon/LU9AX2S_074673_1?size=1200,1200",
    image_source_url: "https://www.lululemon.com.hk/zh-hk/p/everywhere-%E8%85%B0%E5%8C%85-1l/prod8900747.html",
    tags: ["pink", "everyday", "travel"],
    notes: "Photo shows Pink Pearl/Rose Gold. Check colors and price at lululemon; this is not live inventory.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "aerie-crossover-flare", store: "Aerie",
    name: "OFFLINE by Aerie Real Me High Waisted Crossover Flare Legging",
    url: "https://www.ae.com/us/en/p/aerie/bottoms/leggings-yoga-pants/offline-by-aerie-real-me-high-waisted-crossover-flare-legging/0702_5230_890",
    category: "clothing", price: 27.47,
    image_url: "https://s7d2.scene7.com/is/image/aeo/0702_5230_890_l1?$pdp-md-opt$&fmt=jpeg",
    tags: ["athletic", "navy"],
    notes: "Curated retailer link, not live inventory. Check colors, sizes, and price at Aerie.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "aerie-crossover-legging", store: "Aerie",
    name: "OFFLINE by Aerie Real Me High Waisted Crossover Legging",
    url: "https://www.ae.com/us/en/p/aerie/bottoms/leggings/offline-by-aerie-real-me-high-waisted-crossover-legging/0491_5104_073",
    category: "clothing", price: 25,
    image_url: "https://s7d2.scene7.com/is/image/aeo/0491_5104_073_os?$pdp-md-opt$&fmt=jpeg",
    tags: ["athletic", "black"],
    notes: "Curated retailer link, not live inventory. Check colors, sizes, and price at Aerie.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "girlfriend-meredith-bow-tank", store: "Girlfriend Collective",
    name: "Black Meredith Bow Tank",
    url: "https://girlfriend.com/products/black-meredith-bow-tank",
    category: "clothing", price: 23.4,
    image_url: "https://cdn.shopify.com/s/files/1/0019/2217/0943/files/3099_MeredithTank_XS_Black_1_web.jpg?v=1718083641",
    tags: ["black", "athletic"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Girlfriend Collective.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "girlfriend-amelia-bodysuit", store: "Girlfriend Collective",
    name: "Black Amelia V-Neck Bodysuit",
    url: "https://girlfriend.com/products/black-amelia-v-neck-bodysuit",
    category: "clothing", price: 78,
    image_url: "https://cdn.shopify.com/s/files/1/0019/2217/0943/files/5024_AmiliaBodysuit_XS_Black_0344_2000web.jpg?v=1739403738",
    tags: ["black", "everyday"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Girlfriend Collective.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "allbirds-tree-breezer", store: "Allbirds",
    name: "Women's Tree Breezer - Warm Camel (Dark Anthracite Sole)",
    url: "https://www.allbirds.com/products/womens-tree-breezer-warm-camel-dark",
    category: "shoes", price: 105,
    image_url: "https://cdn.shopify.com/s/files/1/1104/4168/files/A12336_26Q1_Tree-Breezer-Warm-Caramel-Dark-Anthracite_PDP_LEFT.png?v=1765244451",
    tags: ["neutral", "everyday", "walking"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Allbirds.",
    reviewedAt: "2026-12-02",
  },
  {
    id: "allbirds-tree-glider", store: "Allbirds",
    name: "Women's Tree Glider - Warm White/Multi (Natural White Sole)",
    url: "https://www.allbirds.com/products/womens-tree-glider-warm-white-burnt-olive",
    category: "shoes", price: 140,
    image_url: "https://cdn.shopify.com/s/files/1/1104/4168/files/A12366_26Q1_Tree-Glider-Warm-White-Multi-Natural-White_PDP_LEFT.png?v=1765305013",
    tags: ["white", "athletic", "walking"],
    notes: "Curated retailer link, not live inventory. Check sizes and price at Allbirds.",
    reviewedAt: "2026-12-02",
  },
];

export const CURATED_IMAGE_URLS = CURATED_CATALOG.map((product) => product.image_url);

export function findCuratedProduct(id: string): CuratedProduct | undefined {
  return CURATED_CATALOG.find((product) => product.id === id);
}

export function filterCuratedCatalog(
  search: string,
  store: CatalogStore | "All",
  catalog: CuratedProduct[] = CURATED_CATALOG,
): CuratedProduct[] {
  const query = search.trim().toLowerCase();
  return catalog.filter((product) =>
    (store === "All" || product.store === store) &&
    (!query || [product.name, product.store, product.category]
      .some((value) => value?.toLowerCase().includes(query))),
  );
}
