import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "node:http";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const require = createRequire(import.meta.url);
const canonical = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://abdallahabobakr.vercel.app";
let base = process.env.PORTFOLIO_TEST_URL;
let child;

before(async () => {
  if (base) return;
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  base = "http://127.0.0.1:" + port;
  child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port)], { stdio: "inherit", windowsHide: true });
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error("Production startup failed. Run npm run build before npm test.");
    try { if ((await fetch(base + "/robots.txt")).ok) return; } catch { /* Server is starting. */ }
    await delay(100);
  }
  throw new Error("Production server did not become ready");
});

after(async () => {
  if (!child || child.exitCode !== null) return;
  const exited = once(child, "exit");
  child.kill();
  await exited;
});

function headAttribute(head, selector, attribute) {
  const tag = [...head.matchAll(/<(?:link|meta)\b[^>]*>/g)].map(match => match[0]).find(tag => tag.includes(selector));
  assert.ok(tag, selector);
  return tag.match(new RegExp('\\b' + attribute + '="([^"]+)"'))?.[1];
}

for (const locale of ["ar", "en"]) {
  test(locale + " serves an indexable portfolio and working social cards", async () => {
    const response = await fetch(base + "/" + locale);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.match(response.headers.get("content-security-policy") || "", /object-src 'none'/);
    const html = await response.text();
    const head = html.split("</head>")[0];
    assert.ok(html.includes('lang="' + locale + '"'));
    assert.ok(html.includes('dir="' + (locale === "ar" ? "rtl" : "ltr") + '"'));
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.match(head, /<title>[^<]{10,}<\/title>/);
    assert.ok(headAttribute(head, 'name="description"', "content").length >= 60);
    assert.equal(headAttribute(head, 'rel="canonical"', "href"), canonical + "/" + locale);
    for (const language of ["ar", "en", "x-default"]) {
      assert.equal(headAttribute(head.toLowerCase(), 'hreflang="' + language + '"', "href"), language === "x-default" ? canonical : canonical + "/" + language);
    }
    assert.equal(headAttribute(head, 'property="og:url"', "content"), canonical + "/" + locale);
    assert.equal(headAttribute(head, 'name="twitter:card"', "content"), "summary_large_image");
    for (const selector of ['property="og:image"', 'name="twitter:image"']) {
      const url = new URL(headAttribute(head, selector, "content"));
      assert.equal(url.origin, canonical);
      const image = await fetch(base + url.pathname + url.search);
      assert.equal(image.status, 200);
      assert.match(image.headers.get("content-type"), /image\/png/);
      const png = Buffer.from(await image.arrayBuffer());
      assert.equal(png.readUInt32BE(16), 1200);
      assert.equal(png.readUInt32BE(20), 630);
    }
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*)<\/script>/)[1]);
    assert.equal(graph["@graph"].find(item => item["@type"] === "ProfilePage").url, canonical + "/" + locale);
    assert.equal((html.match(/data-project="/g) || []).length, 7);
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) assert.match(tag, /\balt="/);
  });
}

test("robots and sitemap point to the live language pages", async () => {
  const robots = await fetch(base + "/robots.txt");
  assert.equal(robots.status, 200);
  assert.ok((await robots.text()).includes("Sitemap: " + canonical + "/sitemap.xml"));
  const map = await fetch(base + "/sitemap.xml");
  assert.equal(map.status, 200);
  const xml = await map.text();
  for (const locale of ["ar", "en"]) assert.ok(xml.includes("<loc>" + canonical + "/" + locale + "</loc>"));
});

test("landing route, missing pages and downloadable CV", async () => {
  const home = await fetch(base + "/", { redirect: "manual", headers: { "Accept-Language": "ar-EG,ar;q=0.9" } });
  assert.ok([301, 302, 307, 308].includes(home.status));
  assert.equal(new URL(home.headers.get("location"), base).pathname, "/en");
  const remembered = await fetch(base + "/", { redirect: "manual", headers: { Cookie: "NEXT_LOCALE=ar" } });
  assert.equal(new URL(remembered.headers.get("location"), base).pathname, "/ar");
  const missing = await fetch(base + "/ar/missing-portfolio-page");
  assert.equal(missing.status, 404);
  const pdf = await fetch(base + "/profile/cv.pdf");
  assert.equal(pdf.status, 200);
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");
});
