# Troubleshooting

| Problem | Check |
|---|---|
| A sheet change doesn't show on the site | Reload the page (prices and stock update on load). For new or removed products, wait for the hourly rebuild or run **Actions → Build and deploy site → Run workflow**. |
| Nothing from the sheet updates any more | The sheet's sharing must be *Anyone with the link: Viewer*, the column headings must be unchanged, and the original **Products** tab must still exist (a new or copied tab has a different ID). |
| A product disappeared | Its rows need a **Product** name and a **Price** (numbers only). |
| A product's photo is missing | The **Images** filename must match a file in the `images/` folder exactly (case matters), or be a full `https://` link. |
| Hourly rebuilds stopped | GitHub pauses schedules after 60 days without commits. Run the workflow manually or push any change. |
| A deploy failed (red cross in Actions) | Open the run to read the error. If it's in "Deploy", check **Settings → Pages → Source** is *GitHub Actions*. |
| Prices on the site differ from the sheet | The page shows the prices from the last build until the sheet loads; if Google can't be reached it keeps those. Reload, or run the workflow. |
| Links between pages don't work on your computer | Don't open the HTML files directly; run `npm start` and use http://localhost:3000. |
| The domain shows Shopify or an error | See [Going Live](Going-Live): check the GoDaddy records with `dig`, and **Settings → Pages** for the DNS check. |
| Email stopped working after the DNS change | The MX and TXT records in GoDaddy must stay exactly as in the table in [Going Live](Going-Live). |
| No conversions in GA4 or Ads | Tags must be **published** in Tag Manager. Test with Preview; see [Tracking Setup](Tracking-Setup). |
