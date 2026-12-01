// The print catalogue (/prints/ and /prints/<name>/).
//   npm run build && python3 -m http.server 4173 --bind 127.0.0.1 --directory site
//   BASE_URL=http://127.0.0.1:4173 node tests/prints.e2e.cjs
//
// Shopify is replaced by a fixture, so the test is the same every run and never
// touches the real shop. It checks that:
//   - every work in src/_data/prints.js is shown once, in order, with its number;
//   - every artwork is shown whole, at its own proportions, inside its square;
//   - only works marked available offer Buy, each a Shopify cart permalink for its
//     own variant; held works offer Inquire (an email link), never Buy;
//   - Shopify's answer is followed: a sold-out listing shows Sold out and loses Buy,
//     an unpublished one falls back to Inquire, and live prices replace listed ones;
//   - the filter shows the right works; the bag adds, totals and checks out in one cart;
//   - without JavaScript, the page is complete and every Buy link still works.
const { chromium, devices } = require("playwright");

const BASE = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const failures = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);

const SOLD = "sent";             // the fixture says this listing is sold out
const GONE = "white-wall";       // … and this one is not published
const LIVE_PRICE = "130.0";      // … and Dooley's price changed

async function fixture(route) {
  const body = JSON.parse(route.request().postData() || "{}");
  const data = {};
  for (const [k, handle] of Object.entries(body.variables || {})) {
    const alias = "w" + k.slice(1);
    if (handle === GONE) { data[alias] = null; continue; }
    const soldOut = handle === SOLD;
    data[alias] = {
      id: `gid://shopify/Product/${handle}`, handle, title: handle, availableForSale: !soldOut, tags: [], productType: "",
      options: [], images: { nodes: [] }, selectedOrFirstAvailableVariant: null,
      // Every variant the page could ask about, keyed by its own ID in the page.
      variants: { nodes: (global.VARIANTS[handle] ? [global.VARIANTS[handle]] : []).map(id => ({
        id: `gid://shopify/ProductVariant/${id}`, title: "Default Title", availableForSale: !soldOut,
        price: { amount: handle === "dooley" ? LIVE_PRICE : "125.0", currencyCode: "USD" }, selectedOptions: [], image: null,
      })) },
    };
  }
  await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data }) });
}

