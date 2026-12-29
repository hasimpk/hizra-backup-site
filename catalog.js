// Shared by build.js (Node, generates the static pages) and app.js (browser, live price/stock refresh).
// Data source: the "Hizra Products" Google Sheet, one row per weight; rows with the same Product name form one product.

const SITE = "https://hizradates.com";
const WA = "919207341010";
const SHEET_CSV = "https://docs.google.com/spreadsheets/d/1D9HhzVxjiJ82UMi_EDiXs-TU5LBqIII2JowdDmW_H6o/export?format=csv&gid=538453171";

// Same handles as the old Shopify collections, so existing links and search results keep working.
const COLLECTIONS = [
  { handle: "dates", name: "Dates", img: "col-dates.jpg", match: p => p.tags.includes("dates") },
  { handle: "dry-fruits", name: "Dry Fruits", img: "col-dry-fruits.jpg", match: p => p.type === "Dry Fruits" },
  { handle: "nuts", name: "Nuts", img: "col-nuts.jpg", match: p => p.type === "Nuts" },
  { handle: "seeds", name: "Seeds", img: "col-seeds.jpg", match: p => p.type === "Seeds" },
  { handle: "spices", name: "Spices", img: "col-spices.jpg", match: p => p.type === "Spices" },
  { handle: "premium-collection", name: "Premium Collection", img: "col-premium.jpg", match: p => p.tags.includes("premium") },
];

function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = s => { const n = parseFloat(String(s).replace(/[^\d.]/g, "")); return isNaN(n) ? null : n; };

function toProducts(csvText) {
  const [head = [], ...rows] = parseCSV(csvText);
  const col = name => head.findIndex(h => h.trim().toLowerCase() === name);
  const C = Object.fromEntries(["product", "weight", "price", "old price", "in stock", "category", "tags",
    "handle", "sku", "images", "description"].map(k => [k, col(k)]));
  const get = (r, k) => (C[k] < 0 ? "" : (r[C[k]] || "").trim());
  const byName = new Map();
  for (const r of rows) {
    const title = get(r, "product"), price = num(get(r, "price"));
    if (!title || price === null) continue; // blank or unpriced rows are ignored
    let p = byName.get(title);
    if (!p) byName.set(title, p = { title, handle: "", type: "", tags: [], images: [], desc: "", variants: [] });
    // product-level fields: first non-empty value wins
    p.handle ||= slug(get(r, "handle"));
    p.type ||= get(r, "category");
    if (!p.tags.length) p.tags = get(r, "tags").split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
    if (!p.images.length) p.images = get(r, "images").split(",").map(s => s.trim()).filter(Boolean);
    p.desc ||= get(r, "description");
    p.variants.push({
      name: get(r, "weight"), price, compare: num(get(r, "old price")), sku: get(r, "sku"),
      inStock: get(r, "in stock").toUpperCase() !== "FALSE",
    });
  }
  const list = [...byName.values()];
  for (const p of list) { p.handle ||= slug(p.title); p.type ||= "Other"; }
  return list;
}

