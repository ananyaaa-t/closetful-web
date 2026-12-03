# Closetful retailer partnership application packet

Prepared November 24, 2026. **Drafts only: no accounts created, applications
submitted, agreements accepted, or retailer access obtained.**

## What we can accurately say today

| Field | Verified information |
| --- | --- |
| Project / channel | Closetful |
| Public website | https://closetful-web.vercel.app/ |
| No-login demonstration | https://closetful-web.vercel.app/demo |
| Stage | Working prototype; audience size and traffic are not verified |
| Existing functionality | Save product links to a personal wishlist, search/filter saved pieces, and compare saved prices and tags |
| Proposed retailer integration | Browse authorized products from multiple retailers in the web app, save favorites there, and click through to the retailer for purchase |
| Current feed access | None configured or approved |

Both public URLs were checked. The public demo shows **illustrative sample
products**, not authorized retailer inventory. The expanded curated-link
catalog is local/uncommitted; do not describe it as deployed or as feed access.
The existing Chrome extension is a separate distribution channel, not the
requested web-only integration.

## 1. Rakuten Advertising publisher application

Start at https://rakutenadvertising.com/ and choose **Become a Publisher**.
Use the [official signup instructions][signup] if the flow changes.

Suggested entries below are descriptions to review, not assertions about legal
business structure, established traffic, or accepted program terms.

| Application field | Draft answer |
| --- | --- |
| Channel / profile name | Closetful |
| Primary channel URL | `https://closetful-web.vercel.app/` |
| Demo URL, if requested | `https://closetful-web.vercel.app/demo` |
| Primary business model | **Shopping/Marketplace** appears closest to the proposed web-only experience; review the [official definitions][models] before selecting |
| Content categories | Choose the actual available fashion/apparel, beauty, and shopping categories; exact form labels may vary |
| Business setup / country | Enter your actual legal setup and location directly in the provider's form |
| Monthly visitors / page views | Use measured analytics for the requested period. Do not invent a number or treat unknown traffic as zero. If there is no analytics history, disclose that and ask how an early-stage prototype should answer |
| Website ownership | Complete any verification the provider requests; a live URL alone does not establish verification |
| Contact, mailing, payment, tax details | Enter privately with the provider; never put these in this repository or chat |

### Short channel description

> Closetful is an early-stage shopping discovery and wishlist web app. It helps
> shoppers save products from different retailers in one place, organize their
> favorites, and compare saved pieces before buying. We are seeking approved
> product data so shoppers can browse participating retailers and save directly
> within Closetful, with checkout completed on each retailer's site.

### Detailed description / value proposition

> Closetful helps shoppers keep track of the things they genuinely want without
> maintaining dozens of shopping tabs or disconnected wishlists. The working
> prototype supports product-link saves, search and filtering, and comparisons
> using saved product information.
>
> Our proposed web experience would bring approved retailer products into a
> single searchable catalog, with clear retailer attribution and an in-place
> Save action. Shoppers would return to their own shortlist, compare their
> favorites, and follow approved product links to the retailer when ready to buy.
> Retailers would remain responsible for checkout, payment, fulfillment, and
> final price and availability.
>
> We are at the prototype stage and do not yet have approved retailer catalog
> access. We are requesting permission for the product display, storage, and
> linking described here, rather than assuming ordinary affiliate approval
> covers those uses. Our public demo is illustrative and does not represent a
> live retailer feed.

### Traffic / promotion explanation

> Closetful is a working prototype; I can provide the available measured traffic
> separately. The requested placement is the Closetful website, where shoppers
> would discover products and deliberately choose retailer links.
>
> Please confirm which promotional methods and placements are permitted. I am
> not requesting approval here for paid search, email campaigns, cashback,
> automatic redirects, browser-extension link insertion, or trademark bidding.
> Any additional distribution channel would be disclosed and submitted for
> separate approval where required.

Do not present proposed future promotion as an existing audience acquisition
channel. Do not describe the app as an influencer account if applying for the
shopping website.

### Technical product access request

After registration, use the [Rakuten support request form][support]. Add your
publisher SID only in that private submission once one exists.

**Subject:** Product Catalog / Product Search access for Closetful shopping web app