(async () => {
  const { default: prints } = await import("../src/_data/prints.js");
  const works = prints.works;
  global.VARIANTS = Object.fromEntries(works.filter(w => w.shop?.variant).map(w => [w.shop.handle, w.shop.variant]));
  const browser = await chromium.launch();

  // 1. Static: no JavaScript, no Shopify.
  {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/prints/", { waitUntil: "networkidle" });
    const r = await page.evaluate(() => [...document.querySelectorAll(".plates > .plate")].map(p => ({
      id: p.id, no: p.querySelector(".no")?.textContent, buy: p.querySelector(".buy")?.getAttribute("href") || null,
      ask: p.querySelector('.sale a[href^="mailto:"]') ? true : false, visible: !p.hidden,
    })));
    if (r.length !== works.length) fail("no JS", `${r.length} works shown, ${works.length} in the catalogue`);
    works.forEach((w, i) => {
      const got = r[i];
      if (!got || got.id !== w.slug) return fail("no JS", `position ${i + 1} should be ${w.slug}, is ${got && got.id}`);
      if (got.no !== w.no) fail(w.slug, `number ${got.no}, not ${w.no}`);
      if (!got.visible) fail(w.slug, "hidden without JavaScript");
      const wantBuy = w.status === "available" ? `https://${prints.shop}/cart/${w.shop.variant}:1` : null;
      if (got.buy !== wantBuy) fail(w.slug, `Buy link ${got.buy}, wanted ${wantBuy}`);
      if (w.status === "inquire" && !got.ask) fail(w.slug, "held work must offer Inquire");
    });
    const filterShown = await page.locator(".filter").isVisible();
    if (filterShown) fail("no JS", "the filter needs JavaScript and must be hidden without it");
    await ctx.close();
  }

  // 2. Whole artworks at their own proportions, desktop and phone.
  for (const [name, opts] of [["desktop", { viewport: { width: 1440, height: 900 } }], ["iPhone SE", devices["iPhone SE"]]]) {
    const ctx = await browser.newContext(opts);
    await ctx.route(/myshopify\.com/, fixture);
    const page = await ctx.newPage();
    await page.goto(BASE + "/prints/", { waitUntil: "networkidle" });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } scrollTo(0, 0); });
    await page.waitForFunction(() => [...document.querySelectorAll(".plates img")].every(i => i.complete), null, { timeout: 20000 }).catch(() => {});
    const r = await page.evaluate(() => [...document.querySelectorAll(".plates > .plate")].map(p => {
      const box = p.querySelector(".art").getBoundingClientRect();
      return { id: p.id, box: [box.width, box.height], imgs: [...p.querySelectorAll(".art img")].map(i => {
        const b = i.getBoundingClientRect();
        return { w: b.width, h: b.height, nw: i.naturalWidth, nh: i.naturalHeight, inside: b.left >= box.left - 0.5 && b.right <= box.right + 0.5 && b.top >= box.top - 0.5 && b.bottom <= box.bottom + 0.5, bottom: box.bottom - b.bottom };
      }) };
    }));
    const sq = r[0].box;
    for (const p of r) {
      if (Math.abs(p.box[0] - sq[0]) > 1 || Math.abs(p.box[1] - sq[1]) > 1) fail(`${p.id} @ ${name}`, "every work sits in the same square");
      for (const i of p.imgs) {
        if (!i.nw) { fail(`${p.id} @ ${name}`, "image did not load"); continue; }
        const want = i.nw / i.nh, got = i.w / i.h;
        if (Math.abs(got - want) / want > 0.02) fail(`${p.id} @ ${name}`, `shown at ${got.toFixed(3)}:1, the artwork is ${want.toFixed(3)}:1`);
        if (!i.inside) fail(`${p.id} @ ${name}`, "artwork spills out of its square");
        if (Math.abs(i.bottom) > 1) fail(`${p.id} @ ${name}`, "artwork is not on the common baseline");
      }
    }

    // 3. Shopify's answer is followed.
    const state = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".plates > .plate")].map(p => [p.id, {
      status: p.dataset.status, buy: !!p.querySelector(".buy"), price: p.querySelector(".price")?.textContent || "", text: p.querySelector(".sale").textContent.trim(),
    }])));
    const sold = works.find(w => w.shop?.handle === SOLD), gone = works.find(w => w.shop?.handle === GONE);
    if (state[sold.slug].buy || !/Sold out/.test(state[sold.slug].text)) fail(`${sold.slug} @ ${name}`, `a sold-out listing must show Sold out without Buy (shows "${state[sold.slug].text}")`);
    if (state[gone.slug].buy || !/Inquire/i.test(state[gone.slug].text)) fail(`${gone.slug} @ ${name}`, `an unpublished listing must fall back to Inquire (shows "${state[gone.slug].text}")`);
    if (state.dooley.price !== "$130") fail(`dooley @ ${name}`, `live price not shown (shows ${state.dooley.price})`);
    for (const w of works) if (w.status !== "available" && state[w.slug].buy) fail(`${w.slug} @ ${name}`, "only available works may offer Buy");

    // 4. The filter.
    const counts = {};
    for (const show of ["available", "print", "original", "archive", "all"]) {
      await page.click(`.filter [data-show="${show}"]`);
      const shown = await page.evaluate(() => [...document.querySelectorAll(".plates > .plate")].filter(p => !p.hidden).map(p => p.id));
      const want = works.filter(w => {
        const st = state[w.slug].status;
        return show === "all" || (show === "available" && st === "available") || (show === "archive" && (st === "archive" || st === "sold")) || w.kind === show;
      }).map(w => w.slug);
      if (JSON.stringify(shown) !== JSON.stringify(want)) fail(`filter ${show} @ ${name}`, `shows ${shown.length} works, wanted ${want.length}`);
      const label = await page.locator(`.filter [data-show="${show}"] .n`).textContent();
      if (Number(label) !== want.length) fail(`filter ${show} @ ${name}`, `count says ${label}, shows ${want.length}`);
      counts[show] = want.length;
    }
    await ctx.close();
  }

  // 5. One work: Buy, Add to bag, the bag, checkout.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.route(/myshopify\.com/, fixture);
    const page = await ctx.newPage();
    await page.goto(BASE + "/prints/dooley/", { waitUntil: "networkidle" });
    const buy = await page.locator(".about .buy").getAttribute("href");
    const dooley = works.find(w => w.slug === "dooley");
    if (buy !== `https://${prints.shop}/cart/${dooley.shop.variant}:1`) fail("/prints/dooley/", `Buy link ${buy}`);
    if (!(await page.locator('.about a[href^="mailto:"]').count())) fail("/prints/dooley/", "no Inquire link");
    if (await page.locator(".bag-open").isVisible()) fail("/prints/dooley/", "an empty bag must not show");
    await page.click(".about .add");
    await page.click(".bag-close");
    await page.click(".about .add");
    const checkout = await page.locator(".bag-checkout").getAttribute("href");
    if (checkout !== `https://${prints.shop}/cart/${dooley.shop.variant}:2`) fail("bag", `checkout ${checkout}`);
    const total = await page.locator(".bag-total").textContent();
    if (total !== "Total $260") fail("bag", `total "${total}"`);
    await page.click(".bag-close");
    // The bag follows the visitor to the catalogue and to other works.
    await page.goto(BASE + "/prints/corbets/", { waitUntil: "networkidle" });
    if ((await page.locator(".bag-open .bag-n").textContent()) !== "2") fail("bag", "not kept between pages");
    await page.click(".about .add");
    const two = await page.locator(".bag-checkout").getAttribute("href");
    const corbets = works.find(w => w.slug === "corbets");
    if (two !== `https://${prints.shop}/cart/${dooley.shop.variant}:2,${corbets.shop.variant}:1`) fail("bag", `two works check out as ${two}`);
    // Held and archive works never get Buy or Add to bag.
    for (const slug of ["munson", "guitar", "the-rope"]) {
      await page.goto(BASE + `/prints/${slug}/`, { waitUntil: "networkidle" });
      if (await page.locator(".about .buy, .about .add").count()) fail(`/prints/${slug}/`, "offers Buy");
      if (!(await page.locator('.about a[href^="mailto:"]').count())) fail(`/prints/${slug}/`, "no Inquire link");
    }
    await ctx.close();
  }

  await browser.close();
  if (failures.length) {
    console.error(failures.join("\n"));
    console.error(`\n${failures.length} failure(s)`);
    process.exit(1);
  }
  console.log(`ok: ${works.length} works in the print catalogue, whole and in proportion, with the right sale state, filter and bag`);
})();
