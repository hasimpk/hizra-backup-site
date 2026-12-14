# Tracking setup

Every page loads Google Tag Manager container **`GTM-NQ82ZW87`**. The site sends one custom event, **`whatsapp_click`**, whenever someone clicks any WhatsApp link. That click is the site's conversion: there's no checkout.

Nothing is reported anywhere until tags are set up and published in Tag Manager, as below.

## What the event contains

| Data layer field | Example | Sent for |
|---|---|---|
| `event` | `whatsapp_click` | Every WhatsApp click |
| `placement` | `product_page`, `product_grid`, `home_shelf`, `hero`, `floating_button`, `other` | Every WhatsApp click |
| `item_name` | `Ajwa Dates` | Order buttons |
| `item_variant` | `1 Kg` | Order buttons |
| `price` | `1160` | Order buttons |
| `quantity` | `2` | Order buttons |
| `value` | `2320` | Order buttons (price × quantity) |
| `currency` | `INR` | Order buttons |

## 1. Variables

[tagmanager.google.com](https://tagmanager.google.com) → container GTM-NQ82ZW87 → **Variables → User-Defined Variables → New → Data Layer Variable**. Create one for each field, named like this:

| Variable name | Data Layer Variable Name |
|---|---|
| DLV - placement | `placement` |
| DLV - item_name | `item_name` |
| DLV - item_variant | `item_variant` |
| DLV - quantity | `quantity` |
| DLV - value | `value` |
| DLV - currency | `currency` |

## 2. Trigger

**Triggers → New → Custom Event**. Event name: `whatsapp_click`. *This trigger fires on: All Custom Events*. Name it **WhatsApp click**.

## 3. Google Analytics 4

1. **Tags → New → Google Tag**. Tag ID: your GA4 measurement ID (`G-…`, from GA4 → Admin → Data streams). Trigger: **Initialization - All Pages**. Name it **GA4 config**.
2. **Tags → New → Google Analytics: GA4 Event**.
   - Measurement ID: same `G-…`.
   - Event name: `generate_lead` (GA4's standard name for a lead).
   - Event parameters: `value` → `{{DLV - value}}`, `currency` → `{{DLV - currency}}`, `item_name` → `{{DLV - item_name}}`, `item_variant` → `{{DLV - item_variant}}`, `quantity` → `{{DLV - quantity}}`, `placement` → `{{DLV - placement}}`.
   - Trigger: **WhatsApp click**. Name it **GA4 - WhatsApp lead**.
3. In GA4 → **Admin → Events** (after the first events arrive) → mark `generate_lead` as a **key event**.
4. To see `placement` and `item_name` in GA4 reports: **Admin → Custom definitions → Create custom dimension** (scope: Event) for each.

## 4. Google Ads (only if you run ads)

1. In Google Ads → **Goals → Conversions → New conversion action → Website**, set it up manually; copy the **Conversion ID** and **Conversion label**.
2. In Tag Manager: **Tags → New → Google Ads Conversion Tracking**. Paste ID and label, Conversion value `{{DLV - value}}`, Currency code `{{DLV - currency}}`. Trigger: **WhatsApp click**.
3. Add a **Conversion Linker** tag with trigger **All Pages** if Tag Manager suggests it.

## 5. Test and publish

1. Click **Preview** in Tag Manager, enter the site address, and click a few order buttons. In the Tag Assistant window each click should show a `whatsapp_click` event with your tags fired.
2. Click **Submit → Publish**. Note what you changed in the [Changelog](Changelog).

Without preview, you can also check in the browser: open the site, press F12 → Console, click an order button, then type `dataLayer.filter(e => e.event === "whatsapp_click")`.

## Limits

A `whatsapp_click` means someone opened WhatsApp with an order, not that they sent it or paid. Compare with the orders you actually receive on WhatsApp to see how many clicks turn into sales.
