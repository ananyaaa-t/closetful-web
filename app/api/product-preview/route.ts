import { NextResponse } from "next/server";
import { CURATED_CATALOG } from "@/lib/curated-catalog";
import { productUrl } from "@/lib/catalog-products";
import { retailerProductFromUrl } from "@/lib/catalog-sources";
import { fetchRetailerProduct } from "@/lib/retailer-catalog";
import { getSiteOrigin } from "@/lib/site-origin";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== await getSiteOrigin()) {
    return NextResponse.json({ error: "Preview product links from Closetful." }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  const raw = typeof body === "object" && body !== null && "url" in body && typeof body.url === "string"
    ? body.url.trim() : "";
  const url = productUrl(raw);
  if (!url || url.length > 2000) return NextResponse.json({ error: "Paste a valid product URL." }, { status: 400 });
  const normalized = new URL(url);
  normalized.hash = "";
  const curated = CURATED_CATALOG.find((product) => product.url === normalized.href);
  if (curated) return NextResponse.json({ product: curated });
  const retailer = retailerProductFromUrl(url);
  if (!retailer) {
    return NextResponse.json({
      error: "Automatic details aren't available for this link. Add the product name below to save it.",
    }, { status: 422 });
  }
  try {
    return NextResponse.json({
      product: await fetchRetailerProduct(`retailer:${retailer.source.key}:${retailer.handle}`),
    });
  } catch (error) {
    console.warn("Closetful product preview unavailable:", error);
    return NextResponse.json({
      error: "This store couldn't share product details. Add them below to save the link.",
    }, { status: 422 });
  }
}
