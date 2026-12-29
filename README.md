# Hizra Dates & Nuts website

> Full instructions, the changelog and next steps are in the [wiki](https://github.com/hasimpk/hizra-backup-site/wiki) (source in [`wiki/`](wiki/)).

The website for [hizradates.com](https://hizradates.com), replacing the old Shopify store. Customers browse products and order on WhatsApp: the **Order now** button opens a chat with +91 92073 41010, pre-filled with the product, weight, quantity, price and a link to the product.

Customers can also choose **Add to cart** and review multiple products before opening WhatsApp. The cart saves weights and quantities in the browser. **Place order on WhatsApp** prepares one message with the full list and subtotal. Shipping charges apply separately. The customer reviews and sends the message in WhatsApp.

There is no online payment gateway or monthly platform fee. Products, prices and stock are managed in a Google Sheet.

## Updating products

All product data lives in the **[Hizra Products](https://docs.google.com/spreadsheets/d/1D9HhzVxjiJ82UMi_EDiXs-TU5LBqIII2JowdDmW_H6o/edit)** Google Sheet. One row per weight; rows with the same **Product** name are one product.

| Column | What it does |
|---|---|
| Product | Product name. Repeat it on every weight row. |
| Weight | e.g. `1 Kg`, `500 g`, `250 g` |
| Price | Selling price in ₹ |
| Old price | Optional. Shown crossed out, with a "% OFF" badge |
| In stock | Tick = available. Untick = shown as out of stock, ordering disabled |
| Category | `Dry Fruits`, `Nuts`, `Seeds` or `Spices` (decides the collection) |
| Tags | Comma-separated. `dates` puts it in **Dates**, `premium` in **Premium Collection** |
| Handle | The product's web address: `ajwa-dates` → hizradates.com/products/ajwa-dates. Leave blank on new products to generate it from the name. **Don't change it on existing products**, or Google links to them break. |
| SKU | Optional, included in the WhatsApp message |
| Images | Filename from the `images/` folder (e.g. `ajwa-dates-0.jpg`) or a full image URL. Several: separate with commas |
| Description | Plain text. Start a line with `•` for a bullet; a line ending in `:` becomes a bold heading |

Category, Tags, Handle, Images and Description only need filling on a product's first row.

**Common tasks**

- **Sold out:** untick **In stock** on that weight's row. Untick every row to mark the whole product sold out.
- **Change a price:** edit **Price** (and **Old price** if there's a discount).
- **Add a product:** add its rows to the sheet. For the photo, upload a square image to the `images/` folder on GitHub (*Add file → Upload files*) and put its filename in **Images**.
- **Remove a product:** delete its rows.

**When changes show up**

- Visitors see price and stock changes on their next page load.
- To rebuild the pages Google indexes and publish new or removed products, use GitHub → **Actions** → *Build and deploy site* → **Run workflow**.

The sheet must stay shared as *Anyone with the link: Viewer*. The website reads it through that link.

## How it works

`build.js` reads the sheet and generates a static site in `dist/`: one HTML page per product and collection, plus `sitemap.xml` and `robots.txt`. Every page is complete HTML with titles, descriptions and Google product data, so search engines can index it. Page addresses match the old Shopify store (`/products/…`, `/collections/…`, `/pages/…`), so existing search rankings carry over.

In the browser, `app.js` adds search, the weight and quantity pickers, and refreshes prices and stock from the sheet between rebuilds.

| File | Purpose |
|---|---|
| `build.js` | Generates `dist/` from the sheet |
| `catalog.js` | Shared by the build and the browser: reads the sheet's CSV, renders cards and the order button |
| `app.js` | Browser-side interactivity |
| `site.css` | Styles |
| `products.csv` | Copy of the sheet, used if Google can't be reached. Refreshed by every local build |
| `images/` | Product photos (`images/home/` holds homepage images) |
| `.github/workflows/pages.yml` | Rebuilds and publishes the site when run by hand from the Actions tab |

## Run it locally

Requires [Node.js](https://nodejs.org) 18 or later. There are no packages to install.

```sh
npm start        # build from the sheet and preview at http://localhost:3000
npm run build    # only build dist/
npm test         # self-check of the sheet parsing and card rendering
```

`npm start` previews with [`serve`](https://github.com/vercel/serve) (fetched by `npx` on first run), which serves `/products/ajwa-dates` from `ajwa-dates.html` like GitHub Pages does. `python3 -m http.server` doesn't, and opening the HTML files directly breaks links and the live price refresh.

## Publishing

The site is hosted on GitHub Pages from this repository.

1. **Settings → Pages → Source:** select **GitHub Actions**. Publish manually from **Actions → Build and deploy site → Run workflow** on `main`.
2. **Settings → Pages → Custom domain:** enter `hizradates.com` and enable **Enforce HTTPS** once it's offered.
3. At the domain registrar, point the domain to GitHub (this moves the domain off Shopify):
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www`: `hasimpk.github.io`
4. In [Google Search Console](https://search.google.com/search-console), submit `https://hizradates.com/sitemap.xml`.

## Tracking

Every page loads Google Tag Manager container `GTM-NQ82ZW87` (set in `build.js`).

Every click on a WhatsApp link pushes a `whatsapp_click` event to the `dataLayer`. Use it as the conversion trigger in GTM (Custom Event trigger, event name `whatsapp_click`):

| Field | Example | Notes |
|---|---|---|
| `placement` | `product_page`, `product_grid`, `home_shelf`, `hero`, `floating_button`, `cart`, `other` | Where the click happened |
| `item_name` | `Ajwa Dates` | Order buttons only |
| `item_variant` | `1 Kg` | Order buttons only |
| `price`, `quantity`, `value` | `1160`, `2`, `2320` | Single items use price × quantity. Cart orders supply only `value`, the subtotal before shipping. |
| `currency` | `INR` | Order buttons only |

## Troubleshooting

- **Sheet changes don't appear on the site:** check the sheet is still shared as *Anyone with the link: Viewer*, then check the latest run under **Actions**.
- **A product disappeared:** its row has no **Product** name or no **Price**, and rows like that are skipped.
