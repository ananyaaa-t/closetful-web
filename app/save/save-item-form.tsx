"use client";

import { useActionState, useId, useState } from "react";
import Link from "next/link";
import { saveScrapedItem, type SavePreviewState } from "@/app/actions/items";
import { CATEGORIES } from "@/lib/categorize";
import { ProductImage } from "@/components/product-image";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: SavePreviewState = { ok: false, error: null };

function labelFor(category: string) {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function SaveItemForm({
  url,
  name,
  price,
  imageUrl,
  suggestedCategory,
  metadataUnavailable = false,
}: {
  url: string;
  name: string | null;
  price: number | null;
  imageUrl: string | null;
  suggestedCategory: string | null;
  metadataUnavailable?: boolean;
}) {
  const [state, formAction, pending] = useActionState(saveScrapedItem, initialState);
  const [category, setCategory] = useState(suggestedCategory ?? "other");
  const [details, setDetails] = useState({
    name: name ?? "", price: price === null ? "" : String(price), image_url: imageUrl ?? "",
  });
  const notesId = useId();

  if (state.ok) {
    return (
      <div className="flex w-full max-w-xs flex-col items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FDF8F9]/10 text-lg text-[#FDF8F9]">
          ✓
        </div>
        <p className="text-lg font-medium text-[#FDF8F9]">Saved to your closet!</p>
        <p className="line-clamp-2 text-sm text-[#FDF8F9]/50">
          {details.name || "This item"} has been catalogued under {labelFor(category)}.
        </p>
        <Button asChild variant="link">
          <Link
            href="/closet"
          >
            Go to your closet
          </Link>
        </Button>
        <p className="text-xs text-[#FDF8F9]/30">You can close this window.</p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="flex w-full max-w-xs flex-col gap-4 rounded-2xl border border-[#FDF8F9]/10 bg-[#450A15] p-5 text-left"
    >
      <input type="hidden" name="url" value={url} />
      <input type="hidden" name="category" value={category} />

      {metadataUnavailable && <Alert>
        <AlertDescription>
          We couldn&apos;t retrieve this page&apos;s product details. Fill them in below, or use the bookmark or extension from the open product page.
        </AlertDescription>
      </Alert>}
      <div className="flex items-center gap-3">
        <div className="relative h-24 w-20 flex-shrink-0 overflow-hidden rounded-md bg-[#38040E]">
          <ProductImage src={imageUrl} alt={name ?? "Product preview"} />
        </div>

        {!imageUrl && (
          <p className="text-xs leading-relaxed text-[#FDF8F9]/70">
            The store did not provide a product photo. Use the bookmark or extension
            from the product page to capture it; we won&apos;t substitute an unrelated image.
          </p>
        )}
        <div className="min-w-0">
          <p className="line-clamp-2 text-[13px] leading-snug text-[#FDF8F9]">
            {name ?? "Untitled item"}
          </p>
          {price !== null && (
            <p className="text-[13px] font-medium text-[#FDF8F9]/80">${price.toFixed(2)}</p>
          )}
        </div>
      </div>

      <Label className="flex-col items-start gap-2">Product name
        <Input name="name" required maxLength={500} value={details.name} disabled={pending}
          onChange={(event) => setDetails({ ...details, name: event.target.value })} />
      </Label>
      <Label className="flex-col items-start gap-2">Price (optional)
        <Input name="price" type="number" min="0" step="0.01" value={details.price} disabled={pending}
          onChange={(event) => setDetails({ ...details, price: event.target.value })} placeholder="Leave blank if unknown" />
      </Label>
      <Label className="flex-col items-start gap-2">Photo URL (optional)
        <Input name="image_url" type="url" value={details.image_url} disabled={pending}
          onChange={(event) => setDetails({ ...details, image_url: event.target.value })} placeholder="https://…" />
      </Label>

      <div>
        <p className="mb-2 text-[9px] uppercase tracking-[0.18em] text-[#FDF8F9]/35">
          Suggested Collection
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <Button
              key={c}
              type="button"
              size="sm"
              variant={category === c ? "default" : "outline"}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {labelFor(c)}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor={notesId} className="mb-2">
          Notes
        </Label>
        <Textarea
          id={notesId}
          name="notes"
          placeholder="Add a note (e.g. would look great with the Toteme coat)…"
          rows={3}
          className="resize-none"
        />
      </div>

      {state.error && <Alert variant="destructive"><AlertDescription>{state.error}</AlertDescription></Alert>}

      <Button
        type="submit"
        disabled={pending}
      >
        {pending ? "Saving…" : "Save to my Closet"}
      </Button>
    </form>
  );
}
