// Browser side. Pages arrive fully rendered (for search engines); this adds search, the weight/qty picker,
// and refreshes prices and stock from the live Google Sheet so they're current between rebuilds.
const $ = s => document.querySelector(s);
const R = document.documentElement.dataset.root || "";

const live = fetch(SHEET_CSV, { cache: "no-store" })
  .then(r => (r.ok ? r.text() : Promise.reject(r.status)))
  .then(toProducts).then(l => (l.length ? l : null))
  .catch(() => null); // keep the prices baked into the page

// product grid: search, per-card weight picker, live price/stock refresh
const grid = $("#grid");
if (grid) {
  const byHandle = new Map(JSON.parse($("#plist").textContent).map(p => [p.handle, p]));
  const q = $("#q");
  const filter = () => {
    const s = q.value.trim().toLowerCase();
    let shown = 0;
    for (const c of grid.querySelectorAll(".card")) {
      c.hidden = !c.querySelector("h3").textContent.toLowerCase().includes(s);
      shown += !c.hidden;
    }
    $("#empty").hidden = shown > 0;
  };
  q.oninput = filter;
  grid.addEventListener("click", e => {
    const b = e.target.closest(".wts button");
    if (!b) return;
    const card = b.closest(".card");
    card.outerHTML = cardHTML(byHandle.get(card.dataset.h), R, +b.dataset.v);
    grid.querySelector(`[data-h="${card.dataset.h}"] [data-v="${b.dataset.v}"]`).focus();
  });
  live.then(L => {
    if (!L) return;
    for (const p of L) if (byHandle.has(p.handle)) byHandle.set(p.handle, p);
    for (const c of grid.querySelectorAll(".card")) {
      const p = byHandle.get(c.dataset.h), sel = c.querySelector(".wts [aria-pressed=true]")?.dataset.v;
      c.outerHTML = cardHTML(p, R, sel !== undefined && p.variants[sel]?.inStock ? +sel : undefined);
    }
    filter();
  });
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
