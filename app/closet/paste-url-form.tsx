"use client";

import { useActionState, useState } from "react";
import { saveItem, type SaveItemState } from "@/app/actions/items";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: SaveItemState = { error: null };
const emptyFields = { url: "", name: "", price: "", image_url: "" };

export function PasteUrlForm() {
  const [fields, setFields] = useState(emptyFields);
  const [state, formAction, pending] = useActionState(async (previous: SaveItemState, data: FormData) => {
    const result = await saveItem(previous, data);
    if (!result.error) setFields(emptyFields);
    return result;
  }, initialState);

  return (
    <form
      action={formAction}
      className="flex w-full flex-col gap-3"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          name="url"
          type="url"
          required
          placeholder="Paste a product URL…"
          aria-label="Product URL"
          className="h-11 flex-1"
          value={fields.url}
          onChange={(event) => setFields({ ...fields, url: event.target.value })}
          disabled={pending}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </div>
      <Collapsible>
        <CollapsibleTrigger asChild>
          <Button type="button" variant="link" disabled={pending} className="h-auto whitespace-normal px-0 text-left">
            Store blocking imports? Add details manually
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 pt-3">
          <p className="text-xs leading-5 text-muted-foreground">
            Enter the product name to skip automatic extraction. Copy the price and photo URL from the product page if available.
          </p>
          <Label className="flex-col items-start gap-2">Product name
            <Input name="name" maxLength={500} placeholder="Name from the retailer" disabled={pending}
              value={fields.name} onChange={(event) => setFields({ ...fields, name: event.target.value })} />
          </Label>
          <Label className="flex-col items-start gap-2">Price (optional)
            <Input name="price" type="number" min="0" step="0.01" placeholder="Leave blank if unknown" disabled={pending}
              value={fields.price} onChange={(event) => setFields({ ...fields, price: event.target.value })} />
          </Label>
          <Label className="flex-col items-start gap-2">Photo URL (optional)
            <Input name="image_url" type="url" placeholder="https://…" disabled={pending}
              value={fields.image_url} onChange={(event) => setFields({ ...fields, image_url: event.target.value })} />
          </Label>
        </CollapsibleContent>
      </Collapsible>
      {state.error && (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      {!pending && state.message && <p role="status" className="text-sm">{state.message}</p>}
    </form>
  );
}