// ---- rendering (r = relative path prefix back to the site root: "" or "../") ----
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inr = n => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const img = (src, r) => (/^https?:\/\//.test(src) ? src : r + "images/" + src);
const priceHTML = v => inr(v.price) + (v.compare > v.price ? ` <s>${inr(v.compare)}</s>` : "");
const inStock = p => p.variants.filter(v => v.inStock);
const cheapest = p => { const a = inStock(p); return (a.length ? a : p.variants).reduce((x, y) => (y.price < x.price ? y : x)); };

function descHTML(t) {
  let out = "", ul = false;
  for (const l of t.split("\n")) {
    const li = /^[•*-]\s*/.test(l);
    if (li !== ul) out += li ? "<ul>" : "</ul>";
    ul = li;
    out += li ? `<li>${esc(l.replace(/^[•*-]\s*/, ""))}</li>` : /:$/.test(l) ? `<p><strong>${esc(l)}</strong></p>` : `<p>${esc(l)}</p>`;
  }
  return out + (ul ? "</ul>" : "");
}

const WA_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.7 2.2 13.9 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zM20.5 3.5C18.2 1.2 15.2 0 12 0 5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.5-8.4z"/></svg>`;

const shipping = "Shipping charges will apply.";
const subtotal = lines => lines.reduce((sum, { v, qty }) => sum + v.price * qty, 0);

function waHref(lines, note = "") {
  const items = lines.map(({ p, v, qty }) => [
    `*${p.title}*`, v.name && `Weight: ${v.name}`, `Quantity: ${qty}`,
    `Price: ${inr(v.price)} × ${qty} = ${inr(v.price * qty)}`, v.sku && `SKU: ${v.sku}`,
    `\n${SITE}/products/${p.handle}`
  ].filter(Boolean).join("\n"));
  const msg = ["Hello! I'd like to place an order.", ...items,
    `*Subtotal: ${inr(subtotal(lines))}*\n${shipping} Please confirm the total including shipping.`];
  if (note.trim()) msg.push(`Special instructions: ${note.trim()}`);
  return `https://wa.me/${WA}?text=${encodeURIComponent(msg.join("\n\n"))}`;
}

function purchaseHTML(p, v, qty, card = false) {
  const style = card ? "buy" : "order";
  if (!v.inStock) return `<span class="${style}" aria-disabled="true">Out of stock</span>`;
  return `<button type="button" class="add-cart" data-h="${p.handle}" data-weight="${esc(v.name)}" data-qty="${qty}">Add to cart</button>
    <a class="${style}" href="${waHref([{ p, v, qty }])}" ${trackAttrs(p, v, qty)} target="_blank" rel="noopener">${WA_ICON}${card ? "Order now" : "Order on WhatsApp"}</a>
    <small class="shipping">${shipping}</small>`;
}

const trackAttrs = (p, v, qty) =>
  `data-item="${esc(p.title)}" data-variant="${esc(v.name)}" data-price="${v.price}" data-qty="${qty}"`;

const pctOff = v => (v.compare > v.price ? Math.round((1 - v.price / v.compare) * 100) : 0);

// product card with its own weight picker and order button, so customers can order straight from a listing.
// vi = selected weight; defaults to the cheapest in-stock one (lowest entry price).
function cardHTML(p, r, vi = p.variants.indexOf(cheapest(p))) {
  const v = p.variants[vi], off = pctOff(v), soldOut = !inStock(p).length, url = `${r}products/${p.handle}`;
  return `<div class="card${soldOut ? " oos" : ""}" data-h="${p.handle}">
    <a class="card-img" href="${url}" tabindex="-1"><img src="${esc(img(p.images[0] || "", r) || r + "favicon.png")}" alt="${esc(p.title)}" loading="lazy" width="300" height="300">${
      soldOut ? `<span class="tag">Out of stock</span>` : off ? `<span class="tag">${off}% OFF</span>` : ""}</a>
    <div class="card-body">
      <h3><a href="${url}">${esc(p.title)}</a></h3>
      <div class="wts">${v.name ? p.variants.map((w, i) =>
        `<button type="button" class="${w.inStock ? "" : "oos"}" data-v="${i}" aria-pressed="${i === vi}">${esc(w.name)}</button>`).join("") : ""}</div>
      <div class="price">${priceHTML(v)}</div>
      ${purchaseHTML(p, v, 1, true)}
    </div>
  </div>`;
}

// weight chips + price + order button for the product page; vi = selected variant, qty = quantity
function buyHTML(p, vi, qty) {
  const v = p.variants[vi], off = pctOff(v);
  return `<div class="price" style="font-size:22px">${priceHTML(v)}${off ? ` <span class="save">${off}% OFF</span>` : ""}</div>
    ${p.variants.length > 1 || v.name ? `<div class="label">Weight</div><div class="opts">${p.variants.map((w, i) =>
      `<button class="chip${w.inStock ? "" : " oos"}" data-v="${i}" aria-pressed="${i === vi}">${esc(w.name)}</button>`).join("")}</div>` : ""}
    <div class="label">Quantity</div>
    <div class="qty"><button data-q="-1" aria-label="Less">−</button><output>${qty}</output><button data-q="1" aria-label="More">+</button></div>
    ${purchaseHTML(p, v, qty)}`;
}

const firstInStock = p => Math.max(0, p.variants.findIndex(v => v.inStock));

if (typeof module !== "undefined") {
  module.exports = { shipping, SITE, WA, SHEET_CSV, COLLECTIONS, parseCSV, toProducts, esc, inr, img, descHTML, cardHTML, buyHTML, cheapest, firstInStock, WA_ICON };
  // self-check: node catalog.js [products.csv]
  if (require.main === module) {
    const assert = require("assert");
    assert.deepStrictEqual(parseCSV('a,"b ""q"", c",\r\n"x\ny",2\n'), [["a", 'b "q", c', ""], ["x\ny", "2"]]);
    const t = toProducts('Product,Weight,Price,In stock,Images\nA,1 Kg,"₹1,160",TRUE,a.jpg\nA,500 g,580,FALSE,\nB,,90,,https://x/y.png\n,,,,\n');
    assert.strictEqual(t.length, 2);
    assert.deepStrictEqual(t[0].variants.map(v => [v.price, v.inStock]), [[1160, true], [580, false]]);
    assert.deepStrictEqual([img(t[0].images[0], "../"), img(t[1].images[0], ""), t[1].handle], ["../images/a.jpg", "https://x/y.png", "b"]);
    assert.strictEqual(firstInStock({ variants: [{ inStock: false }, { inStock: true }] }), 1);
    assert.match(buyHTML(t[0], 1, 2), /aria-disabled="true">Out of stock/);
    const d = toProducts("Product,Weight,Price,Old price,In stock\nD,1 Kg,800,1000,TRUE\nD,250 g,250,300,TRUE\nE,100 g,50,,FALSE\n");
    assert.match(cardHTML(d[0], ""), /data-v="1" aria-pressed="true">250 g/); // cheapest in stock preselected
    assert.match(cardHTML(d[0], ""), /17% OFF/);
    assert.match(cardHTML(d[0], "", 0), /20% OFF[\s\S]*Weight%3A%201%20Kg/);
    assert.match(cardHTML(d[1], ""), /class="card oos"[\s\S]*>Out of stock<\/span>[\s\S]*aria-disabled="true">Out of stock/);
    assert.match(decodeURIComponent(buyHTML(t[0], 0, 2)), /Weight: 1 Kg\nQuantity: 2\nPrice: ₹1,160 × 2 = ₹2,320\n\nhttps:\/\/hizradates.com\/products\/a/);
    assert.strictEqual(descHTML("Hi\nWhy:\n• x\n• <y>"), "<p>Hi</p><p><strong>Why:</strong></p><ul><li>x</li><li>&lt;y&gt;</li></ul>");
    const message = new URL(waHref(t.map(p => ({ p, v: p.variants[0], qty: 2 })))).searchParams.get("text");
    assert.match(message, /Hello!.*[\s\S]*\*A\*[\s\S]*\*B\*[\s\S]*Subtotal: ₹2,500/);
    assert.ok(message.includes(shipping));
    assert.ok(!buyHTML(t[0], 1, 2).includes("add-cart"));
    if (process.argv[2]) {
      const P = toProducts(require("fs").readFileSync(process.argv[2], "utf8"));
      console.log(P.length, "products,", P.reduce((n, p) => n + p.variants.length, 0), "variants");
    }
    console.log("ok");
  }
}
