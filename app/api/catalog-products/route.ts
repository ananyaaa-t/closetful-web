import { NextResponse } from "next/server";
import { catalogSource, CATALOG_MAX_PAGE } from "@/lib/catalog-sources";
import { fetchRetailerCatalog } from "@/lib/retailer-catalog";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const source = catalogSource(params.get("source") ?? "");
  const rawPage = params.get("page") ?? "1";
  const page = Number(rawPage);
  if (!source || !/^\d+$/.test(rawPage) || !Number.isInteger(page) || page < 1 || page > CATALOG_MAX_PAGE) {
    return NextResponse.json({ error: "Choose a supported store and catalog page." }, { status: 400 });
  }
  try {
    return NextResponse.json(await fetchRetailerCatalog(source.key, page));
  } catch (error) {
    console.warn(`Closetful catalog unavailable for ${source.name}:`, error);
    return NextResponse.json({
      error: `${source.name} isn't sharing more products right now. Retry to load its catalog.`,
    }, { status: 502 });
  }
}