> Hi Rakuten Advertising team,
>
> I'm building Closetful, an early-stage shopping and wishlist web app:
> https://closetful-web.vercel.app/
>
> The goal is to let people browse products from participating retailers in one
> place, save favorites to their own closet, and visit the retailer to purchase.
> The current public demo uses sample products, not a live feed.
>
> Could you advise on publisher eligibility and the appropriate product-data
> access for this use case? I'm particularly interested in American Eagle/Aerie
> and Nordstrom, subject to their participation and individual approval.
>
> I would appreciate guidance on Product Search API access versus Product Catalog
> enablement, advertiser-specific approvals, and permission to display product
> images/prices and retain saved-product references. Please also let me know
> whether there is an early-stage approval path or a sandbox for integration work.
>
> Thank you,
> [Your name]
> [Publisher SID, if already assigned]

Rakuten's [Product Catalog documentation][catalog] describes **technical SFTP
setup followed by approval from each participating advertiser**. Its
[Product Search API][search] is a separate documented interface requiring an
access token. Neither documentation establishes that a particular retailer is
available to this account, or that its assets may be stored indefinitely.

## 2. American Eagle / Aerie inquiry

The **Affiliate Program** link on
https://www.ae.com/us/en/content/help/home pointed to Rakuten Advertising
publisher registration when checked. Use that official link rather than relying
on older third-party directories that identify a different network.

After signup, search for the current American Eagle/Aerie advertiser listing
in the network and confirm Aerie is covered. No merchant ID, commission, cookie
window, or feed entitlement has been verified for this account.

**Subject:** Aerie product discovery and wishlist partnership - Closetful

> Hi American Eagle / Aerie partnerships team,
>
> I'm building Closetful, a shopping wishlist web app that keeps favorites from
> different stores in one place. I'd love to include Aerie in an approved
> browse-and-save experience: shoppers could discover Aerie pieces, save them
> inside Closetful, and click through to Aerie when ready to purchase.
>
> There is a working prototype at https://closetful-web.vercel.app/ and a sample
> demo at https://closetful-web.vercel.app/demo. We do not yet have authorized
> catalog access, and the demo is not live Aerie inventory.
>
> Your site's Affiliate Program link points to Rakuten Advertising. Is that the
> right route for a shopping/wishlist publisher, and does your current program
> offer an Aerie product feed or Product Search access for this type of placement?
> I'd also like to confirm permissions for product imagery, saved-product
> references, price refreshes, and approved product links.
>
> Could you point me to the appropriate application or contact?
>
> Thank you,
> [Your name]

## 3. Nordstrom inquiry

