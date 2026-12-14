// Browser side. Pages arrive fully rendered (for search engines); this adds search, the weight/qty picker,
// and refreshes prices and stock from the live Google Sheet so they're current between rebuilds.
const $ = s => document.querySelector(s);
const R = document.documentElement.dataset.root || "";
window.dataLayer = window.dataLayer || [];

// Conversion tracking for Google Tag Manager: every WhatsApp link click pushes "whatsapp_click".
// Order buttons add the product; placement says where on the site the click happened.
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="https://wa.me/"]');
  if (!a) return;
  const d = a.dataset, price = +d.price || undefined, qty = +d.qty || undefined;
  dataLayer.push({
    event: "whatsapp_click",
    placement: a.closest(".card") ? (a.closest(".shelf") ? "home_shelf" : "product_grid")
      : a.classList.contains("order") ? "product_page" : a.classList.contains("btn-wa") ? "hero"
      : a.classList.contains("fab") ? "floating_button" : "other",
    item_name: d.item, item_variant: d.variant || undefined, price, quantity: qty,
    value: price && qty ? price * qty : undefined, currency: price ? "INR" : undefined,
  });
});

const live = fetch(SHEET_CSV, { cache: "no-store" })
  .then(r => (r.ok ? r.text() : Promise.reject(r.status)))
  .then(toProducts).then(l => (l.length ? l : null))
  .catch(() => null); // keep the prices baked into the page

// product cards (grid and home shelves): weight picker + live price/stock refresh
const plist = $("#plist");
if (plist) {
  const byHandle = new Map(JSON.parse(plist.textContent).map(p => [p.handle, p]));
  const swap = (card, vi) => { // replace one card in place, keeping its search visibility
    card.insertAdjacentHTML("afterend", cardHTML(byHandle.get(card.dataset.h), R, vi));
    const fresh = card.nextElementSibling;
    fresh.hidden = card.hidden;
    card.remove();
    return fresh;
  };
  document.addEventListener("click", e => {
    const b = e.target.closest(".card .wts button");
    if (b) swap(b.closest(".card"), +b.dataset.v).querySelector(`[data-v="${b.dataset.v}"]`).focus();
    const nav = e.target.closest(".shelf-nav button");
    if (nav) { const row = nav.closest(".shelf").querySelector(".row"); row.scrollBy({ left: nav.dataset.dir * row.clientWidth }); }
  });
  live.then(L => {
    if (!L) return;
    for (const p of L) if (byHandle.has(p.handle)) byHandle.set(p.handle, p);
    for (const c of document.querySelectorAll(".card")) {
      const sel = c.querySelector(".wts [aria-pressed=true]")?.dataset.v, p = byHandle.get(c.dataset.h);
      swap(c, sel !== undefined && p.variants[sel]?.inStock ? +sel : undefined);
    }
  });
}

// product grid search
const grid = $("#grid");
if (grid) {
  $("#q").oninput = () => {
    const s = $("#q").value.trim().toLowerCase();
    let shown = 0;
    for (const c of grid.querySelectorAll(".card")) {
      c.hidden = !c.querySelector("h3").textContent.toLowerCase().includes(s);
      shown += !c.hidden;
    }
    $("#empty").hidden = shown > 0;
  };
}

// product page: weight, quantity, WhatsApp link
const pdata = $("#pdata");
if (pdata) {
  let p = JSON.parse(pdata.textContent), vi = firstInStock(p), qty = 1;
  const box = $("#buy");
  const draw = () => { box.innerHTML = buyHTML(p, vi, qty); };
  box.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.v) vi = +b.dataset.v;
    if (b.dataset.q) qty = Math.max(1, qty + +b.dataset.q);
    draw();
  };
  $(".thumbs")?.addEventListener("click", e => { if (e.target.tagName === "IMG") $("#main").src = e.target.src; });
  live.then(L => {
    const fresh = L && L.find(x => x.handle === p.handle);
    if (!fresh) return;
    p = fresh;
    if (!p.variants[vi]?.inStock) vi = firstInStock(p);
    draw();
  });
}
