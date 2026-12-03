"use client";

import { useEffect, useRef, useState } from "react";
import { brandFromUrl } from "@/lib/brand";
import { isProductSnapshot, isRecord, productUrl, type ProductSnapshot } from "@/lib/catalog-products";
import { ProductImage } from "@/components/product-image";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const emptyFields = { url: "", name: "", price: "", image_url: "" };

export function ProductLinkForm({ onSave, disabled = false }: {
  onSave: (product: ProductSnapshot) => void;
  disabled?: boolean;
}) {
  const [fields, setFields] = useState(emptyFields);
  const [preview, setPreview] = useState<ProductSnapshot | null>(null);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  function changeUrl(value: string) {
    request.current?.abort();
    setPending(false);
    setFields({ ...emptyFields, url: value });
    setPreview(null);
    setDetailsVisible(false);
    setError(null);
  }

  async function loadPreview() {
    const url = productUrl(fields.url.trim());
    if (!url || url.length > 2000) {
      setError("Enter a complete product URL starting with http:// or https://.");
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/product-preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(18000)]),
      });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(isRecord(body) && typeof body.error === "string"
        ? body.error : "Couldn't preview this link. Enter the product details below.");
      if (!isRecord(body) || !isProductSnapshot(body.product)) {
        throw new Error("Couldn't read the preview. Enter the product details below.");
      }
      if (controller.signal.aborted) return;
      const product = body.product;
      setPreview(product);
      setFields({
        url: product.url,
        name: product.name,
        price: product.price === null ? "" : product.price.toString(),
        image_url: product.image_url ?? "",
      });
      setDetailsVisible(true);
    } catch (error) {
      if (controller.signal.aborted) return;
      setError(error instanceof Error ? error.message : "Couldn't preview this link. Enter the product details below.");
      setDetailsVisible(true);
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  }

  function save() {
    const url = productUrl(fields.url.trim());
    const image = fields.image_url.trim() ? productUrl(fields.image_url.trim()) : null;
    const price = fields.price.trim() ? Number(fields.price) : null;
    if (!url || url.length > 2000 || !fields.name.trim() || fields.name.trim().length > 500) {
      setError("Enter the product URL and name before saving.");
      return;
    }
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      setError("Enter a valid price, or leave it blank.");
      return;
    }
    if (fields.image_url.trim() && !image) {
      setError("Enter a complete photo URL, or leave it blank.");
      return;
    }
    try {
      onSave({
        id: `url:${url}`,
        url,
        name: fields.name.trim(),
        store: preview?.store ?? brandFromUrl(url),
        image_url: image,
        price,
        category: preview?.category ?? "other",
        tags: preview?.tags ?? [],
        notes: "Saved from a product link. Confirm current details at the retailer.",
        reviewedAt: new Date().toISOString().slice(0, 10),
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Your browser couldn't save this product. Please retry.");
    }
  }

  const image = productUrl(fields.image_url);
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    if (detailsVisible) save();
    else void loadPreview();
  }}>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Label className="min-w-0 flex-1 flex-col items-start gap-2">Product URL
        <Input type="url" required maxLength={2000} placeholder="Paste a product link..."
          value={fields.url} onChange={(event) => changeUrl(event.target.value)} disabled={disabled} />
      </Label>
      <Button type={detailsVisible ? "button" : "submit"} variant={detailsVisible ? "outline" : "default"}
        disabled={disabled || pending} aria-busy={pending}
        onClick={detailsVisible ? () => void loadPreview() : undefined}>
        {pending ? "Reading link..." : "Preview"}
      </Button>
    </div>
    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
    {detailsVisible && <div className="space-y-4">
      {image && <div className="relative h-40 w-32 overflow-hidden rounded-lg bg-white">
        <ProductImage src={image} alt={fields.name || "Product preview"} />
      </div>}
      <Label className="flex-col items-start gap-2">Product name
        <Input required maxLength={500} value={fields.name} disabled={disabled || pending}
          onChange={(event) => setFields({ ...fields, name: event.target.value })} />
      </Label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Label className="flex-col items-start gap-2">Price in USD (optional)
          <Input type="number" min="0" step="0.01" value={fields.price} disabled={disabled || pending}
            onChange={(event) => setFields({ ...fields, price: event.target.value })} />
        </Label>
        <Label className="min-w-0 flex-col items-start gap-2">Photo URL (optional)
          <Input type="url" value={fields.image_url} disabled={disabled || pending}
            onChange={(event) => setFields({ ...fields, image_url: event.target.value })} />
        </Label>
      </div>
      <Button type="submit" disabled={disabled || pending}>Save</Button>
    </div>}
  </form>;
}
