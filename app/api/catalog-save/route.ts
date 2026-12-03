import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthedClientAndUser } from "@/lib/api-auth";
import { catalogProductUrl } from "@/lib/catalog-products";
import { saveCatalogItemForUser, unsaveCatalogItemForUser } from "@/lib/save-catalog-item";
import { getSiteOrigin } from "@/lib/site-origin";

async function updateCatalogSave(request: Request, saved: boolean) {
  if (request.headers.get("origin") !== await getSiteOrigin()) {
    return NextResponse.json({ error: "Save or unsave catalog products from Closetful." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body.catalogId !== "string" || Object.keys(body).length !== 1 ||
      !catalogProductUrl(body.catalogId)) {
    return NextResponse.json({ error: "Choose an item from the catalog." }, { status: 400 });
  }
  const { supabase, user } = await getAuthedClientAndUser(request);
  if (!user) return NextResponse.json({ error: "Log in to change your saved products." }, { status: 401 });
  const result = saved
    ? await saveCatalogItemForUser(supabase, user.id, body.catalogId)
    : await unsaveCatalogItemForUser(supabase, user.id, body.catalogId);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  revalidatePath("/closet");
  return NextResponse.json({ saved });
}

export async function POST(request: Request) {
  return updateCatalogSave(request, true);
}

export async function DELETE(request: Request) {
  return updateCatalogSave(request, false);
}
