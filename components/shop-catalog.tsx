"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, LoaderCircle, Plus, ShoppingBag } from "lucide-react";
import { CURATED_CATALOG, filterCuratedCatalog, type CatalogStore, type CuratedProduct } from "@/lib/curated-catalog";
import { CATALOG_SOURCES } from "@/lib/catalog-sources";
import { mergeCatalogProducts } from "@/lib/catalog-products";
import { useRetailerCatalog } from "@/components/use-retailer-catalog";
import { RETAILERS } from "@/lib/retailers";
import { PasteUrlForm } from "@/app/closet/paste-url-form";
import { ProductImage } from "@/components/product-image";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function CatalogCard({
  product, saved, disabled, onToggle,
}: {
  product: CuratedProduct;
  saved: boolean;
  disabled: boolean;
  onToggle: (saved: boolean) => Promise<void> | void;
}) {
  const [saving, setSaving] = useState(false);
  const [confirmedSave, setConfirmedSave] = useState<{ previous: boolean; current: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (confirmedSave && confirmedSave.previous !== saved) setConfirmedSave(null);
  const isSaved = confirmedSave?.previous === saved ? confirmedSave.current : saved;

  async function toggleSaved() {
    const nextSaved = !isSaved;
    setSaving(true);
    setError(null);
    try {
      await onToggle(nextSaved);
      setConfirmedSave({ previous: saved, current: nextSaved });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : `This product couldn't be ${nextSaved ? "saved" : "unsaved"}. Please retry.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card role="article" aria-label={product.name} className="gap-0 p-0">
      <div className="relative aspect-[4/3] bg-[#450A15]">
        <ProductImage src={product.image_url} alt={product.name} />
        <Badge variant="secondary" className="absolute left-3 top-3">{product.store}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="text-xs capitalize text-muted-foreground">{product.category}</p>
        <h3 className="text-base font-medium leading-6">{product.name}</h3>
        <p className="text-sm">{product.price === null ? "Price and availability at retailer" : `$${product.price.toFixed(2)} USD - checked price`}</p>
        <p className="text-xs leading-5 text-muted-foreground">
          Checked {product.reviewedAt}. Confirm price, options, and availability at the retailer.
        </p>
        {product.image_url ? <a href={product.image_source_url ?? product.url} target="_blank" rel="noopener noreferrer"
          className="text-xs text-muted-foreground underline">Product photo source</a> :
          <p className="text-xs leading-5 text-muted-foreground">No verified photo available. We won&apos;t substitute an unrelated image.</p>}
        <div className="mt-auto space-y-2 pt-2">
          <Button type="button" className="w-full" variant={isSaved ? "outline" : "default"} disabled={disabled || saving}
            onClick={toggleSaved} aria-label={`${isSaved ? "Unsave" : "Save"} ${product.name}`} aria-pressed={isSaved} aria-busy={saving}>
            {saving ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> :
              isSaved ? <Check aria-hidden="true" className="size-4" /> : <Plus aria-hidden="true" className="size-4" />}
            Save
          </Button>
          <p role="status" className="text-center text-xs text-muted-foreground">
            {confirmedSave === null ? "" : confirmedSave.current ? "Saved to closet." : "Removed from closet."}
          </p>
          <Button asChild variant="outline" className="h-auto min-h-11 w-full whitespace-normal">
            <a href={product.url} target="_blank" rel="noopener noreferrer" data-shopping-link>
              View at {product.store} <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
          </Button>
        </div>
        {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      </div>
    </Card>
  );
}

export function ShopCatalog({
  savedUrls, demo = false, disabled = false, onDemoToggle,
}: {
  savedUrls: string[];
  demo?: boolean;
  disabled?: boolean;
  onDemoToggle?: (product: CuratedProduct, saved: boolean) => void;
}) {
  const [search, setSearch] = useState("");
  const [store, setStore] = useState<CatalogStore | "All">("All");
  const router = useRouter();
  const connected = useRetailerCatalog();
  const products = filterCuratedCatalog(search, store, mergeCatalogProducts(CURATED_CATALOG, connected.products));
  const activeSources = connected.sources.filter((source) => store === "All" ||
    CATALOG_SOURCES.some((entry) => entry.key === source.key && entry.name === store));
  const loading = activeSources.some((source) => source.loading);
  const hasMore = activeSources.some((source) => source.hasMore);

  async function setProductSaved(product: CuratedProduct, saved: boolean) {
    if (demo) {
      if (!onDemoToggle) throw new Error("Demo saving isn't available.");
      onDemoToggle(product, saved);
      return;
    }
    const response = await fetch("/api/catalog-save", {
      method: saved ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ catalogId: product.id }),
      signal: AbortSignal.timeout(15000),
    });
    const result: { saved?: boolean; error?: string } = await response.json();
    if (!response.ok || result.saved !== saved) throw new Error(result.error ?? `This product couldn't be ${saved ? "saved" : "unsaved"}. Please retry.`);
    router.refresh();
  }

  return (
    <section aria-label="Shop and save" className="space-y-6">
      <div>
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">Your shops, in one place</p>
        <h2 className="flex items-center gap-3 font-space-grotesk text-3xl font-medium tracking-tight">
          <ShoppingBag aria-hidden="true" className="size-6" /> Shop &amp; save
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Explore real products from {RETAILERS.length} brands, with photos and direct store links.
          Save your favorites to your closet.
        </p>
      </div>
      {!demo && <Card className="gap-3 p-4 sm:p-5">
        <h3 className="font-medium">Import a product link</h3>
        <p className="text-sm leading-6 text-muted-foreground">
          Use a product page, not a store homepage. We read available product metadata, not live stock.
          If a retailer blocks access, enter the details manually or capture them with the bookmark or extension.
        </p>
        <PasteUrlForm />
      </Card>}
      <div className="flex flex-wrap items-end gap-4">
        <Label className="min-w-0 flex-1 flex-col items-start gap-2 sm:max-w-sm">
          Search products
          <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Lip balm, pants, leggings…" />
        </Label>
        <div aria-label="Retailer filters" className="flex flex-wrap gap-2">
          {(["All", ...RETAILERS.map((retailer) => retailer.name)] as const).map((retailer) => <Button key={retailer} type="button"
            variant={store === retailer ? "default" : "outline"} aria-pressed={store === retailer}
            onClick={() => setStore(retailer)}>{retailer === "All" ? "All shops" : retailer}</Button>)}
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          {products.length} products{loading ? " - loading more..." : ""}
        </p>
        {activeSources.filter((source) => source.error).map((source) => <Alert key={source.key} variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>{source.error}</span>
            <Button type="button" variant="outline" size="sm" disabled={source.loading}
              onClick={() => connected.loadMore([source.key])}>
              Retry {CATALOG_SOURCES.find((entry) => entry.key === source.key)?.name}
            </Button>
          </AlertDescription>
        </Alert>)}
      </div>
      {products.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const saved = savedUrls.includes(product.url);
          return <CatalogCard key={product.id} product={product} saved={saved} disabled={disabled}
            onToggle={(nextSaved) => setProductSaved(product, nextSaved)} />;
        })}
      </div> : <p role="status" className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">No products match. Try another search or shop.</p>}
      {hasMore && <div className="flex justify-center">
        <Button type="button" variant="outline" disabled={loading}
          onClick={() => connected.loadMore(activeSources.map((source) => source.key))}>
          {loading ? "Loading products..." : "Load more products"}
        </Button>
      </div>}
    </section>
  );
}
