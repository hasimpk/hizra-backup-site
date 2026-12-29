// Builds the static, indexable site into dist/ from the Google Sheet (falls back to products.csv).
// Usage: node build.js        Preview: npx serve dist
// URLs match the old Shopify store (/products/<handle>, /collections/<handle>, /pages/...) so search rankings carry over.
const fs = require("fs");
const path = require("path");
const C = require("./catalog.js");
const { SITE, WA, COLLECTIONS, esc, img, descHTML, cardHTML, buyHTML, cheapest, firstInStock, WA_ICON } = C;

const SRC = __dirname, OUT = path.join(__dirname, "dist");
const BRAND = "Hizra Dates & Nuts";
const GTM_ID = "GTM-NQ82ZW87"; // Google Tag Manager container

async function loadCSV() {
  try {
    const res = await fetch(C.SHEET_CSV, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    if (!C.toProducts(text).length) throw new Error("sheet has no products");
    fs.writeFileSync(path.join(SRC, "products.csv"), text); // keep the fallback copy current
    console.log("data: Google Sheet");
    return text;
  } catch (e) {
    console.warn("data: products.csv (sheet unavailable: " + e.message + ")");
    return fs.readFileSync(path.join(SRC, "products.csv"), "utf8");
  }
}

const plain = t => t.replace(/^[•*-]\s*/gm, "").replace(/\s+/g, " ").trim();
const clip = (t, n = 155) => (t.length > n ? t.slice(0, t.lastIndexOf(" ", n - 1)) + "…" : t);
const ld = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

function layout({ r, path: urlPath, title, desc, image = "images/home/hero-web.jpg", type = "website", head = "", body }) {
  const url = SITE + urlPath;
  const ogImage = /^https?:/.test(image) ? image : SITE + "/" + image;
  return `<!DOCTYPE html>
<html lang="en-IN" data-root="${r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script async src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}site.css">
${head}
</head>
<body>
<header><div class="bar">
  <a href="${r || "./"}"><img src="${r}logo.png" alt="${BRAND}" width="118" height="44"></a>
  <button id="cart-open" aria-haspopup="dialog" aria-controls="cart" hidden>Cart <span id="count" aria-live="polite" aria-atomic="true">0</span></button>
</div></header>
<dialog id="cart" aria-labelledby="cart-title">
  <div class="cart-row cart-heading">
    <h2 id="cart-title">Cart <span id="cart-count">0</span></h2>
    <button id="close-cart" aria-label="Close cart" autofocus>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.7"/></svg>
    </button>
  </div>
  <div id="lines"></div>
  <div class="cart-bottom">
    <details id="instructions">
      <summary>Special instructions</summary>
      <textarea id="order-note" rows="3" aria-label="Special instructions" placeholder="Add a note to your order"></textarea>
    </details>
    <div id="summary" aria-live="polite"></div>
  </div>
</dialog>
${body}
<a class="fab" href="https://wa.me/${WA}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
  <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.7 2.2 13.9 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zM20.5 3.5C18.2 1.2 15.2 0 12 0 5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.5-8.4z"/></svg>
</a>
<footer>
  <nav><a href="${r}collections/all">Shop all</a>${COLLECTIONS.map(c => `<a href="${r}collections/${c.handle}">${c.name}</a>`).join("")}<a href="${r}pages/about-hizra-dates-nuts">About</a><a href="${r}pages/contact">Contact</a></nav>
  © ${BRAND} · Orders &amp; enquiries on <a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a>
</footer>
<script src="${r}catalog.js"></script>
<script src="${r}products.js"></script>
<script src="${r}app.js"></script>
</body>
</html>
`;
}

// collection chips + search + product grid, shared by the home page and collection pages
function listing(r, products, current, heading, tag = "h2") {
  return `<${tag}>${esc(heading)}</${tag}>
  <nav class="tools">
    <div class="chips">${[{ handle: "all", name: "All" }, ...COLLECTIONS].map(c =>
      `<a class="chip" href="${r}collections/${c.handle}"${c.handle === current ? ' aria-current="page"' : ""}>${c.name}</a>`).join("")}</div>
    <input type="search" id="q" placeholder="Search products…" aria-label="Search products">
  </nav>
  <div class="grid" id="grid">${products.map(p => cardHTML(p, r)).join("")}</div>
  <p class="empty" id="empty" hidden>No products match.</p>`;
}

// home page product shelves, in this order; "Others" = everything not in the shelves above it
function shelves(products) {
  const col = h => COLLECTIONS.find(c => c.handle === h);
  const main = ["dates", "nuts", "premium-collection"].map(col);
  const rows = [
    ...main.map(c => ({ name: c.name, href: `collections/${c.handle}`, list: products.filter(c.match) })),
    { name: "Others", href: "collections/all", list: products.filter(p => !main.some(c => c.match(p))) },
  ];
  return rows.filter(s => s.list.length).map(s => `<section class="shelf"><div class="wrap">
  <div class="shelf-head"><h2>${s.name}</h2>
    <div class="shelf-nav"><button type="button" data-dir="-1" aria-label="Previous">‹</button><button type="button" data-dir="1" aria-label="Next">›</button>
    <a href="${s.href}">View all</a></div></div>
  <div class="row">${s.list.map(p => cardHTML(p, "")).join("")}</div>
</div></section>`).join("\n");
}

const pages = []; // [urlPath, file, html, images[]]
const add = (urlPath, file, html, images = []) => pages.push([urlPath, file, html, images]);

const CHECK = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

function build(products) {
  // biggest real discount on an in-stock weight, for the hero offer line
  const maxOff = Math.max(0, ...products.flatMap(p => p.variants.filter(v => v.inStock && v.compare > v.price)
    .map(v => Math.round((1 - v.price / v.compare) * 100))));
  // home
  const r0 = "";
  add("/", "index.html", layout({
    r: r0, path: "/", title: `Premium Dates & Nuts Online in India | ${BRAND}`,
    desc: "Premium dates, nuts, dry fruits, seeds and spices from Hizra. Carefully selected, freshly packed and delivered across India. Order on WhatsApp.",
    head: ld({
      "@context": "https://schema.org", "@type": "Organization", name: BRAND, url: SITE + "/", logo: SITE + "/logo.png",
      email: "support@hizradates.com", contactPoint: { "@type": "ContactPoint", telephone: "+91-9207341010", contactType: "customer service" },
    }),
    body: `<section class="hero">
  <picture>
    <source media="(max-width:749px)" srcset="images/home/hero-mob.jpg">
    <img src="images/home/hero-web.jpg" alt="Bowls of dates, almonds, cashews, pistachios and apricots" fetchpriority="high">
  </picture>
  <div class="wrap">
    ${maxOff ? `<span class="eyebrow">Up to ${maxOff}% OFF on dates, nuts &amp; dry fruits</span>` : ""}
    <h1>Premium Dates, Nuts &amp; Dry Fruits</h1>
    <p>Carefully selected. Freshly packed. Order in a minute on WhatsApp, delivered to your door. ${C.shipping}</p>
    <div class="cta">
      <a class="btn" href="#products">Shop now</a>
      <a class="btn btn-wa" href="https://wa.me/${WA}?text=${encodeURIComponent("Hello! I'd like to place an order. " + C.shipping)}" target="_blank" rel="noopener">${WA_ICON}Order on WhatsApp</a>
    </div>
    <ul class="trust">
      <li>${CHECK}Customer recommended</li>
      <li>${CHECK}Delivered across India</li>
      <li>${CHECK}Freshly packed</li>
    </ul>
  </div>
</section>
<section class="cols-sec"><div class="wrap">
  <h2>Shop by collection</h2>
  <img class="deco" src="images/home/collection-deco.png" alt="">
  <div class="cols">${COLLECTIONS.map(c =>
    `<a class="col" href="collections/${c.handle}"><img src="images/home/${c.img}" alt="${c.name}" loading="lazy" width="300" height="300"><span>${c.name}</span></a>`).join("")}</div>
</div></section>
${shelves(products)}
<main id="products">${listing(r0, products, "all", "All products")}</main>
<section class="why"><div class="wrap">
  <h2>Why Choose Hizra Dates &amp; Nuts?</h2>
  <ul>
    <li class="center" aria-hidden="true"><img src="images/home/why-center.jpg" alt=""></li>
    <li><img src="images/home/why-1.png" alt=""><h3>Carefully Selected</h3><p>We choose products with quality in mind.</p></li>
    <li><img src="images/home/why-2.png" alt=""><h3>Reliable Delivery</h3><p>Delivered safely to you.</p></li>
    <li><img src="images/home/why-3.png" alt=""><h3>Packed Fresh</h3><p>Carefully packed for every order.</p></li>
    <li><img src="images/home/why-4.png" alt=""><h3>Customer Loved</h3><p>Recommended by our customers.</p></li>
  </ul>
</div></section>`,
  }));

  // collections
  const r1 = "../";
  for (const c of [{ handle: "all", name: "All Products", match: () => true }, ...COLLECTIONS]) {
    const list = products.filter(c.match);
    add(`/collections/${c.handle}`, `collections/${c.handle}.html`, layout({
      r: r1, path: `/collections/${c.handle}`, title: `${c.name} – ${BRAND}`,
      desc: `Shop ${c.name.toLowerCase()} from ${BRAND}: ${list.slice(0, 6).map(p => p.title).join(", ")}${list.length > 6 ? " and more" : ""}. Order on WhatsApp.`,
      image: c.img ? "images/home/" + c.img : undefined,
      body: `<main><div class="crumbs"><a href="${r1}">Home</a> / ${esc(c.name)}</div>${listing(r1, list, c.handle, c.name, "h1")}</main>`,
    }));
  }

  // products
  for (const p of products) {
    const url = `${SITE}/products/${p.handle}`;
    const images = p.images.map(i => img(i, SITE + "/"));
    const col = COLLECTIONS.find(c => c.match(p));
    const v = cheapest(p);
    add(`/products/${p.handle}`, `products/${p.handle}.html`, layout({
      r: r1, path: `/products/${p.handle}`, type: "product", title: `${p.title} – ${BRAND}`,
      desc: clip(plain(p.desc) || `${p.title} from ${BRAND}. Order on WhatsApp.`), image: images[0],
      head: ld({
        "@context": "https://schema.org", "@type": "Product", name: p.title, url, image: images,
        description: plain(p.desc), sku: v.sku || undefined, brand: { "@type": "Brand", name: "Hizra" },
        offers: p.variants.map(w => ({
          "@type": "Offer", name: w.name || p.title, price: w.price, priceCurrency: "INR", url, sku: w.sku || undefined,
          availability: "https://schema.org/" + (w.inStock ? "InStock" : "OutOfStock"),
        })),
      }) + `\n<script type="application/json" id="pdata">${JSON.stringify(p).replace(/</g, "\\u003c")}</script>`,
      body: `<main>
  <div class="crumbs"><a href="${r1}">Home</a> / ${col ? `<a href="${r1}collections/${col.handle}">${col.name}</a> / ` : ""}${esc(p.title)}</div>
  <div class="pd">
    <div class="gallery"><img id="main" src="${esc(img(p.images[0] || "", r1) || r1 + "favicon.png")}" alt="${esc(p.title)}" width="600" height="600">
      ${p.images.length > 1 ? `<div class="thumbs">${p.images.map(i => `<img src="${esc(img(i, r1))}" alt="">`).join("")}</div>` : ""}</div>
    <div class="info">
      <h1>${esc(p.title)}</h1>
      <div id="buy">${buyHTML(p, firstInStock(p), 1)}</div>
      <div class="desc">${descHTML(p.desc)}</div>
    </div>
  </div>
</main>`,
    }), images);
  }

  // content pages (text from the old Shopify pages)
  add("/pages/about-hizra-dates-nuts", "pages/about-hizra-dates-nuts.html", layout({
    r: r1, path: "/pages/about-hizra-dates-nuts", title: `About ${BRAND}`,
    desc: "Hizra sources premium dates and nuts, from Medjool and Majdool dates to walnuts, figs and almonds, delivered across India.",
    body: `<main class="page">
  <h1>Premium Dates &amp; Nuts, Delivered Across India</h1>
  <p>At Hizra, we believe that what you eat should be as pure as your intentions. We source only the finest dates and nuts — from the legendary Medjool and Majdool varieties to hand-picked walnuts, figs, and almonds — so every bite reflects the quality you deserve.</p>
  <h2>Why Hizra?</h2>
  <p>We are selective about sourcing. Every product in our range is chosen for its freshness, size, and flavour — and held to a standard that mass-market brands simply don't offer. Whether you're buying for daily nutrition or gifting for Eid, Diwali, or a wedding, Hizra products are presented and packed to impress.</p>
  <h2>Our Promise</h2>
  <p>We stand behind every order. If you're not satisfied with the quality of your purchase, reach out to us and we'll make it right. Your trust means everything to us.</p>
  <p>For bulk orders, corporate gifting, or any questions, contact us at <a href="mailto:support@hizradates.com">support@hizradates.com</a> or on <a href="https://wa.me/${WA}">WhatsApp</a>.</p>
</main>`,
  }));
  add("/pages/contact", "pages/contact.html", layout({
    r: r1, path: "/pages/contact", title: `Contact – ${BRAND}`,
    desc: "Questions about our dates, dry fruits and nuts, or help with an order? Reach Hizra on WhatsApp +91 9207341010 or support@hizradates.com.",
    body: `<main class="page">
  <h1>Contact</h1>
  <p>At Hizra Dates &amp; Nuts, we're committed to bringing you premium-quality dates, dry fruits, and nuts with exceptional service. If you have any questions about our products, need assistance with an order, or would like to share your feedback, we're here to help.</p>
  <p>WhatsApp: <a href="https://wa.me/${WA}">+91 9207341010</a><br>Email: <a href="mailto:support@hizradates.com">support@hizradates.com</a></p>
</main>`,
  }));

  // 404 (GitHub Pages serves it for any missing path, so links are root-absolute)
  pages.push([null, "404.html", layout({
    r: "/", path: "/404", title: `Page not found – ${BRAND}`, desc: "This page doesn't exist.",
    body: `<main class="page"><h1>Page not found</h1><p>This page doesn't exist anymore. <a href="/collections/all">Browse all products</a> or message us on <a href="https://wa.me/${WA}">WhatsApp</a>.</p></main>`,
  }).replace("<head>", '<head>\n<meta name="robots" content="noindex">'), []]);
}

async function main() {
  const csv = await loadCSV();
  const products = C.toProducts(csv);
  build(products);

  fs.rmSync(OUT, { recursive: true, force: true });
  for (const f of ["images", "logo.png", "favicon.png", "site.css", "catalog.js", "app.js"])
    fs.cpSync(path.join(SRC, f), path.join(OUT, f), { recursive: true });
  // Share the built catalog across pages so the cart also works when the sheet is offline.
  const snapshot = products.map(({ title, handle, images, variants }) => ({ title, handle, images, variants }));
  fs.writeFileSync(path.join(OUT, "products.js"), `const snapshot = ${JSON.stringify(snapshot)};\n`);
  fs.writeFileSync(path.join(OUT, "products.csv"), csv);
  for (const [, file, html] of pages) {
    fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
    fs.writeFileSync(path.join(OUT, file), html);
  }

  const urls = pages.filter(([u]) => u).map(([u, , , imgs]) =>
    `  <url><loc>${SITE}${u}</loc>${imgs.map(i => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join("")}</url>`);
  fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`);
  fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`${products.length} products, ${urls.length} URLs in sitemap -> dist/`);
}

main().catch(e => { console.error(e); process.exit(1); });
