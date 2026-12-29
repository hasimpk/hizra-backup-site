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
    placement: a.closest("#cart") ? "cart" : a.closest(".card") ? (a.closest(".shelf") ? "home_shelf" : "product_grid")
      : a.classList.contains("order") ? "product_page" : a.classList.contains("btn-wa") ? "hero"
      : a.classList.contains("fab") ? "floating_button" : "other",
    item_name: d.item, item_variant: d.variant || undefined, price, quantity: qty,
    value: +d.total || (price && qty ? price * qty : undefined), currency: price || d.total ? "INR" : undefined,
  });
});

const live = fetch(SHEET_CSV, { cache: "no-store", signal: AbortSignal.timeout(8000) })
  .then(r => (r.ok ? r.text() : Promise.reject(r.status)))
  .then(toProducts).then(l => (l.length ? l : null))
  .catch(() => null); // keep the prices baked into the page

// product cards (grid and home shelves): weight picker + live price/stock refresh
const byHandle = new Map(snapshot.map(p => [p.handle, p]));
live.then(products => {
  if (products) {
    for (const p of byHandle.values()) for (const v of p.variants) v.inStock = false;
    for (const p of products) byHandle.set(p.handle, p);
  }
  checking = false;
  renderCart();
});

if ($("#grid")) {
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
    for (const c of document.querySelectorAll(".card")) {
      const weight = c.querySelector(".wts [aria-pressed=true]")?.textContent;
      const vi = byHandle.get(c.dataset.h).variants.findIndex(v => v.name === weight && v.inStock);
      swap(c, vi >= 0 ? vi : undefined);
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
    if (!b || b.matches(".add-cart")) return;
    if (b.dataset.v) vi = +b.dataset.v;
    if (b.dataset.q) qty = Math.max(1, qty + +b.dataset.q);
    draw();
  };
  $(".thumbs")?.addEventListener("click", e => { if (e.target.tagName === "IMG") $("#main").src = e.target.src; });
  live.then(L => {
    if (!L) return;
    const weight = p.variants[vi].name;
    p = byHandle.get(p.handle);
    vi = p.variants.findIndex(v => v.name === weight && v.inStock);
    if (vi < 0) vi = firstInStock(p);
    draw();
  });
}

// Keep only the selection in storage. Resolve prices and availability from the current catalog.
const cartKey = "hizra-cart-v1";
const cart = $("#cart");
const note = $("#order-note");
let checking = true;
function readCart() {
  try {
    return JSON.parse(localStorage.getItem(cartKey) || "[]").filter(row =>
      typeof row.handle === "string" && typeof row.weight === "string" && Number.isSafeInteger(row.qty) && row.qty > 0);
  } catch { return []; }
}
let rows = readCart();

function renderCart() {
  $("#count").textContent = rows.reduce((sum, row) => sum + row.qty, 0);
  $("#cart-count").textContent = $("#count").textContent;
  const lines = rows.map(({ handle, weight, qty }) => {
    const p = byHandle.get(handle);
    return { p, v: p?.variants.find(v => v.name === weight), qty };
  });
  $("#lines").innerHTML = lines.map(({ p, v, qty }, i) => {
    const name = esc(p?.title || rows[i].handle);
    const photo = p?.images[0] ? img(p.images[0], R) : R + "favicon.png";
    return `<section class="cart-product" data-index="${i}" aria-label="${name}">
      <img src="${esc(photo)}" alt="" width="58" height="58" loading="lazy">
      <div class="cart-row"><strong>${name}</strong><b>${v?.inStock ? inr(v.price * qty) : "Unavailable"}</b></div>
      <div class="cart-meta">${esc(rows[i].weight)}</div>
      <div class="cart-meta">${v?.inStock ? priceHTML(v) : ""}</div>
      <div class="cart-actions">
        <div class="qty">
          <button data-step="-1" aria-label="Decrease quantity" ${qty === 1 ? "disabled" : ""}>−</button>
          <output>${qty}</output>
          <button data-step="1" aria-label="Increase quantity" ${v?.inStock ? "" : "disabled"}>+</button>
        </div>
        <button data-step="0" aria-label="Remove ${name} ${esc(rows[i].weight)}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <path d="M4 6h16M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 6l1 14h10l1-14M10 10v6m4-6v6"/>
          </svg>
        </button>
      </div>
    </section>`;
  }).join("");
  const summary = $("#summary");
  $("#instructions").hidden = !lines.length;
  if (!lines.length) {
    note.value = "";
    $("#instructions").open = false;
    summary.textContent = "Your cart is empty.";
  } else if (checking) summary.textContent = "Checking prices and stock…";
  else if (lines.some(line => !line.v?.inStock)) summary.textContent = "Remove unavailable items to place your order.";
  else {
    const total = subtotal(lines);
    summary.innerHTML = `<div class="cart-row">Estimated total <b>${inr(total)}</b></div>
      <p>${shipping}</p>
      <a class="order" data-total="${total}" target="_blank" rel="noopener">${WA_ICON} Place order on WhatsApp</a>`;
    const checkout = summary.querySelector("a");
    note.oninput = () => { checkout.href = waHref(lines, note.value); };
    note.oninput();
  }
}

function saveCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(rows)); } catch { /* Keep working in memory. */ }
  renderCart();
}

function animateToCart(button) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !button.animate) return;
  const photo = button.closest(".card")?.querySelector(".card-img img") || $("#main");
  if (!photo) return;

  // Start at the button so the animation stays visible even when the photo is above the viewport.
  const start = button.getBoundingClientRect();
  const badge = $("#count");
  const end = badge.getBoundingClientRect();
  const x = start.left + start.width / 2;
  const y = start.top + start.height / 2;
  const dx = end.left + end.width / 2 - x;
  const dy = end.top + end.height / 2 - y;
  const thumb = new Image();
  thumb.src = photo.currentSrc || photo.src;
  thumb.alt = "";
  thumb.className = "cart-flight";
  thumb.style.left = x + "px";
  thumb.style.top = y + "px";
  document.body.append(thumb);
  const flight = thumb.animate([
    { transform: "scale(.75)", opacity: 0.8 },
    { transform: `translate(${dx * .32}px, ${dy * .55}px) scale(1)`, opacity: 1 },
    { transform: `translate(${dx}px, ${dy}px) scale(.3)`, opacity: 0.6 }
  ], { duration: 520, easing: "ease-in-out" });
  flight.oncancel = () => thumb.remove();
  flight.onfinish = () => {
    thumb.remove();
    badge.animate([{ transform: "scale(1)" }, { transform: "scale(1.28)" }, { transform: "scale(1)" }], 240);
  };
}

document.addEventListener("click", e => {
  const add = e.target.closest(".add-cart");
  if (!add) return;
  const { h: handle, weight, qty } = add.dataset;
  const row = rows.find(r => r.handle === handle && r.weight === weight);
  if (row) row.qty += +qty;
  else rows.push({ handle, weight, qty: +qty });
  saveCart();
  animateToCart(add);
});
$("#lines").onclick = e => {
  const button = e.target.closest("[data-step]");
  if (!button) return;
  const index = +button.closest("section").dataset.index;
  const step = +button.dataset.step;
  if (step) rows[index].qty += step;
  else rows.splice(index, 1);
  saveCart();
  const next = $("#lines").children[index]?.querySelector(`[data-step="${step}"]:enabled`);
  (next || $("#close-cart")).focus();
};
window.addEventListener("storage", e => {
  if (!e.key || e.key === cartKey) {
    rows = readCart();
    renderCart();
  }
});
$("#cart-open").onclick = () => cart.showModal();
$("#close-cart").onclick = () => cart.close();
cart.addEventListener("click", e => {
  if (e.target === cart && e.clientX < cart.getBoundingClientRect().left) cart.close();
});
$("#cart-open").hidden = false;
document.documentElement.classList.add("cart-ready");
renderCart();
