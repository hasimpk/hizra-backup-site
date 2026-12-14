// Browser side. Pages arrive fully rendered (for search engines); this adds search, the weight/qty picker,
// and refreshes prices and stock from the live Google Sheet so they're current between rebuilds.
const $ = s => document.querySelector(s);
const R = document.documentElement.dataset.root || "";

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
