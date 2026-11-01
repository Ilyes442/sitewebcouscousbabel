import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const BASE_URL = "http://127.0.0.1";

test("Nginx Image Cache: Direct subpath gallery image (/sitewebcouscousbabel/images/gallery/...) returns 30-day immutable cache", async () => {
  const url = `${BASE_URL}/sitewebcouscousbabel/images/gallery/couscous-royal.jpg`;
  const res = await fetch(url);
  assert.equal(res.status, 200, `Expected 200 OK for ${url}`);

  const contentType = res.headers.get("content-type");
  assert.ok(contentType?.includes("image/jpeg"), `Expected image/jpeg, got ${contentType}`);

  const cacheControl = res.headers.get("cache-control");
  assert.ok(cacheControl, "Cache-Control header must be present");
  assert.ok(cacheControl.includes("max-age=2592000"), `Cache-Control must contain max-age=2592000 (30d), got: ${cacheControl}`);
  assert.ok(cacheControl.includes("immutable"), `Cache-Control must contain immutable, got: ${cacheControl}`);

  const expires = res.headers.get("expires");
  assert.ok(expires, "Expires header must be present");
  const expiresDate = new Date(expires);
  const now = new Date();
  assert.ok(expiresDate.getTime() > now.getTime() + 20 * 24 * 3600 * 1000, "Expires date must be ~30 days in future");

  const etag = res.headers.get("etag");
  assert.ok(etag, "ETag header must be present for cache validation");

  const acceptRanges = res.headers.get("accept-ranges");
  assert.equal(acceptRanges, "bytes", "Accept-Ranges bytes must be supported for range requests");
});

test("Nginx Image Cache: Legacy route (/images/gallery/...) returns matching 30-day cache policy", async () => {
  const url = `${BASE_URL}/images/gallery/couscous-royal.jpg`;
  const res = await fetch(url);
  assert.equal(res.status, 200, `Expected 200 OK for legacy route ${url}`);

  const cacheControl = res.headers.get("cache-control");
  assert.ok(cacheControl?.includes("max-age=2592000"), `Legacy route must provide max-age=2592000, got: ${cacheControl}`);
  assert.ok(cacheControl?.includes("immutable"), "Legacy route must provide immutable");
});

test("Nginx Image Cache: SVG vector images are cached and gzip-compressed", async () => {
  const svgUrls = [
    `${BASE_URL}/sitewebcouscousbabel/logo-couscous-babel.svg`,
    `${BASE_URL}/logo-couscous-babel.svg`,
    `${BASE_URL}/sitewebcouscousbabel/motif-flower.svg`,
    `${BASE_URL}/motif-flower.svg`
  ];

  for (const url of svgUrls) {
    const res = await fetch(url, {
      headers: { "Accept-Encoding": "gzip" }
    });
    assert.equal(res.status, 200, `Expected 200 OK for SVG at ${url}`);

    const contentType = res.headers.get("content-type");
    assert.ok(contentType?.includes("image/svg+xml"), `Expected image/svg+xml for ${url}, got ${contentType}`);

    const cacheControl = res.headers.get("cache-control");
    assert.ok(cacheControl?.includes("max-age=2592000"), `Expected max-age=2592000 for ${url}, got ${cacheControl}`);
    assert.ok(cacheControl?.includes("immutable"), `Expected immutable for ${url}, got ${cacheControl}`);

    const contentEncoding = res.headers.get("content-encoding");
    assert.equal(contentEncoding, "gzip", `Expected gzip content-encoding for ${url}, got ${contentEncoding}`);
  }
});

test("Nginx Image Cache: Conditional HTTP 304 Not Modified validation with If-None-Match", async () => {
  const url = `${BASE_URL}/sitewebcouscousbabel/images/gallery/couscous-royal.jpg`;
  const initialRes = await fetch(url);
  const etag = initialRes.headers.get("etag");
  assert.ok(etag, "ETag must exist on initial response");

  const condRes = await fetch(url, {
    headers: { "If-None-Match": etag }
  });
  assert.equal(condRes.status, 304, `Expected 304 Not Modified for matching ETag on ${url}`);
});

test("Nginx Image Cache: Non-existent image cleanly returns 404 without upstream degradation", async () => {
  const url = `${BASE_URL}/sitewebcouscousbabel/images/gallery/phantom-non-existent-404.jpg`;
  const res = await fetch(url);
  assert.equal(res.status, 404, `Expected 404 Not Found for non-existent image`);
});

test("Nginx Image Cache: Exhaustive verification of all gallery photos defined in data/gallery.ts", async () => {
  const galleryTsPath = path.join(rootDir, "data/gallery.ts");
  const content = fs.readFileSync(galleryTsPath, "utf-8");

  // Extract all image paths matching /sitewebcouscousbabel/images/gallery/*.jpg
  const matches = [...content.matchAll(/image:\s*"(\/sitewebcouscousbabel\/images\/gallery\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(matches.length >= 8, `Expected at least 8 gallery photos, found ${matches.length}`);

  for (const imgPath of matches) {
    const url = `${BASE_URL}${imgPath}`;
    const res = await fetch(url);
    assert.equal(res.status, 200, `Expected 200 OK for gallery item ${imgPath}`);

    const cacheControl = res.headers.get("cache-control");
    assert.ok(cacheControl?.includes("max-age=2592000"), `Image ${imgPath} must have 30d cache`);
  }
});

test("Regression Contract: Next.js pages and API routing stability after Nginx cache optimizations", async () => {
  const pages = [
    "/sitewebcouscousbabel/fr",
    "/sitewebcouscousbabel/fr/menu",
    "/sitewebcouscousbabel/fr/gallery",
    "/sitewebcouscousbabel/fr/reviews",
    "/sitewebcouscousbabel/fr/about",
    "/sitewebcouscousbabel/fr/contact"
  ];

  for (const p of pages) {
    const res = await fetch(`${BASE_URL}${p}`);
    assert.equal(res.status, 200, `Expected 200 OK for page ${p}`);
    const text = await res.text();
    assert.ok(text.includes("<html") || text.includes("<!DOCTYPE"), `Page ${p} must return valid HTML document`);
  }

  // Check API route
  const apiRes = await fetch(`${BASE_URL}/sitewebcouscousbabel/api/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "call_click" })
  });
  assert.equal(apiRes.status, 200, "API tracking route must return 200 OK");
  const json = await apiRes.json();
  assert.equal(json.ok, true, "API tracking route must respond with ok: true");
});