Start with Nordstrom's official
[Become a Nordstrom Affiliate](https://www.nordstrom.com/browse/affiliate-program)
page. Choose or request the route appropriate for a **shopping website**, not a
creator storefront solely to gain access. Current feed terms and the correct
network/application route must be confirmed; do not assume creator acceptance
includes catalog redistribution rights.

**Subject:** Nordstrom catalog partnership for Closetful shopping and wishlists

> Hi Nordstrom affiliate partnerships team,
>
> I'm building Closetful, an early-stage shopping and wishlist web app. The idea
> is to help shoppers browse pieces from participating retailers, save favorites
> in one place, and compare what they want before visiting a retailer to buy.
>
> I'd love to explore including Nordstrom through your approved affiliate or
> product-data program. Our working prototype is
> https://closetful-web.vercel.app/; the public demo uses illustrative products
> rather than live Nordstrom inventory.
>
> Which application route is appropriate for a shopping/wishlist website? Is a
> Nordstrom product feed or search API available to approved publishers, and
> would it permit product imagery, price display, and persistent wishlist
> references inside our app?
>
> Please let me know the eligibility requirements and how to request the correct
> permissions. Checkout would remain on Nordstrom's website.
>
> Thank you,
> [Your name]

## 4. Aritzia inquiry

The [Aritzia Developer Portal](https://developer.aritzia.com/) exists, but its
catalog requires sign-in. That is **not evidence of an open shopping API or
an available affiliate partnership**.

Use the business/sales contact published at
https://www.aritzia.com/us/en/contact-us to request routing to the relevant
team. That page listed `service@aritzia.com` for business and sales
opportunities when checked; it is not a verified developer/affiliate mailbox.

**Subject:** Approved product catalog access inquiry - Closetful

> Hi Aritzia team,
>
> I'm building Closetful, a shopping and wishlist web app, and would love to
> explore an approved way to include Aritzia products.
>
> The goal is simple: shoppers could browse participating stores in one place,
> save pieces they love inside Closetful, and visit the retailer for sizes,
> availability, and checkout. There is a working prototype at
> https://closetful-web.vercel.app/, with an illustrative demo rather than a live
> Aritzia catalog.
>
> Do you offer an affiliate product feed, partner API, or another licensed
> catalog option for shopping/wishlist applications? I found your developer
> portal but do not want to assume its APIs are available for this use case.
> If access is possible, I'd appreciate the application requirements and guidance
> on displaying images/prices and retaining wishlist references.
>
> Could you direct me to the appropriate partnerships or developer team?
>
> Thank you,
> [Your name]

## 5. Confirm before connecting any feed

An affiliate account or working token is not sufficient proof of every usage
right. Get the applicable documentation or written confirmation for:

- The exact retailer, territory, currency, storefront, and web channel covered.
  Ask whether Aerie and OFFLINE are included, and distinguish Nordstrom from Rack.
- Product titles, descriptions, images, prices, variant identifiers, and availability:
  which can be displayed, transformed, cached, or included in user wishlists?
- Refresh frequency, timestamp/disclaimer rules, deletion obligations, and what
  happens to saved references when a product disappears or a partnership ends.
- Approved deep links, attribution, affiliate disclosures, permitted image
  hosting/hotlinking, and required branding; checkout remains at the retailer.
- Search/sort/filter permissions, rate limits, pagination, full/delta downloads,
  and whether multiple retailers may appear side by side.
- Whether product data may be sent to a third-party AI provider for
  categorization/recommendations. Do not send licensed feed content to Gemini
  unless the relevant terms permit it; manual categories are an alternative.
- Whether the companion extension requires separate review, including any
  Downloadable Software Application rules. Web-only approval must not
  silently extend to extension-based affiliate placement.

## 6. Before submitting

1. Recheck the public website and demo. Do not send `localhost` as the application
   URL, claim the local catalog is deployed, or deploy changes without reviewing
   the intended release.
2. Provide real measured traffic, or disclose that it is unavailable. Leave
   revenue, audience demographics, registered users, and conversion figures
   unspecified unless verified.
3. Publish accurate privacy/contact information and the disclosures the accepted
   program requires. No dedicated privacy/contact/disclosure routes were found
   in this app during preparation; this packet is not legal-policy text.
4. Review the current landing-page phrase **"Bypasses bot-blocked sites."**
   Before a partner submission, replace it with an accurate description of
   user-initiated saving and disclose the extension separately. Do not claim
   retailer approval, universal site compatibility, or permission to bypass
   restrictions. No marketing/UI change was made as part of this packet.
5. Personally review and accept any agreements and complete identity, address,
   payment, and tax fields directly with the provider. Keep all credentials
   private; an eventual integration must use server-side environment variables,
   never `NEXT_PUBLIC_` tokens or committed `.env` files.
6. If rejected for stage/traffic, ask about a pilot, sandbox, or later review.
   Do not substitute scraping, frame-policy removal, or another party's
   credentials for approval.

## Sources checked

- [Rakuten publisher signup][signup], [publisher requirements][requirements],
  and [business model definitions][models].
- [Rakuten Product Catalog approval process][catalog],
  [Product Search API requirements][search], and [support contact][support].
- [AE official help page](https://www.ae.com/us/en/content/help/home), including
  its current Affiliate Program registration link.
- [Nordstrom official affiliate page](https://www.nordstrom.com/browse/affiliate-program)
  (identified in official-domain search results; direct retrieval returned an
  access challenge, so no private program terms were verified).
- [Aritzia official contact page](https://www.aritzia.com/us/en/contact-us)
  (public search-index text) and
  [developer portal](https://developer.aritzia.com/apis).
- The Closetful repository README and live public website/demo.

[signup]: https://pubhelp.rakutenadvertising.com/hc/en-us/articles/20898125890573-Publisher-Sign-Up-Process
[requirements]: https://pubhelp.rakutenadvertising.com/hc/en-us/articles/360060314292-Requirements-for-New-Publishers
[models]: https://pubhelp.rakutenadvertising.com/hc/en-us/articles/16456239250829-Business-Model-Options
[catalog]: https://pubhelp.rakutenadvertising.com/hc/en-us/articles/4412243602189-Product-Catalog-Overview
[search]: https://pubhelp.rakutenadvertising.com/hc/en-us/articles/5949953174029-Product-Search-API
[support]: https://pubhelp.rakutenadvertising.com/hc/requests/new
