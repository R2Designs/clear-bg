#!/usr/bin/env node
/**
 * Tell IndexNow search engines (Bing, which feeds Microsoft Copilot and ChatGPT's web results,
 * plus Yandex, Seznam, Naver and Yep) that bgfree.in's pages changed. Reads the live sitemap and
 * submits every URL plus the llms.txt files. Needs Node 18 or newer, no packages.
 *
 *   node scripts/indexnow.mjs                          # submits https://bgfree.in
 *   SITE_URL=https://example.com node scripts/indexnow.mjs
 *
 * The key file lives at /<key>.txt in the site root so engines can verify the site owns the key.
 * The IndexNow workflow in .github/workflows runs this after every push to main.
 */
const KEY = "c8551b998f9bd5720255dd33f31b7792";
const site = (process.env.SITE_URL ?? "https://bgfree.in").replace(/\/$/, "");
const host = new URL(site).host;

const sitemap = await fetch(`${site}/sitemap.xml`).then((r) => {
  if (!r.ok) throw new Error(`sitemap.xml returned ${r.status}`);
  return r.text();
});
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
urls.push(`${site}/llms.txt`, `${site}/llms-full.txt`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URLs`);
if (res.status >= 400) {
  console.error(await res.text());
  process.exit(1);
}
