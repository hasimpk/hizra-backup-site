# Going live: moving hizradates.com off Shopify

The new site is hosted on **GitHub Pages**. The domain **hizradates.com** is registered at **GoDaddy**, which also runs its DNS and the support@hizradates.com mailbox. Shopify only receives the website traffic today, through two DNS records. Switching means changing those two records. **Email is not affected.**

## Before you start

- GitHub Pages is on and the preview works at https://hasimpk.github.io/hizra-backup-site/ (see [Next Steps](Next-Steps), step 1).
- Keep Shopify running until the new site works on the domain.

## 1. Add the domain in GitHub

1. Repo → **Settings → Pages → Custom domain** → enter `hizradates.com` → **Save**.
2. GitHub shows a DNS check that fails for now. That's expected until step 2.

## 2. Change the DNS at GoDaddy

GoDaddy → **My Products → hizradates.com → DNS**.

Current records (as of 2026-12-14):

| Type | Name | Value now | Change to |
|---|---|---|---|
| A | `@` | `23.227.38.32` (Shopify) | **Delete**, then add the four A records below |
| CNAME | `www` | `shops.myshopify.com` | `hasimpk.github.io` |
| MX | `@` | `smtp.secureserver.net`, `mailstore1.secureserver.net` | **Leave as is** (email) |
| TXT | `@` | `v=spf1 include:secureserver.net -all` | **Leave as is** (email) |
| TXT | `@` | `google-site-verification=…` | **Leave as is** (Search Console) |

New A records for `@` (one record each):

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

Optional IPv6 (AAAA records for `@`): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.

## 3. Wait and check

DNS changes usually take minutes, sometimes up to a few hours. Check from a terminal:

```sh
dig +short A hizradates.com       # should list the four 185.199.x.153 addresses
dig +short CNAME www.hizradates.com   # should show hasimpk.github.io.
```

Then:
1. Back in **Settings → Pages**, the DNS check turns green.
2. When the option appears (can take up to an hour), tick **Enforce HTTPS**.
3. Open https://hizradates.com, https://www.hizradates.com and a few old addresses such as https://hizradates.com/products/ajwa-dates and https://hizradates.com/collections/dates. All should show the new site.
4. Send a test email to support@hizradates.com to confirm email still works.

## 4. Google Search Console

The domain is already verified (the `google-site-verification` TXT record).

1. Open [Search Console](https://search.google.com/search-console) → the hizradates.com property.
2. **Sitemaps** → remove the old Shopify sitemaps if listed → add `sitemap.xml` → **Submit**.
3. **URL Inspection** → enter `https://hizradates.com/` → **Request indexing**. Repeat for 2–3 key product pages.

Product, collection and page addresses are the same as on Shopify, so rankings should carry over. `/blogs/news` and `/collections/gift-boxs` no longer exist and will drop out of Google over a few weeks.

## 5. Then close Shopify

See [Next Steps](Next-Steps), step 4.

## Rolling back

If something goes wrong, put the old records back in GoDaddy: A `@` → `23.227.38.32`, CNAME `www` → `shops.myshopify.com`. As long as the Shopify store is still open, it serves the domain again within minutes to hours.
