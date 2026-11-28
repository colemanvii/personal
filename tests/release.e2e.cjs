// Collection 001 release check, against the live Shopify store. Run it before merging
// the release and again once the collection opens:
//   npm run build && python3 -m http.server 4173 --bind 127.0.0.1 --directory site &
//   npm run test:release
//
// It checks, and lists everything still missing:
//   - the page (src/collection-001/index.njk) holds twelve works, each with its Shopify
//     handle, title, medium, size, image (in the folder) and alt text;
//   - no two works share a handle, and from the release time every handle is a product
//     published to the store's sales channel (the products stay unpublished until then,
//     so before it an unpublished handle is expected and listed, not failed);
//   - Shopify answers in a real browser on the built site (/available/ as a control);
//   - before the release time, every work shows Inquire only: no price, no Sold;
//   - after it, every work shows its live price and Purchase, or Sold, and Purchase
//     opens a real Shopify checkout (a cart is created; nothing is bought).
// Run it before merging (before the release time), and again once the products are
// published at the release. Set RELEASE_CHECK_AT to an ISO time to check as of then.
// Not part of `npm test`: it depends on the live store and on content still to come.
const { chromium } = require("playwright");
const matter = require("gray-matter");
const fs = require("node:fs");
const path = require("node:path");

const BASE = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const SRC = "src/collection-001/index.njk";
const WORKS = 12;
const failures = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);

