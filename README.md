# Closetful

One wishlist for everything you want to buy. Save products across stores,
compare favorites, and decide what's worth it.

[Try the demo](https://closetful-web.vercel.app/demo) ·
[Chrome extension](https://github.com/ananyaaa-t/universal-wishlist)

## Demo

https://github.com/user-attachments/assets/58839107-d2ca-46da-8711-adfc12081e1a

A 37-second walkthrough: browse products, toggle Save, paste a product link,
and compare favorites.

## Features

- **Shop & save:** search across brands; click Save again to unsave.
- **Paste a link:** preview product details, fill in anything missing, and save.
- **Compare favorites:** shortlist up to three pieces with category and budget filters.
- **AI picks:** Gemini selects from your saved products, not invented recommendations.
- **Your closet:** account-based saves and personalized brand suggestions.
  The bookmarklet and Chrome extension are optional.

Public catalogs connect Everlane, Alo Yoga, Girlfriend Collective, Allbirds,
and Dagne Dover; other stores use curated products. Prices are snapshots,
not live offers. Availability and checkout stay with the retailer.

## Run locally

Requires Node.js 20.9+ and a Supabase project.

```bash
npm ci
```

Create `.env.local` with your project values:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
GEMINI_API_KEY=YOUR_GEMINI_KEY
```

Apply the SQL files in [`supabase/migrations`](supabase/migrations) in order,
then run `npm run dev`. Open [localhost:3000/demo](http://localhost:3000/demo)
for the no-login demo, or `/closet` for account saves.
Demo saves stay in your browser. The Gemini key is optional; without it,
manual filtering and comparison still work.

## Checks

```bash
npm test
npm run lint
npm run build
npm run test:e2e
```

Browser tests use installed Google Chrome. Set `CLOSETFUL_LIVE_CATALOGS=1`
to include real retailer connections and photo-loading checks.

**Stack:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, Supabase, and Gemini.
