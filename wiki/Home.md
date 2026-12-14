# Hizra Dates & Nuts website

The website for **hizradates.com**, replacing the Shopify store. Customers browse products and order on WhatsApp (+91 92073 41010). Products, prices and stock are managed in a Google Sheet.

## Quick links

| What | Where |
|---|---|
| Product sheet | [Hizra Products](https://docs.google.com/spreadsheets/d/1D9HhzVxjiJ82UMi_EDiXs-TU5LBqIII2JowdDmW_H6o/edit) |
| Code | [hasimpk/hizra-backup-site](https://github.com/hasimpk/hizra-backup-site) |
| Deploys | [Actions tab](https://github.com/hasimpk/hizra-backup-site/actions) |
| Preview address (before the domain moves) | https://hasimpk.github.io/hizra-backup-site/ |
| Live domain | https://hizradates.com (still on Shopify until [Going Live](Going-Live) is done) |
| Tag Manager | Container `GTM-NQ82ZW87` at [tagmanager.google.com](https://tagmanager.google.com) |
| Domain and email | GoDaddy (registrar, DNS and support@hizradates.com mailbox) |

## Pages

- **[Next Steps](Next-Steps)**: what's left to do, in order. Start here.
- **[Changelog](Changelog)**: what changed and when.
- **[Managing Products](Managing-Products)**: daily use of the sheet (prices, stock, new products). For staff.
- **[Going Live](Going-Live)**: GitHub Pages, moving the domain off Shopify, Google Search Console.
- **[Tracking Setup](Tracking-Setup)**: Google Tag Manager, GA4 and Google Ads conversions.
- **[Developer Guide](Developer-Guide)**: how the code works and where to change things.
- **[Troubleshooting](Troubleshooting)**

## How it works in one paragraph

Every hour (and on every code change) a GitHub Action reads the Google Sheet and generates the whole site as static pages, one per product and collection, at the same addresses the Shopify store used. GitHub Pages hosts them. When a visitor opens a page, it also re-reads the sheet, so price and stock changes show immediately. Every "Order" button opens WhatsApp with the product, weight, quantity and price filled in.
