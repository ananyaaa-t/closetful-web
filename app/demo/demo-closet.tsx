"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Bookmark, Plus, Search, Scale, Check, ExternalLink } from "lucide-react";
import { DEMO_CATALOG, demoSavedProductsFromStorage } from "@/lib/demo-catalog";
import type { ProductSnapshot } from "@/lib/catalog-products";
import { ShopCatalog } from "@/components/shop-catalog";
import { ProductLinkForm } from "@/components/product-link-form";
import { DecisionDesk } from "@/components/decision-desk";
import { ProductImage } from "@/components/product-image";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const STORAGE_KEY = "closetful-demo-saved-v3";
const PREVIOUS_STORAGE_KEY = "closetful-demo-saved-v2";
const LEGACY_STORAGE_KEY = "closetful-demo-saved-v1";
const CHANGE_EVENT = "closetful-demo-saved-change";
const STORAGE_ERROR = "__storage_unavailable__";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function snapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(PREVIOUS_STORAGE_KEY)
      ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
  } catch {
    return STORAGE_ERROR;
  }
}

export function DemoCloset() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const savedProducts = raw === STORAGE_ERROR ? null : demoSavedProductsFromStorage(raw);
  const [writeError, setWriteError] = useState<string | null>(null);
  const [tab, setTab] = useState<"closet" | "choose" | "shop">("closet");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const saved = savedProducts ?? [];
  const query = search.trim().toLowerCase();
  const visible = saved.filter((item) => [item.name, item.category, ...item.tags]
    .some((value) => value?.toLowerCase().includes(query)));

  function store(products: ProductSnapshot[]) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
      window.dispatchEvent(new Event(CHANGE_EVENT));
      setWriteError(null);
      return true;
    } catch {
      setWriteError("Your browser couldn't save this change. Allow local storage and try again.");
      return false;
    }
  }

  return (
    <div className="min-h-screen bg-[#38040E] font-sans text-[#FDF8F9]">
      <header className="sticky top-0 z-20 border-b border-[#FDF8F9]/15 bg-[#38040E]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="text-xl font-semibold tracking-tight">closetful.</Link>
          <div className="order-last flex w-full items-center gap-3 sm:order-none sm:w-auto">
            <Label className="relative min-w-0 flex-1">
              <span className="sr-only">Search demo closet</span>
              <Search aria-hidden="true" className="absolute left-3 top-3 h-4 w-4 text-[#FDF8F9]/60" />
              <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your closet"
                className="pl-9" />
            </Label>
            <Button type="button" onClick={() => setAdding((open) => !open)}
              aria-expanded={adding}
              aria-controls="product-link-form">
              <Plus aria-hidden="true" className="h-4 w-4" /> Add product
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        {(!savedProducts || writeError) && <Alert variant="destructive" className="mb-6">
          <AlertDescription>
            {writeError ?? (raw === STORAGE_ERROR ? "Browser storage is unavailable. Allow local storage to try saves in this demo." : "Your saved demo data couldn't be read. Reset it to continue.")}
            <Button type="button" variant="link" onClick={() => store(DEMO_CATALOG)} className="ml-3">Reset demo</Button>
          </AlertDescription>
        </Alert>}

        {adding && (
          <Card id="product-link-form" role="region" aria-label="Add products" className="mb-8 gap-0 p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div><h2 className="text-lg font-medium">Add a product</h2><p className="mt-1 text-sm text-[#FDF8F9]/65">Paste a product link, check the details, and save.</p></div>
              <Button type="button" variant="link" onClick={() => setAdding(false)}>Close</Button>
            </div>
            <ProductLinkForm disabled={savedProducts === null} onSave={(product) => {
              if (!savedProducts || !store([...saved.filter((item) => item.url !== product.url), product])) {
                throw new Error("Your browser couldn't save this product. Allow local storage and retry.");
              }
              setAdding(false);
              setSearch("");
              setTab("closet");
            }} />
          </Card>
        )}

        <nav aria-label="Demo views" className="mb-8 flex flex-wrap gap-3 border-b border-[#FDF8F9]/15 pb-4">
          <Button type="button" aria-pressed={tab === "shop"} onClick={() => setTab("shop")}
            variant={tab === "shop" ? "default" : "outline"}>Shop &amp; save</Button>
          <Button type="button" aria-pressed={tab === "closet"} onClick={() => setTab("closet")}
            variant={tab === "closet" ? "default" : "outline"}>
            <Bookmark aria-hidden="true" className="h-4 w-4" /> My closet ({saved.length})
          </Button>
          <Button type="button" aria-pressed={tab === "choose"} onClick={() => setTab("choose")}
            variant={tab === "choose" ? "default" : "outline"}>
            <Scale aria-hidden="true" className="h-4 w-4" /> Help me choose
          </Button>
        </nav>

        <div hidden={tab !== "shop"}>
          <ShopCatalog demo savedUrls={saved.map((item) => item.url)} disabled={savedProducts === null}
            onDemoToggle={(product, shouldSave) => {
              if (savedProducts === null || !store(shouldSave
                ? [...saved.filter((item) => item.url !== product.url), product]
                : saved.filter((item) => item.url !== product.url))) {
                throw new Error(`Your browser couldn't ${shouldSave ? "save" : "unsave"} this product. Allow local storage and retry.`);
              }
            }} />
        </div>
        <div hidden={tab !== "choose"}><DecisionDesk items={visible} sample demoProducts={visible} /></div>
        <section aria-label="Demo closet" hidden={tab !== "closet"}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#FDF8F9]/60">Your wishlist, with a little clarity</p><h1 className="font-space-grotesk text-3xl font-medium tracking-tight">Saved for later. Chosen with intention.</h1></div>
            <Button type="button" variant="link" onClick={() => setTab("choose")} className="h-auto min-h-11 whitespace-normal px-0 text-left">Not sure what to buy? Compare pieces</Button>
          </div>
          {visible.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {visible.map((item) => <Card key={item.id} role="article" aria-label={item.name ?? "Sample piece"} className="gap-0 p-0">
              <div className="relative aspect-[4/5] bg-white"><ProductImage src={item.image_url} alt={item.name} /></div>
              <div className="space-y-2 p-3 sm:p-4">
                <p className="text-xs text-[#FDF8F9]/60">{item.store} · <span className="capitalize">{item.category}</span></p>
                <h2 className="text-sm font-medium sm:text-base">
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{item.name}</a>
                </h2>
                <p className="text-sm">{item.price === null ? "Price at retailer" : `$${item.price.toFixed(2)} USD - checked price`}</p>
                <p className="text-xs text-[#FDF8F9]/60">Checked {item.reviewedAt}; confirm current details at the retailer.</p>
                <p className="text-xs leading-5 text-[#FDF8F9]/65">{item.notes}</p>
                <Button asChild variant="outline" className="h-auto min-h-11 w-full whitespace-normal">
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    View at {item.store} <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                </Button>
                <Button type="button" variant="link" size="sm" aria-pressed aria-label={`Remove ${item.name} from demo closet`} onClick={() => store(saved.filter((product) => product.id !== item.id))}
                  className="px-0"><Check aria-hidden="true" className="h-3 w-3" /> Save</Button>
              </div>
            </Card>)}
          </div> : <div className="rounded-xl border border-dashed border-[#FDF8F9]/25 p-10 text-center"><p>{saved.length ? "No matches. Try another search." : "Your demo closet is empty. Add a product to start."}</p></div>}
        </section>
        <footer className="mt-12 border-t border-[#FDF8F9]/15 pt-6 text-xs leading-6 text-[#FDF8F9]/60">
          <div className="flex flex-wrap items-center justify-between gap-3"><p>Photos belong to the linked retailers. Confirm prices and availability at the store.</p><Button type="button" variant="link" size="sm" onClick={() => store(DEMO_CATALOG)}>Reset demo</Button></div>
        </footer>
      </main>
    </div>
  );
}
