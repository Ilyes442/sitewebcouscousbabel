import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("SEO Contract: sitemap.ts comprehensive multilingual architecture & hreflang alternates", () => {
  const sitemapPath = path.join(rootDir, "app/sitemap.ts");
  const content = fs.readFileSync(sitemapPath, "utf-8");

  // Verify core imports and dependencies
  assert.ok(content.includes('import type { MetadataRoute } from "next";'), "Must import MetadataRoute type from next");
  assert.ok(content.includes('locales'), "Must import locales from config");
  assert.ok(content.includes('defaultLocale'), "Must import defaultLocale for x-default fallback");
  assert.ok(content.includes('galleryItems'), "Must import galleryItems for Google Image sitemap enrichment");
  assert.ok(content.includes('menuCategories'), "Must import menuCategories for Menu Image sitemap enrichment");

  // Verify all 6 routes are configured
  const expectedRoutes = ['route: ""', 'route: "/menu"', 'route: "/contact"', 'route: "/reviews"', 'route: "/gallery"', 'route: "/about"'];
  for (const route of expectedRoutes) {
    assert.ok(content.includes(route), `sitemap must include route definition: ${route}`);
  }

  // Verify granular SEO priorities and frequencies
  assert.ok(content.includes('priority: 1.0'), "Homepage must have max priority 1.0");
  assert.ok(content.includes('priority: 0.95'), "Menu page must have high priority 0.95");
  assert.ok(content.includes('priority: 0.85'), "Contact & Reviews must have priority 0.85");
  assert.ok(content.includes('changeFrequency: "daily"'), "Home and menu must update daily");

  // Verify hreflang and alternates.languages mapping
  assert.ok(content.includes("alternates:"), "Must configure alternates object");
  assert.ok(content.includes("languages: alternateLanguages"), "Must map alternateLanguages dictionary");
  assert.ok(content.includes('alternateLanguages["x-default"]'), "Must provide x-default alternate pointing to default locale");

  // Verify image sitemap integration
  assert.ok(content.includes("getHomeImages"), "Must provide image extractor for home page");
  assert.ok(content.includes("getMenuImages"), "Must provide image extractor for menu dishes");
  assert.ok(content.includes("getGalleryImages"), "Must provide image extractor for gallery photos");
  assert.ok(content.includes("toAbsoluteUrl"), "Images must be normalized to absolute URLs");
});

test("SEO Contract: robots.ts crawler policies, image indexing, and sitemap declaration", () => {
  const robotsPath = path.join(rootDir, "app/robots.ts");
  const content = fs.readFileSync(robotsPath, "utf-8");

  // Verify core types and baseUrl
  assert.ok(content.includes('import type { MetadataRoute } from "next";'), "Must import MetadataRoute type");
  assert.ok(content.includes('baseUrl'), "Must declare or resolve canonical baseUrl");
  assert.ok(content.includes("https://couscous-babel.fr"), "Default domain must be https://couscous-babel.fr");

  // Verify wildcard bot rules
  assert.ok(content.includes('userAgent: "*"'), "Must specify rules for wildcard crawler userAgent");
  assert.ok(content.includes('allow: "/"'), "Must allow root path crawling");
  assert.ok(content.includes('disallow:'), "Must specify disallow paths");
  assert.ok(content.includes('"/api/"'), "Must disallow internal API endpoints");
  assert.ok(content.includes('"/_next/"'), "Must disallow private Next.js build directories");

  // Verify specialized crawler rules (Googlebot-Image & modern search engines)
  assert.ok(content.includes('"Googlebot-Image"'), "Must have dedicated Googlebot-Image crawler directives");
  assert.ok(content.includes('"Googlebot"'), "Must include modern search engine directives");
  assert.ok(content.includes('"ClaudeBot"'), "Must include AI search crawler directives");
  assert.ok(content.includes('"GPTBot"'), "Must include GPTBot crawler directives");

  // Verify host and sitemap headers
  assert.ok(content.includes("host: baseUrl"), "Must declare Host directive");
  assert.ok(content.includes("sitemap:"), "Must declare Sitemap URL");
  assert.ok(content.includes("/sitemap.xml"), "Sitemap must reference /sitemap.xml");
});

test("SEO Contract: Middleware routing isolation for robots.txt and sitemap.xml", () => {
  const middlewarePath = path.join(rootDir, "middleware.ts");
  const content = fs.readFileSync(middlewarePath, "utf-8");

  // Middleware must not redirect robots.txt or sitemap.xml to /fr/robots.txt or /fr/sitemap.xml
  assert.ok(
    content.includes("PUBLIC_FILE") && content.includes("/\\.[^/]+$/"),
    "Middleware must identify static dot-files (robots.txt, sitemap.xml) via PUBLIC_FILE pattern"
  );
  assert.ok(
    content.includes("PUBLIC_FILE.test(pathname)"),
    "Middleware must bypass locale redirect for public files like robots.txt and sitemap.xml"
  );
});
