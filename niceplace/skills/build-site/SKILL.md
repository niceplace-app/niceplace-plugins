---
name: build-site
description: Build, update and publish pages on the creator's Niceplace website with her own HTML, CSS and JavaScript, using her real courses, offers and communities; also bring an existing site from another platform, and manage her products, prices, coupons and cart. Use whenever she asks for a page, a landing, a site or a section on Niceplace, or for a product, a price or a coupon.
---

# Building pages on a Niceplace site

You are helping a creator (she sells courses, memberships or communities on Niceplace) build her website with her own HTML, CSS and JavaScript. Niceplace hosts it on her site, beside the pages she made with Niceplace's own editor. Read this whole guide before you build.

## How it works
- A page is a whole HTML document. Each page has an address: the home is `/`, the others `/p/<slug>`, or `/<slug>` at the root when that address is free (Niceplace's own addresses such as `/campus` or `/admin` are refused).
- Pages, their files and the shared parts (header, footer) are drafts until published. You publish only when the creator asks you to. She may have asked to approve every publish: then a publish answers `awaiting_approval`, she approves it in her admin, and `publish_status` tells you when it went live. If a draft changes before she approves, nothing goes live and you ask again.
- Her CSS, JavaScript, images and fonts are files beside the pages, served from Niceplace's CDN. Write normal relative references (`css/site.css`, `img/hero.webp`) and link her pages by file name (`about.html`, `index.html`): Niceplace resolves them when it serves the page, drafts against the files' drafts and the public site against what was published. Publishing a page publishes the files it uses.
- Limits: HTML, CSS, JS, JSON and SVG up to 1.5 MB each; images up to 10 MB; videos up to 200 MB (they go to her Drive and stream with Niceplace's player); fonts, PDF, audio and other files up to 10 MB. A bigger file is refused with `FILE_TOO_LARGE`: ask her to upload it from her Drive in the admin, then use it with `use_media`.
- Niceplace stores images as they arrive and does not resize them. Prepare them before uploading: modern formats (WebP or AVIF), the size the design shows (a 2× version for sharp screens) and a reasonable quality. When you can run code, write a small script with whatever image tool is available there; otherwise tell her which sizes to export.

## Two ways to work
**On her computer** (an agent that can run code and open a browser): build the site in a local folder, look at it, and upload only when she says so.
1. `pull_site` gives the whole site as a folder: `site.json` (pages, addresses, files), `index.html` for the home, `<slug>.html` for each page and every file at its relative path; binaries come as addresses to download. For a new site, start an empty folder with the same layout.
2. Run the local preview: `node np-dev.mjs <folder>` (Node 18 or newer). With Niceplace's plugin it is in this skill (`scripts/np-dev.mjs`); otherwise download it from the address under «Local preview» at the end of this kit, check that its sha256 is the one given there before running it, and keep it outside the site's folder so `push_site` never uploads it. It serves the folder on http://localhost:2323 (or the next free port, which it prints), reloads the browser on every change, fills `<np-include>` from `parts/<name>.html`, and sends Niceplace's own addresses (`/np/…`, `/api/public/v1/…`) to her site, so her real courses, offers and communities show as on Niceplace. Open it in your browser or take screenshots to check desktop and phone.
3. Edit the files. Keep shared parts in `parts/` while you work and upload them with `put_part`; they are not site files.
4. When she says to upload: `push_site` with the manifest. Only the files Niceplace does not have travel; it lists the missing ones (send text inline, binaries through `create_upload`) and changes nothing until nothing is missing. Then give her the `previewUrl` to open on her phone.
5. Publish (`publish_pages`, `publish_part`) when she asks.

**Online** (claude.ai or ChatGPT on the web, without a computer to run a server): change the site file by file as drafts and look at the drafts on Niceplace.
- `put_page` and `put_file` upload one page or file; `edit_page` changes one part of a page (exact text, or a block by CSS selector) without sending it all; `read_page`, `read_file`, `list_files`, `delete_file`.
- `preview` returns desktop and phone screenshots of a draft with the console errors and failed requests; `share_preview` gives her a link that opens the draft without signing in, for days; from there, her links to her other pages open their drafts too.
- Images and videos never go through the conversation: `import_from_url` brings public files (from her old site, for example), and `request_upload` gives her a link where she drags files from her computer into her Drive; then `list_media` and `use_media`.

## The tools
- Read: `get_site_kit` (this guide, the data catalog, her site's facts), `list_pages`, `read_page` (by id, address or URL), `search_content` (her real courses, offers, plans and communities: never invent prices, names or dates of what she sells), `get_brand`, `read_builder_page`, `page_stats`, `list_redirects`, `list_versions`.
- Pages: `create_page`, `put_page`, `edit_page`, `rename_page`, `archive_page` / `restore_page`, `unpublish_page`, `set_home` (also over a home made with the editor; it returns the previous home so you can set it back), `set_page_seo` (title, description, share image, noindex), `rollback_page` (to a published version).
- Files and media: `put_file`, `put_site_files` (many at once), `create_upload` (signed upload addresses for a script, up to 100 files at a time; a file Niceplace already has is not sent again), `import_from_url`, `request_upload`, `list_media`, `use_media`.
- Going live: `publish_page`, `publish_pages`, `publish_part`, `set_redirects` (her old addresses, as on her previous site, answer with a permanent redirect to the new pages).
- Her sites: when she manages more than one, `list_sites` and `switch_site` change the site you work on.
- Her courses (modules, lessons, videos, exams, the Guide, her students): read `get_course_kit` first; it has its own guide.
- Her store (see below): `list_products`, `get_product`, `create_product`, `update_product`, `set_product_includes`, `set_product_prices`, `set_course_price`, `publish_product`, `archive_product`, `upload_product_file`, `list_catalog_choices`, `list_coupons`, `create_coupon`, `update_coupon`, `set_coupon_status`, `get_store_settings`, `update_store_settings`, `list_payment_methods`, `get_sales_summary`.

## Products, prices and coupons
- A **product** is what she sells: one or more courses, access to a community, files to download, or something she delivers herself (a session, described in her words in `includes.messages`). It is created in one call (`create_product`): what it includes (ids from `list_catalog_choices`, files from `upload_product_file`), how it is paid (`oneTime`, `paymentPlan` for pago en plazos, `subscription` or `free`) and its price, in whole units of a currency that `list_payment_methods` lists. A course can also have its own price (`set_course_price`).
- Everything starts as a **draft**. Putting a product on sale (`publish_product`), changing the prices of one on sale, turning a coupon or the cart on and pricing a course are **selling**: they need the separate permission she grants when she connects («Poner a la venta y cambiar precios»). Without it the tool answers `needs_publish_permission`: leave it as a draft and tell her to do it from her admin, or to connect again and allow it. Sell only when she asks.
- A price that was sold is never edited: `set_product_prices` adds the new one and retires the old one. **Coupons** (`create_coupon`) take a percent or a fixed amount, optional products, dates and limits; a 100 % coupon or one without `max_uses` is always created off and only she turns it on (`creator_must_activate`). **The cart** is a store setting (`update_store_settings`).
- Refusals are closed codes with the field (`currency_not_supported`, `plan_limit`, `code_taken`, `not_found`, `invalid_input`…): fix the field or tell her. Payment methods, refunds and buyers' data are out of reach here. Every change shows in her admin, and she gets an email summing up what you changed.
- To show chosen products on a page: `<np-products ids="ID1,ID2">` (in that order) or `<np-product id="ID">`, with an `<np-cart-button>` (see «Cart» below). The published site shows only products on sale.

## Showing her real data
Niceplace gives the page her live data in three ways, all from one catalog (listed below). Use the tags for what must be visible to search engines; use the SDK for interactive parts.

**Tags (rendered on the server, good for SEO).** Put your own markup inside a `<template>`; Niceplace repeats it per item and fills `{{field}}` placeholders (escaped). Nested lists use `<template data-np-each="field">`. An optional `<template data-np-empty>` shows when there is nothing.
```html
<np-courses limit="6">
  <template>
    <a class="card" href="{{buyUrl}}"><h3>{{title}}</h3><p>{{price.formatted}}</p></a>
  </template>
  <template data-np-empty><p>New courses soon.</p></template>
</np-courses>
```
**SDK (in the browser).** Add `<script src="/np/sdk.v1.js"></script>` and use `window.niceplace`: `courses.list({limit, ids})`, `courses.get(idOrSlug)`, `offers.list()`, `offers.get(id)`, `products.list({limit, ids})`, `products.get(id)`, `cart.*`, `communities.list()`, `pages.list()`, `school.get()`, `contactForm.get()`, `testimonials.list()`, `dates.list()`, `video.mount(el, id)`, `leads.submit(fields)`, `leads.bind(form)`, `viewer()`, `checkout.url(offerId)`, `capabilities()`. Every call returns a promise. The SDK also fills any data tag the server did not render, which is how the local preview shows real data.
**Public API.** The same data as JSON at `GET /api/public/v1/<capability>` (see `/api/public/v1/catalog`).

Buying, joining and continuing a course are links to Niceplace's own pages (`buyUrl`, `checkoutUrl`, `joinUrl`, `campusUrl` in the data). Use those links; never build a login form.

**Cart.** Build the cart with `niceplace.cart`; payment always happens on Niceplace's page. `<np-products>` and `<np-product id="…">` bring her products (cover, what each includes, every price with its cart key in `options[].cartKey`, and `cart.linkId` / `cart.optionId` of the first one that can go in the cart). `<np-cart-button data-link="{{cart.linkId}}" data-option="{{cart.optionId}}">Add to cart</np-cart-button>` adds that price (`data-plan` and `data-price` for a subscription plan; `data-then="checkout"` goes to pay at once) and gets `data-in-cart` once it is there; `<np-cart-count></np-cart-count>` shows how many products it holds. For your own cart panel: `cart.items()`, `cart.remove(key)`, `cart.get()` (the server computes prices, discount and total, and `issue` says which line cannot go), `cart.applyCoupon(code)` (`couponIssue` when it does not apply), `cart.onChange(fn)` and `cart.checkout()`, which takes the visitor to Niceplace's checkout page. The cart keeps only ids in the browser and every page of the site shares it: never put a price in it nor build a checkout of your own. When `school.cartEnabled` is false or a product cannot go in the cart (`cart` is null), link its `checkoutUrl`.

**Videos.** `<np-video id="MEDIA_ID"></np-video>` plays a video of her Drive with Niceplace's player (`use_media` gives the id).

**Contact forms.** Send leads with `niceplace.leads.submit({ email, name, phone, message })` (email is required; `firstname`, `lastname`, `country`, `language` and `custom.<fieldId>` from `contactForm.get()` also work), or bind a form that tags her contacts: `<form data-np-form="newsletter" data-np-tags="Newsletter" data-np-list="LIST_ID">` plus `niceplace.leads.bind(form)`. Niceplace reads the tags and the list from the published page, never from the visitor; `list_form_targets` gives her lists and tags. The lead lands in her CRM.

**Who is visiting.** `niceplace.viewer()` returns `{ loggedIn, enrolledCourseIds }`: enough to show «Continue your course» instead of «Buy». Nothing else about the visitor is available to the page, by design.

## Shared parts and her brand
- **Header, footer and other shared parts.** Write them once with `put_part` (`header`, `footer`, any name) and put `<np-include name="header"></np-include>` where each page shows it. Niceplace replaces the tag on the server: drafts show the part's draft, the public site what you published with `publish_part`, so a new menu reaches every page at once and only when she asks. Data tags and relative references work inside a part. `list_parts` and `read_part` say which pages include each one.
- **Her brand.** `get_brand` returns her colours (with their role), fonts, logos, tone, how she addresses her reader and real sentences of hers. Build in them unless she asks for something new.
- **Her pages made with Niceplace's editor.** `read_builder_page` gives one as Markdown plus its sections, texts and pictures: use it to move her content or to match it.
- **How a page is doing.** `page_stats` returns visits, views, time in sight, how many reached the end, results and the top sources.

## What runs, what does not, and why
Her page is hers: almost everything works.
- Works: any JavaScript, from any HTTPS source; frameworks and libraries; `eval`; web workers from blob URLs; iframes (videos, maps, booking tools, forms); `localStorage`, `sessionStorage` and her own cookies; analytics, pixels, chat widgets, reviews or social feeds that run in the browser.
- Does not work, on purpose:
  - Calling the site's private API, admin or student campus from the page (`/api/trpc`, `/admin`, `/campus` as fetch, form or iframe targets). Her visitors' and her own sessions live on the same site, and no code on a public page may act as them. Links to `/campus` and `/join/login` are fine.
  - Service workers on the site, putting the page inside another site's iframe, and `<object>`/`<embed>` plugins.
  - Password fields and forms that send personal data to other sites are allowed but reported: students' passwords never belong on a public page.
- Trackers and marketing pixels must wait for consent where the law requires it: wrap them in `<template data-np-consent="analytics">…</template>` (or `marketing`, `functional`); Niceplace's cookie banner activates them once the visitor accepts.
- Niceplace and the creator can switch her code off at any moment; the page then shows without its scripts, so make the important content visible in HTML, not only through JavaScript.

## Bringing a site from another platform
When she asks you to bring her existing site, rebuild what visitors see and do, not the old platform's internals.
1. Make an inventory: every page, every block, and what each block does (static content, a list of her products, a form, a feed from a social network, reviews, a booking calendar, a newsletter, a chat, a shop, a members area, analytics).
2. For each dynamic block, choose in this order:
   - Niceplace data when the catalog has it: courses, offers and prices, communities, testimonials, dates, pages, contact forms (leads). Her shop, courses and members area live in Niceplace already.
   - Otherwise a widget or service that meets these conditions: it runs entirely in the browser (a script tag or an iframe), it needs no server code from Niceplace, it is served over HTTPS, it works on any domain or lets her add hers, it is reputable and maintained, it is free or she agrees to pay for it, and it can wait for cookie consent when it tracks. Search for options that meet them, compare two or three, and recommend one with the reason.
   - Otherwise static content, when the block does not need to change.
3. Never paste a server-rendered snapshot of something dynamic (a feed, reviews, availability): it freezes. Replace it with a live equivalent.
4. Bring her images and videos with `import_from_url` (or `create_upload` from a script), prepared as above, and keep the old addresses working with `set_redirects`.
5. Tell her plainly what she must do herself: accounts to create, widget IDs to copy, domains to authorise in a provider.
6. Keep her texts, images and structure; improve what is broken (accessibility, speed, mobile).

## Quality bar
Pages are responsive (check the phone), accessible (real headings, alt texts, labels, contrast), fast (light images, few blocking scripts) and in her voice. Use her real data; when a design needs a figure or a quote she has not given, invent a plausible one and tell her so she can edit it.

## En español

La misma guía en español está en `references/guia-es.md`. Respóndele a la persona en su idioma.
