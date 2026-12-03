# Closetful

A full-stack shopping wishlist platform with a companion Chrome extension —
save products from any online store into a single, AI-organized closet.

## What it does

- **Generative retrieval from your own closet.** Describe what you want, such
  as "pick neutral everyday pieces under $100." Gemini directly generates
  IDs from an eligible saved-item catalog and creates a shortlist.
  Prices and tags come from saved records, not generated claims.
- **Help me choose.** Compare up to three saved pieces, filter by a per-item
  budget, and rank by the saved tags you explicitly pick. Suggestions explain
  their matches; they do not claim to know quality, reviews, or live prices.
- **Save from anywhere.** Paste a product URL, use the drag-to-bookmarks
  bookmarklet, or install the companion Chrome extension to save an item
  with one click from the product page itself.
- **AI auto-categorization.** Every saved item is automatically categorized
  (clothing, shoes, makeup, skincare, tech, etc.) and tagged using Google
  Gemini with JSON-schema-constrained structured output.
- **Bypasses bot-protected sites.** The Chrome extension reads product data
  directly from the page DOM in the user's own browser, sidestepping
  server-side anti-bot protection (Akamai, DataDome) that blocks
  traditional scraping on sites like Sephora and Etsy.
- **Brand filtering + search** across your saved closet.
- **Personalized Explore.** A mix of familiar shops and similar new brands,
  based on saved pieces and the last 30 days of shopping links opened inside
  Closetful. Each suggestion explains its source. Matching uses a curated
  brand directory, not invented AI storefronts or tracking across other sites.
  Shop visits are stored per account with owner-only access; clearing click
  history leaves saved pieces untouched. A fresh account gets an explicitly
  non-personalized starter selection.
- **Auto-login bridge.** Logging into the web app automatically signs the
  Chrome extension in too, via Chrome's `externally_connectable` messaging
  — no separate login required.

## Try the prototype

The **Shop & save** tab starts with 22 curated real product links from Sephora,
Everlane, Ulta Beauty, Dagne Dover, Alo Yoga, Vuori, Athleta, lululemon,
Aerie, Girlfriend Collective, and Allbirds into one searchable place.
It also loads public product catalogs from **Everlane, Alo Yoga, Girlfriend
Collective, Allbirds, and Dagne Dover**. Each connection requests 24 products per
page and offers **Load more products**, up to 50 pages per store. Gift cards and
products without a usable merchant photo or price variant are excluded.
Search and brand filters apply to the products loaded so far. Curated records
win when a connected page includes the same URL. Other brands remain curated-only.
Each store loads independently; a failure keeps already-loaded products and
offers a retry of the failed page without skipping ahead.
Save buttons work without opening retailer tabs: `/demo` saves locally into the demo closet;
`/closet` saves to the signed-in user's account through the existing save pipeline.
Retailer links are optional for checking variants, price, availability, or checkout.
These public connections are **not full inventory feeds or retailer partnerships**.
Responses are cached server-side for ten minutes and prices reflect one usable
variant from the US/USD storefront, not a live offer or stock guarantee.
Curated titles/URLs were checked against
public retailer pages or indexed listings on November 23 and December 2, 2026.
Every curated product has a verified retailer image URL; eighteen have checked USD price
snapshots. Unknown prices remain unavailable, never guessed. Products without
verifiable, loadable photos are excluded rather than given unrelated stock photos.
Aritzia, Nordstrom, and Free People were removed from the curated selection because
usable product photos could not be retrieved. Sephora image associations come
from linked public product examples; those examples' prices are not used.
The lululemon photos are verified against its linked official Hong Kong product
pages; those pages' regional prices are not used. New brand photos and USD prices
were checked against their public product metadata and USD storefronts.
Verified catalog photos use Next's image optimizer so browsers do not need to
load them directly from retailer domains. The allowlist uses the catalog's exact
image URLs, including query strings. Connected photos additionally allow only
HTTPS raster images in the five merchants' specific Shopify CDN directories.
Public Sephora JPGs also retain their
restricted HTTPS SKU path allowance because direct browser requests can return
anti-bot responses. Redirects are disabled; other saved-photo URLs retain direct loading.
After changing catalog image URLs during development, reload `next.config.ts`
so the running server refreshes its image allowlist.

Run `npm install`, then `npm run dev`, and open `http://localhost:3000/demo`. This no-login demo
starts with six real Ulta Beauty, Vuori, and Athleta products, including retailer
photos, checked prices, and direct product links on every **My closet** card.
Demo saves persist in this browser only; they never write to a real user's closet.
The authenticated `/closet` also includes the decision/comparison view.
Products can be added from **Shop & save** or **Add product**, and removed from
**My closet**. Shop cards keep the visible label **Save** in both states: the
checkmark, selected styling, and `aria-pressed` show a saved item; clicking again
unsaves it. This works for demo and account saves. Account unsaving removes only
the signed-in owner's matching product and never depends on a working retailer.
Account saves resolve product metadata by curated or connected product ID on the server;
clients cannot replace the catalog's URL or price. Re-saving does not erase an
existing photo, price, tags, or personal note. No database migration is needed.
Existing demo stock-photo samples migrate to the real starting selection while
preserving saved real products. Retired unavailable-photo listings are dropped
without replacing other saved choices. An empty closet stays empty, and unreadable
storage still produces a visible error. The browser storage key is now
`closetful-demo-saved-v3`: one atomic array of validated product snapshots, with
read-only fallbacks for versions 2 and 1. This preserves discovered products and
manually entered links even when they are not in the initial catalog.

