# Managing products

Everything customers see about products comes from the **[Hizra Products](https://docs.google.com/spreadsheets/d/1D9HhzVxjiJ82UMi_EDiXs-TU5LBqIII2JowdDmW_H6o/edit)** Google Sheet. You never need to touch code to change prices, stock or products.

## How the sheet is laid out

One row per **weight**. Rows with the same **Product** name are one product.

| Product | Weight | Price | Old price | In stock | Category | Tags | Handle | SKU | Images | Description |
|---|---|---|---|---|---|---|---|---|---|---|
| Ajwa Dates | 1 Kg | 1160 | 1400 | ☑ | Dry Fruits | dates, premium | ajwa-dates | AJWA-DATES | ajwa-dates-0.jpg | Ajwa Dates are… |
| Ajwa Dates | 500 g | 580 | 700 | ☑ | | | | | | |
| Ajwa Dates | 250 g | 290 | 350 | ☐ | | | | | | |

In this example 1 Kg and 500 g can be ordered; 250 g shows crossed out.

| Column | Rule |
|---|---|
| **Product** | Repeat the exact same name on every weight row. A row without a name is ignored. |
| **Weight** | Shown on the weight buttons and in the WhatsApp message. |
| **Price** | Number only (₹ is added automatically). A row without a price is ignored. |
| **Old price** | Optional. If higher than Price, it's shown crossed out with a "% OFF" badge. |
| **In stock** | Ticked = can be ordered. Unticked = crossed out, and the order button turns grey. |
| **Category** | `Dry Fruits`, `Nuts`, `Seeds` or `Spices`. Decides which collection the product is in. |
| **Tags** | Comma-separated. `dates` → **Dates** collection and shelf. `premium` → **Premium Collection**. |
| **Handle** | The product's web address. Lowercase, dashes, no spaces. **Never change it on an existing product**: Google and old links point to it. Leave blank on new products. |
| **SKU** | Optional code that appears in the WhatsApp message. |
| **Images** | Image filename (see *Adding a product*) or a full `https://` image link. Several images: separate with commas; the first is the main photo. |
| **Description** | Plain text, several lines allowed. A line starting with `•` becomes a bullet; a line ending with `:` becomes a bold heading. |

Category, Tags, Handle, Images and Description only need to be on the **first row** of each product.

Rows turn **red** in the sheet when they're out of stock, so sold-out items are easy to spot.

## Everyday tasks

### Mark something sold out / back in stock
Untick (or tick) **In stock** on that weight's row. To mark the whole product sold out, untick every row of it.

### Change a price or run a discount
Edit **Price**. For a discount, put the original price in **Old price** and the sale price in **Price**. Clear **Old price** to end the discount.

The hero's "Up to X% OFF" line updates by itself from the biggest discount on an in-stock item.

### Add a weight to an existing product
Insert a row under the product's other rows. Fill **Product** (same name), **Weight**, **Price**, **In stock**.

### Add a new product
1. **Prepare a photo.** Square, at least 800 × 800 px, JPG, plain light background like the existing ones. Name it after the product, lowercase with dashes, e.g. `kalmi-dates-0.jpg`.
2. **Upload the photo.** Open the repo's [images folder](https://github.com/hasimpk/hizra-backup-site/tree/main/images) → **Add file → Upload files** → drop the photo → **Commit changes**. (Or skip this and paste a full `https://` link to the image in the Images column.)
3. **Add the rows** to the sheet: one per weight. On the first row also fill Category, Tags, Images (`kalmi-dates-0.jpg`) and Description. Leave Handle blank.
4. **Wait for the rebuild.** The product page appears within an hour. To publish now: [Actions](https://github.com/hasimpk/hizra-backup-site/actions) → **Build and deploy site** → **Run workflow**.

### Remove a product
Delete its rows. Its page disappears at the next rebuild. Consider marking it out of stock instead: the page stays in Google and customers can still ask about it.

### Change the order products appear in
Products appear in the same order as in the sheet. Move rows up or down (keep each product's rows together).

## When changes show up

| Change | Visible to visitors | In Google's copy and new/removed product pages |
|---|---|---|
| Price, old price, in stock | Next page load | Next manual rebuild (**Actions → Build and deploy site → Run workflow**) |
| New product, removed product, new photo, description, name | Next manual rebuild (**Actions → Build and deploy site → Run workflow**) | Next manual rebuild (**Actions → Build and deploy site → Run workflow**) |

## Don'ts

- Don't rename the **column headings**: the site finds columns by their heading. (Column order doesn't matter.)
- Don't delete or replace the **Products** tab; the site reads that exact tab. Renaming it is fine.
- Don't change **Handle** on existing products.
- Don't type text like "₹150" or "Rs 150" in Price; numbers only.
- Don't change the sheet's sharing from *Anyone with the link: Viewer*, or the site can't read it.
