import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the complete business homepage", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>How You Want It \| PC &amp; Mobile Device Repair<\/title>/i);
  assert.match(html, /Your tech\./);
  assert.match(html, /PC &amp; laptop repair/);
  assert.match(html, /Custom PC builds/);
  assert.match(html, /Tell us once\./);
  assert.match(html, /name="deviceType"/);
  assert.match(html, /name="preferredContact"/);
  assert.match(html, /name="description"/);
  assert.match(html, /Send my quote request/);
  assert.match(html, /\(470\) 781-4774/);
  assert.match(html, /itshowyouwantit@gmail\.com/);
  assert.match(html, /href="tel:\+14707814774"/);
  assert.match(html, /href="sms:\+14707814774"/);
  assert.match(html, /href="mailto:itshowyouwantit@gmail\.com/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /\/og\.png/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|Your site is taking shape/);
});

test("keeps business details centralized and starter content removed", async () => {
  const [page, layout, config, packageJson, adminApi] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../site.config.ts", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/intake/route.ts", import.meta.url), "utf8"),
  ]);

  assert.match(page, /siteConfig\.phoneHref/);
  assert.match(page, /siteConfig\.email/);
  assert.match(config, /\(470\) 781-4774/);
  assert.match(config, /itshowyouwantit@gmail\.com/);
  assert.match(layout, /openGraph/);
  assert.match(adminApi, /cf-access-jwt-assertion/);
  assert.match(adminApi, /siteConfig\.email/);
  assert.doesNotMatch(`${page}\n${layout}\n${packageJson}`, /codex-preview|react-loading-skeleton|SkeletonPreview/);
});