const shopSrc = fs.readFileSync("src/assets/js/storefront.js", "utf8");
const SHOP = shopSrc.match(/SHOP_DOMAIN = "([^"]+)"/)[1];
const API = shopSrc.match(/API_VERSION = "([^"]+)"/)[1];
async function storefront(query, variables = {}) {
  const res = await fetch(`https://${SHOP}/api/${API}/graphql.json`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Shopify answered ${res.status}`);
  const body = await res.json();
  if (body.errors?.length) throw new Error(body.errors[0].message);
  return body.data;
}

(async () => {
  // 1. The content.
  const { data } = matter(fs.readFileSync(SRC, "utf8"));
  const pieces = data.pieces || [];
  const release = Date.parse(data.release);
  if (Number.isNaN(release)) fail("release", `"${data.release}" is not a date and time`);
  const now = process.env.RELEASE_CHECK_AT ? Date.parse(process.env.RELEASE_CHECK_AT) : Date.now();
  const released = !(release > now);
  console.log(`Release: ${new Date(release).toISOString()}; checking as ${released ? "released" : "before the release"}`);
  if (pieces.length !== WORKS) fail("works", `${pieces.length} works on the page, not ${WORKS}`);
  const missing = [];
  pieces.forEach((p, i) => {
    const no = String(i + 1).padStart(2, "0");
    const gaps = ["handle", "title", "medium", "size", "src", "alt"].filter(k => !String(p[k] || "").trim());
    if (p.src && !fs.existsSync(path.join(path.dirname(SRC), p.src))) gaps.push(`image file ${p.src}`);
    if (gaps.length) missing.push([no, gaps]);
  });
  for (const [no, gaps] of missing) fail(`work ${no}`, `missing ${gaps.join(", ")}`);
  const handles = pieces.map(p => p.handle).filter(Boolean);
  const dupes = handles.filter((h, i) => handles.indexOf(h) !== i);
  if (dupes.length) fail("handles", `used twice: ${[...new Set(dupes)].join(", ")}`);

  // 2. The store, directly.
  const control = ["red-sea", "flowers-in-mccarty-vase"];
  const all = [...new Set([...handles, ...control])];
  const fields = all.map((h, i) => `w${i}: product(handle: ${JSON.stringify(h)}) { handle title availableForSale variants(first: 1) { nodes { id price { amount currencyCode } } } }`).join("\n");
  let products = new Map();
  try {
    const d = await storefront(`{ shop { name } ${fields} }`);
    products = new Map(all.map((h, i) => [h, d[`w${i}`]]));
    console.log(`Shopify: connected to "${d.shop.name}" (${SHOP}, API ${API})`);
  } catch (e) {
    fail("Shopify", `could not be reached: ${e.message}`);
  }
  for (const h of handles) {
    const p = products.get(h);
    if (products.size && !p && released) fail(`handle ${h}`, "no published product with this handle (unpublished, misspelled or deleted)");
    else if (products.size && !p) console.log(`  ${h}: not published yet (expected until the release)`);
    else if (p) console.log(`  ${h}: "${p.title}", ${p.availableForSale ? `on sale at ${p.variants.nodes[0].price.amount} ${p.variants.nodes[0].price.currencyCode}` : "not for sale"}`);
  }

  // 3. A real checkout: a cart for one work on sale (a collection work if any, else the control).
  const forSale = [...handles, ...control].map(h => products.get(h)).find(p => p?.availableForSale);
  if (forSale) {
    try {
      const d = await storefront("mutation($id: ID!) { cartCreate(input: { lines: [{ merchandiseId: $id, quantity: 1 }] }) { cart { checkoutUrl } userErrors { message } } }", { id: forSale.variants.nodes[0].id });
      const url = d.cartCreate.cart?.checkoutUrl;
      if (!url) throw new Error(d.cartCreate.userErrors[0]?.message || "no checkout URL");
      // The cart link answers with the checkout page, or a redirect into Shopify's
      // checkout (often shop.app, Shop Pay). The redirect is not followed: it proves
      // the checkout opens, and some networks (CI, sandboxes) do not allow shop.app.
      const res = await fetch(url, { redirect: "manual" });
      const to = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && to) console.log(`Checkout: a cart for "${forSale.title}" opens Shopify checkout at ${new URL(to, url).host}`);
      else if (res.ok) console.log(`Checkout: a cart for "${forSale.title}" opens Shopify checkout at ${new URL(url).host}`);
      else throw new Error(`the checkout link answered ${res.status}`);
    } catch (e) {
      fail("checkout", e.message);
    }
  }

  // 4. In a browser, on the built site, against the live store.
  const browser = await chromium.launch();
  const read = page => page.$$eval(".piece", ps => ps.map(p => ({
    handle: p.dataset.handle || "",
    price: p.querySelector(".price").offsetParent ? p.querySelector(".price").textContent : "",
    buy: Boolean(p.querySelector("[data-buy]").offsetParent),
    inquire: Boolean(p.querySelector("[data-inquire]").offsetParent),
  })));
  const visit = async (url, time) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    if (time) await page.clock.setFixedTime(time);
    const shop = page.waitForResponse(r => r.url().includes(SHOP), { timeout: 15000 }).catch(() => null);
    await page.goto(BASE + url, { waitUntil: "networkidle" });
    await shop;
    await page.waitForTimeout(500);
    return page;
  };

  {
    const page = await visit("/available/");
    const rows = await read(page);
    const live = rows.filter(r => r.price);
    if (live.length !== rows.length) fail("/available/", `${rows.length - live.length} of ${rows.length} works got no answer from Shopify in the browser`);
    else console.log(`Browser: /available/ shows live Shopify state for ${rows.length} works (${rows.map(r => r.price).join(", ")})`);
    await page.close();
  }
  if (!Number.isNaN(release)) {
    const page = await visit("/collection-001/", release - 60_000);
    const rows = await read(page);
    const early = rows.filter(r => r.price || r.buy || !r.inquire);
    if (early.length) fail("/collection-001/ before release", `${early.length} work(s) show Shopify state before the release: ${JSON.stringify(early[0])}`);
    else console.log(`Browser: a minute before the release, all ${rows.length} works show Inquire only`);
    await page.close();

    const after = await visit("/collection-001/", release + 60_000);
    const open = await read(after);
    for (const [i, r] of open.entries()) {
      if (!r.handle) continue;
      if (!r.price) fail(`work ${String(i + 1).padStart(2, "0")} after release`, `no price or Sold from Shopify for ${r.handle}`);
    }
    const onSale = open.filter(r => r.buy).length, sold = open.filter(r => r.price === "Sold").length;
    console.log(`Browser: after the release, ${onSale} work(s) on sale and ${sold} sold, of ${open.filter(r => r.handle).length} with a handle`);
    if (onSale) {
      await after.locator("[data-buy]:visible").first().click();
      await after.waitForURL(u => !u.href.startsWith(BASE), { timeout: 20000 }).catch(() => {});
      const at = new URL(after.url());
      if (at.origin === new URL(BASE).origin) fail("Purchase", "did not leave for Shopify checkout");
      else console.log(`Browser: Purchase opened ${at.host}${at.pathname.split("/").slice(0, 2).join("/")}/…`);
    }
    await after.close();
  }
  await browser.close();

  if (failures.length) {
    console.error(`\nNot ready for release:\n${failures.join("\n")}\n\n${failures.length} item(s)`);
    process.exit(1);
  }
  console.log("\nok: Collection 001 is complete and live in Shopify");
})();
