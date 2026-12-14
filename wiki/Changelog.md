# Changelog

Newest first. Add an entry whenever something changes on the site, in the sheet's structure, or in hosting, DNS or tracking: date, what changed, and the commit if there is one.

## 2026-12-14

**Deploy workflow and wiki**
- Deploy workflow updated to the current GitHub actions (`checkout@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`), which run on Node 24.
- First deploy run failed with "Get Pages site failed": GitHub Pages wasn't enabled yet (see [Next Steps](Next-Steps), step 1).
- Added this wiki.

**Tracking** (`661abce`)
- Google Tag Manager container `GTM-NQ82ZW87` added to every page.
- Every WhatsApp click sends a `whatsapp_click` event with placement, and product, weight, price, quantity and value for order buttons. See [Tracking Setup](Tracking-Setup).

**Home page** (`33eb36c`)
- Product shelves in this order: Dates, Nuts, Premium Collection, Others, then All products with filters and search. Swipe on mobile, arrows on desktop.
- Hero rebuilt to convert: "Up to X% OFF" badge (calculated from the sheet), **Shop now** and **Order on WhatsApp** buttons, trust row.
- Fixed collection and product photos being cropped.

**Developer scripts** (`7cfb64c`)
- `npm start`, `npm run build`, `npm test`.

**Indexable site and Google Sheet** (`e93f9d2`)
- Products, prices and stock moved to the [Hizra Products](https://docs.google.com/spreadsheets/d/1D9HhzVxjiJ82UMi_EDiXs-TU5LBqIII2JowdDmW_H6o/edit) Google Sheet. Out-of-stock weights can't be ordered.
- Real pages for every product, collection, About and Contact, at the old Shopify addresses (`/products/…`, `/collections/…`, `/pages/…`), with page titles, descriptions, Google product data, `sitemap.xml` and `robots.txt`.
- Product cards with weight picker, % OFF badge and **Order now** button.
- GitHub Action that rebuilds and deploys on every push, every hour and on demand.
- Data fixes from the Shopify export: Roasted Cashew "250 Kg" corrected to 250 g; product photos renamed from `.webp` to their real format (`.jpg`, one `.png`).
- Dropped from the Shopify site: the blog (`/blogs/news`, no posts), the Gift Boxes collection (no active products) and `agents.md`.

**First version** (`c5d43ea`)
- Static catalogue of the 51 active Shopify products with WhatsApp ordering, the Shopify homepage's hero, Shop by collection and Why Choose sections, and all images copied off Shopify's servers.