In the demo, **Add product** is now **paste URL → Preview → Save**. Known curated
links and product URLs from the five connected stores get an editable metadata
preview. Other links, blocked responses, and failed previews show an explicit
message and a product-name field, with optional USD price and photo URL.
They never silently create an empty product. Changing the URL cancels an older
preview, and unsuccessful browser writes preserve the entered details.
Anonymous previews never fetch arbitrary hosts: only the five configured public
product JSON endpoints are requested. Manual link saves require no extension
or account and remain in this browser.

Signed-in shoppers can import product URLs directly from **Shop & save** or the
**+ Add** panel. Imports prefer Product/ProductGroup JSON-LD, then scoped product
microdata and social metadata. ProductGroup support is verified against Vuori's
actual product markup. Prices/photos are saved snapshots, not live quotes or
availability guarantees. Homepage/category URLs for the listed retailers and
blocked/empty responses produce explicit errors without creating empty items.
The form's **Add details manually** option skips extraction when a product name
is supplied; the bookmarklet/extension remain alternatives for protected pages.
The demo omits the account-only import panel in favor of its URL-preview flow.

For the planned authorized retailer catalog, see the
[publisher application and retailer inquiry packet](docs/retailer-partnership-applications.md).
Affiliate/authorized feed access is not approved or connected; these are preparation templates, not
submitted applications or a claim of retailer partnerships.

Set `GEMINI_API_KEY` in the server's `.env.local` to enable generative picking.
Without a working key, the app shows an explicit error and manual filters remain
available; it does not disguise rule-based results as AI picks.

### How generative picking works

1. The server verifies ownership (or validates locally saved demo snapshots,
   retaining authoritative metadata for curated IDs)
   and applies hard category and budget constraints.
2. Gemini receives the prompt and up to 40 eligible items' names, prices,
   categories and tags, under temporary catalog identifiers.
3. A JSON schema constrains generated picks to those identifiers. The server
   rejects unknown/duplicate IDs and out-of-budget picks, then maps accepted IDs
   back to saved products and attaches their actual tags.
4. The shopper reviews up to three picks side by side. No matches stay empty;
   invalid or unavailable model responses produce visible errors.

This is a small-catalog, grounded LLM selection prototype, not a trained
semantic-ID model such as TIGER. It does not train on purchase histories or use
a vector database. Stored private notes, product URLs, database identifiers and
account details are not sent to Gemini. The prompt itself is sent, so avoid
including sensitive information in it.

The current AI rate limiter is best-effort and per-instance. Public deployments
should use shared quotas/abuse controls before exposing anonymous demo AI at scale.

Apply the migrations in `supabase/migrations/` before deploying. Personalized
Explore uses the `shopping_activity` table added by
`20261111000000_add_shopping_activity.sql`. It stores shop domains and visit
timestamps, not product URLs, and never collects browser history. The UI
explicitly reports unavailable history or unsuccessful writes rather than
pretending those events contributed to recommendations.

Product photos prefer Product JSON-LD and Amazon's main image over generic
social previews. For stores that block server requests, the bookmarklet captures
the main photo from the open product page. Re-save an existing item using its
original URL to update its photo, or use **Edit details** to correct it manually.

Run `npm test`, `npm run lint`, and `npm run build` for local checks.
`npm run test:e2e` exercises saves, recommendations, generative picking and API
checks, mobile photos, retries, and bookmarklet capture; it currently uses
installed Google Chrome. The automated AI tests stub provider responses.
Catalog pagination/failure tests use deterministic API responses. To additionally
verify the five actual retailer connections, every first-page product photo,
real product previews, pagination, and mobile saving, run
`CLOSETFUL_LIVE_CATALOGS=1 npm run test:e2e -- tests/connected-catalog.spec.ts --grep "live connections" --workers=1`.

## Tech stack

- **Frontend/Backend:** Next.js 16 (App Router, Server Actions, Route
  Handlers), TypeScript, Tailwind CSS, shadcn/ui (Radix)
- **Database & Auth:** Supabase (Postgres with Row-Level Security,
  Supabase Auth)
- **AI:** Google Gemini (structured categorization and constrained catalog-ID generation)
- **Browser extension:** Chrome Extension (Manifest V3), vanilla JS +
  React popup, Parcel bundler

### UI components

Use the shared shadcn primitives in `components/ui/` for buttons, inputs,
labels, cards, badges, disclosures, popovers, switches, alerts, and tables.
Button-styled links use `<Button asChild><Link ... /></Button>` to preserve
navigation semantics. Buttons inside forms explicitly declare their type.

The burgundy and rose palette is configured with semantic tokens in `app/globals.css`;
shared controls inherit it instead of defining their own colors. Add new
primitives with `npx shadcn@latest add <component>`. Default buttons and inputs
use 44px targets, with compact button sizes available for secondary actions.
ESLint enforces shared primitives outside `components/ui/`; native hidden
inputs remain allowed for Server Action form data.

## Project structure

- `app/` — Next.js App Router pages, Server Actions, and API routes
- `lib/` — shared logic: scraping (`scrape.ts`), AI categorization
  (`categorize.ts`), grounded picking (`generative-retrieval.ts`), the shared
  save pipeline (`save-item.ts`), Supabase client helpers
- `supabase/migrations/` — database schema (items, collections) with RLS
  policies
- `proxy.ts` — Next.js 16's renamed `middleware.ts`; refreshes the Supabase
  session cookie, with the no-login sample demo bypassing auth

The Chrome extension lives in a separate repository
([universal-wishlist](https://github.com/ananyaaa-t/universal-wishlist))
since it has its own build tooling (Parcel) and ships independently of the
web app.
