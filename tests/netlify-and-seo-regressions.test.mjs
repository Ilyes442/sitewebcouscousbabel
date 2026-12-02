import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("CSP Contract: style-src allows Google Fonts stylesheet imported by globals.css", () => {
  const css = fs.readFileSync(path.join(rootDir, "app/globals.css"), "utf-8");
  const middleware = fs.readFileSync(path.join(rootDir, "middleware.ts"), "utf-8");

  if (css.includes("https://fonts.googleapis.com")) {
    assert.ok(
      middleware.includes("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com"),
      "middleware.ts style-src must allow https://fonts.googleapis.com so custom typography is not blocked by CSP"
    );
  }
});

test("NotFound Contract: Link href must not duplicate basePath", () => {
  const notFound = fs.readFileSync(path.join(rootDir, "app/not-found.tsx"), "utf-8");
  assert.ok(
    notFound.includes('href="/fr"'),
    "app/not-found.tsx must link to /fr so Next.js basePath resolves to /sitewebcouscousbabel/fr"
  );
  assert.ok(
    !notFound.includes('href="/sitewebcouscousbabel/'),
    "app/not-found.tsx must not hardcode /sitewebcouscousbabel/ inside Next.js <Link> (causes double basePath 404 loop)"
  );
});

test("SEO Metadata Contract: metadataBase, OG images, and Schema.org honor NEXT_PUBLIC_SITE_URL and basePath", () => {
  const layout = fs.readFileSync(path.join(rootDir, "app/layout.tsx"), "utf-8");
  const seo = fs.readFileSync(path.join(rootDir, "lib/seo.ts"), "utf-8");
  const schema = fs.readFileSync(path.join(rootDir, "lib/seo/schema-generators.ts"), "utf-8");

  assert.ok(layout.includes("process.env.NEXT_PUBLIC_SITE_URL"), "app/layout.tsx must honor NEXT_PUBLIC_SITE_URL for metadataBase");
  assert.ok(layout.includes("/sitewebcouscousbabel/images/gallery/couscous-royal.jpg"), "app/layout.tsx OG image must include basePath");
  assert.ok(seo.includes("process.env.NEXT_PUBLIC_SITE_URL"), "lib/seo.ts must honor NEXT_PUBLIC_SITE_URL");
  assert.ok(seo.includes("secureUrl: `${siteUrl}${ogImage.url}`"), "lib/seo.ts must emit absolute https:// og:image:secure_url");
  assert.ok(schema.includes("process.env.NEXT_PUBLIC_SITE_URL"), "schema-generators.ts must honor NEXT_PUBLIC_SITE_URL");
  assert.ok(schema.includes('defaultBasePath = "/sitewebcouscousbabel"'), "schema-generators.ts must include /sitewebcouscousbabel defaultBasePath");
});

test("Gallery Lightbox Accessibility Contract: exposes dialog role and Escape dismissal", () => {
  const gallery = fs.readFileSync(path.join(rootDir, "components/gallery/GalleryGrid.tsx"), "utf-8");
  assert.ok(gallery.includes('role="dialog"'), "Gallery lightbox must expose role='dialog'");
  assert.ok(gallery.includes('aria-modal="true"'), "Gallery lightbox must expose aria-modal='true'");
  assert.ok(gallery.includes('"Escape"'), "Gallery lightbox must close on Escape key");
});

test("Netlify Routing Contract: language-aware root redirects and clean short paths", () => {
  const toml = fs.readFileSync(path.join(rootDir, "netlify.toml"), "utf-8");
  assert.ok(toml.includes('@netlify/plugin-nextjs'), "netlify.toml must declare @netlify/plugin-nextjs");
  assert.ok(toml.includes('conditions = {Language = ["en"]}'), "netlify.toml must auto-route English visitors on /");
  assert.ok(toml.includes('conditions = {Language = ["ar"]}'), "netlify.toml must auto-route Arabic visitors on /");
  assert.ok(toml.includes('from = "/menu"'), "netlify.toml must redirect short /menu path");
  assert.ok(toml.includes('from = "/images/*"'), "netlify.toml must redirect /images/* to basePath images");
});
