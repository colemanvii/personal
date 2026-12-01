/* Prints: live availability, the filter and the bag.
 *
 * The page is complete without this script: every available work already has its
 * listed price and a Buy link (a Shopify cart permalink), and everything else an
 * Inquire link or its status. This script only
 *   - asks Shopify (tokenless Storefront API) for the current price and availability
 *     of works marked available, and shows Sold out or By inquiry when Shopify says so;
 *   - filters the catalogue (All, Available, Editions, Originals, Archive);
 *   - keeps a bag of available works in this browser and checks it out in one cart.
 * Shopify stays authoritative: nothing is cached beyond this page view. */
import { fetchProducts, formatMoney, SHOP_DOMAIN } from "./storefront.js";

const BAG_KEY = "collection-bag-v1"; // shared with the former Collection 001 page
const plates = [...document.querySelectorAll(".plate[data-status]")];
const sellable = new Map(); // handle → { variant, title, price: { amount, currencyCode } }

// Every work on sale, as built (src/_includes/prints-bag.njk); Shopify corrects it below.
try {
  for (const [handle, w] of Object.entries(JSON.parse(document.getElementById("sellable")?.textContent || "{}"))) {
    sellable.set(handle, { variant: w.variant, title: w.title, price: { amount: w.price, currencyCode: "USD" } });
  }
} catch (_) {}

/* ---------- bag ---------- */
let bag = {};
try { bag = JSON.parse(localStorage.getItem(BAG_KEY) || "{}") || {}; } catch (_) { bag = {}; }
const save = () => { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (_) {} };
const dialog = document.querySelector("dialog.bag");
const opens = [...document.querySelectorAll(".bag-open")];

function lines() {
  return Object.entries(bag).map(([handle, n]) => [handle, sellable.get(handle), Math.max(0, Math.min(10, Math.floor(Number(n) || 0)))]).filter(([, item, n]) => item && n);
}

function renderBag() {
  const list = lines();
  const count = list.reduce((s, [, , n]) => s + n, 0);
  for (const b of opens) { b.hidden = !count; b.querySelector(".bag-n").textContent = count; }
  if (!dialog) return;
  const ol = dialog.querySelector(".bag-lines");
  ol.replaceChildren(...list.map(([handle, item, n]) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = n > 1 ? `${item.title} × ${n}` : item.title;
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatMoney({ ...item.price, amount: String(Number(item.price.amount) * n) });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${item.title}`);
    remove.addEventListener("click", () => { delete bag[handle]; save(); renderBag(); });
    li.append(name, price, remove);
    return li;
  }));
  const sum = list.reduce((s, [, item, n]) => s + Number(item.price.amount) * n, 0);
  dialog.querySelector(".bag-note").textContent = count ? "Shipping and tax at checkout." : "The bag is empty.";
  dialog.querySelector(".bag-total").textContent = count ? `Total ${formatMoney({ amount: String(sum), currencyCode: "USD" })}` : "";
  const checkout = dialog.querySelector(".bag-checkout");
  checkout.hidden = !count;
  if (count) checkout.href = `https://${SHOP_DOMAIN}/cart/${list.map(([, item, n]) => `${item.variant}:${n}`).join(",")}`;
}

for (const b of opens) b.addEventListener("click", () => { renderBag(); dialog?.showModal(); });
dialog?.querySelector(".bag-close").addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
addEventListener("storage", e => { if (e.key === BAG_KEY) { try { bag = JSON.parse(e.newValue || "{}") || {}; } catch (_) { bag = {}; } renderBag(); } });

for (const p of plates) {
  const add = p.querySelector(".add");
  if (!add) continue;
  add.hidden = false;
  add.addEventListener("click", () => {
    const h = p.dataset.handle;
    if (!sellable.has(h)) return;
    bag[h] = Math.min(10, (Number(bag[h]) || 0) + 1);
    save();
    renderBag();
    dialog?.showModal();
  });
}

/* ---------- filter ---------- */
const list = document.querySelector(".plates");
const filters = [...document.querySelectorAll(".filter [data-show]")];
const matches = (p, show) =>
  show === "all" ||
  (show === "available" && p.dataset.status === "available") ||
  (show === "archive" && (p.dataset.status === "archive" || p.dataset.status === "sold")) ||
  p.dataset.kind === show;

function show(name, push) {
  if (!filters.some(f => f.dataset.show === name)) name = "all";
  for (const f of filters) f.setAttribute("aria-pressed", String(f.dataset.show === name));
  for (const p of list.children) p.hidden = !matches(p, name);
  if (push) history.replaceState(null, "", name === "all" ? location.pathname : `${location.pathname}?show=${name}`);
}

function counts() {
  for (const f of filters) f.querySelector(".n").textContent = [...list.children].filter(p => matches(p, f.dataset.show)).length;
}

if (list && filters.length) {
  document.querySelector(".filter").hidden = false;
  for (const f of filters) f.addEventListener("click", () => show(f.dataset.show, true));
  show(new URLSearchParams(location.search).get("show") || "all", false);
  // A link to one work (/prints/#dooley) always shows it.
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target?.hidden) show("all", false);
}

/* ---------- live availability ---------- */
function setState(p, state, price) {
  const sale = p.querySelector(".sale");
  if (state === "available") {
    const label = sale.querySelector(".price");
    if (label && price) label.textContent = formatMoney(price);
    return;
  }
  sellable.delete(p.dataset.handle);
  p.dataset.status = state;
  const status = document.querySelector(".meta .status");
  const st = document.createElement("span");
  st.className = "st";
  if (state === "sold") {
    st.textContent = "Sold out";
    sale.querySelectorAll(".price, .buy, .add").forEach(el => el.remove());
    sale.prepend(st);
    if (status) status.textContent = "Sold out";
  } else {
    // Not listed on Shopify right now: inquiry only.
    sale.querySelectorAll(".price, .buy, .add").forEach(el => el.remove());
    const mail = document.querySelector('a[href^="mailto:"]')?.getAttribute("href").split("?")[0];
    if (mail && !sale.querySelector(".ask")) {
      const ask = document.createElement("a");
      ask.className = "act ask";
      ask.href = `${mail}?subject=${encodeURIComponent(`Prints — ${p.dataset.title}`)}`;
      ask.textContent = "Inquire";
      sale.append(ask);
    }
    if (status) status.textContent = "By inquiry";
  }
}

const live = plates.filter(p => p.dataset.status === "available" && p.dataset.handle);
renderBag();
if (sellable.size) {
  // One request for every work on sale: the ones on this page, and any in the bag.
  fetchProducts([...sellable.keys()]).then(products => {
    for (const [handle, item] of [...sellable]) {
      const product = products.get(handle);
      const variant = product?.variants?.nodes?.find(v => v.id === `gid://shopify/ProductVariant/${item.variant}`);
      if (product?.availableForSale && variant?.availableForSale) sellable.set(handle, { ...item, price: variant.price });
      else sellable.delete(handle);
    }
    for (const p of live) {
      const product = products.get(p.dataset.handle);
      const variant = product?.variants?.nodes?.find(v => v.id === `gid://shopify/ProductVariant/${p.dataset.variant}`);
      if (!product || !variant) setState(p, "inquire");
      else if (!product.availableForSale || !variant.availableForSale) setState(p, "sold");
      else setState(p, "available", variant.price);
    }
    if (list && filters.length) {
      counts();
      show(filters.find(f => f.getAttribute("aria-pressed") === "true")?.dataset.show || "all", false);
    }
    renderBag();
  }).catch(() => { /* Shopify unreachable: the listed prices and Buy links stay. */ });
}
