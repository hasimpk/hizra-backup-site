# Next steps

Work through these in order. Tick items off (edit this page, change `[ ]` to `[x]`) and record them in the [Changelog](Changelog).

## 1. Get the new site running on GitHub (no effect on the live Shopify site)

- [ ] **Turn on GitHub Pages.** Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- [ ] **Run the first deploy.** **Actions → Build and deploy site → Run workflow**. Wait for the green tick (about 1 minute).
- [ ] **Check the preview** at https://hasimpk.github.io/hizra-backup-site/ : home page, a product page, an order button (opens WhatsApp with the right product), a collection page.
- [ ] **Give staff access to the sheet.** In the sheet: **Share** → add each person as **Editor**. Keep *General access* as *Anyone with the link: Viewer* (the site needs it).
- [ ] **Delete the empty duplicate sheet.** Drive has two files called "Hizra Products". Keep the one linked on [Home](Home) and delete the empty one.

## 2. Set up tracking

- [ ] Follow [Tracking Setup](Tracking-Setup) to add GA4 (and Google Ads if you run ads) in Tag Manager, then **Submit** the container.

## 3. Move hizradates.com from Shopify to the new site

Follow [Going Live](Going-Live). In short:
- [ ] Add `hizradates.com` as the custom domain in GitHub Pages.
- [ ] In GoDaddy DNS, change **only** the `@` A record and the `www` CNAME. Leave the email (MX) and TXT records alone.
- [ ] Wait for GitHub to issue HTTPS, tick **Enforce HTTPS**, test the site on the real domain.
- [ ] Submit the sitemap in Google Search Console.

## 4. Close the Shopify store (only after step 3 works for a few days)

- [ ] Export anything you want to keep from Shopify: customers (Customers → Export), orders (Orders → Export), and the latest products CSV.
- [ ] Cancel any paid Shopify apps, then pause or close the store (Settings → Plan).
- [ ] In Shopify **Settings → Domains**, remove hizradates.com so Shopify stops claiming it. (The domain itself is at GoDaddy, so nothing needs transferring.)

## 5. Keep an eye on

- [ ] **Google Search Console, 2–4 weeks after the switch:** *Pages* report. Product pages should stay indexed; `/blogs/news` and `/collections/gift-boxs` will drop out (expected).
- [ ] **Hourly rebuilds:** GitHub pauses scheduled workflows after 60 days without commits. Run the workflow by hand or push any change to resume.
- [ ] **Domain renewal:** hizradates.com expires **2027-07-24** at GoDaddy. Turn on auto-renew.

## Ideas for later (not started)

- A basket, so customers can send several products in one WhatsApp message.
- Hide the floating WhatsApp button on listing pages on mobile (it can cover an Order button).
- A Gift Boxes collection again, when there are gift box products in the sheet.
- Convert product photos to WebP for faster pages.
- Customer reviews or testimonials on product pages.
- Link the site from a Google Business Profile.
