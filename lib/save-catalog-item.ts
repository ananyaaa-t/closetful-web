import { findCuratedProduct } from "@/lib/curated-catalog";
import { saveItemForUser, type SaveItemResult } from "@/lib/save-item";
import { catalogProductUrl } from "@/lib/catalog-products";
import { fetchRetailerProduct } from "@/lib/retailer-catalog";

export async function saveCatalogItemForUser(
  supabase: Parameters<typeof saveItemForUser>[0],
  userId: string,
  catalogId: string,
): Promise<SaveItemResult> {
  if (!catalogProductUrl(catalogId)) return { ok: false, error: "This product isn't in the curated catalog." };
  let product = findCuratedProduct(catalogId);
  if (!product) {
    try {
      product = await fetchRetailerProduct(catalogId);
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "The store couldn't verify this product. Retry before saving." };
    }
  }
  // Catalog snapshots fill gaps; they must not replace a user's own variant/photo/price.
  return saveItemForUser(supabase, userId, product.url, {
    name: product.name, category: product.category,
    price: product.price, image_url: product.image_url,
  }, { preserveExistingDetails: true });
}

export async function unsaveCatalogItemForUser(
  supabase: Parameters<typeof saveItemForUser>[0],
  userId: string,
  catalogId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const url = catalogProductUrl(catalogId);
  if (!url) return { ok: false, error: "This product isn't in the curated catalog." };
  const { error } = await supabase.from("items").delete()
    .eq("user_id", userId)
    .eq("url", url);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
