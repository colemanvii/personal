// The deployment serves exactly what src/ builds: every page and text file, and the
// icons, are fetched from BASE_URL and compared byte for byte with site/. Catches a
// stale site/ (or a stale deployment) reaching production.
//   npm run build && BASE_URL=https://colecalfee.com node tests/deployed.e2e.cjs
const fs = require("node:fs");
const path = require("node:path");
const BASE = (process.env.BASE_URL || "https://colecalfee.com").replace(/\/$/, "");
const ATTEMPTS = Number(process.env.DEPLOYED_ATTEMPTS || 1);
const RETRY_MS = Number(process.env.DEPLOYED_RETRY_MS || 30000);
const TEXT = /\.(html|xml|txt|svg|webmanifest|js|css)$/;
const BINARY = new Set(["favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png"]);
const SKIP = new Set(["404.html", "_headers", "_redirects", "_routes.json"]); // not served at their own path

function files(dir = "site") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "img" || e.name === "og" ? [] : files(p);
    const rel = path.relative("site", p);
    return SKIP.has(rel) || !(TEXT.test(rel) || BINARY.has(rel)) ? [] : [rel];
  });
}
// Cloudflare's email obfuscation removes these markers at the edge; nothing else may differ.
const edge = (rel, buf) => (TEXT.test(rel) ? Buffer.from(buf.toString("utf8").replace(/<!--\/?email_off-->/g, "")) : buf);
const url = rel => BASE + "/" + rel.replace(/(^|\/)index\.html$/, "$1");

async function check() {
  const bad = [];
  for (const rel of files()) {
    const res = await fetch(url(rel) + "?deployed-check=" + Date.now(), { headers: { "cache-control": "no-cache" } });
    const got = Buffer.from(await res.arrayBuffer());
    if (res.status !== 200) bad.push(`${url(rel)}: status ${res.status}`);
    else if (!edge(rel, got).equals(edge(rel, fs.readFileSync(path.join("site", rel))))) bad.push(`${url(rel)}: differs from site/${rel}`);
  }
  return bad;
}

(async () => {
  let bad = [];
  for (let i = 1; i <= ATTEMPTS; i++) {
    bad = await check();
    if (!bad.length) break;
    if (i < ATTEMPTS) await new Promise(r => setTimeout(r, RETRY_MS));
  }
  if (bad.length) {
    console.error(bad.join("\n") + `\n\n${bad.length} file(s) on ${BASE} do not match a fresh build of src/`);
    process.exit(1);
  }
  console.log(`ok: ${files().length} files on ${BASE} match a fresh build of src/`);
})();
