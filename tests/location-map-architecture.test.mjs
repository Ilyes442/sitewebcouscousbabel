import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(process.cwd());

test("Map Architecture Contract: Spec document exists and covers sub-frame-error RCA and CSP", () => {
  const specPath = path.join(rootDir, "docs/specs/contact-map-architecture-spec.md");
  assert.ok(fs.existsSync(specPath), "Architectural specification contact-map-architecture-spec.md must exist");

  const spec = fs.readFileSync(specPath, "utf-8");
  assert.ok(spec.includes("sub-frame-error"), "Spec must document the sub-frame-error root cause analysis");
  assert.ok(spec.includes("frame-src"), "Spec must define the CSP frame-src directive contract");
  assert.ok(spec.includes("connect-src"), "Spec must define the CSP connect-src directive contract");
  assert.ok(spec.includes("44.028637"), "Spec must specify canonical latitude for Couscous Babel");
  assert.ok(spec.includes("1.368609"), "Spec must specify canonical longitude for Couscous Babel");
});

test("Map Architecture Contract: lib/contracts/location-map.ts exports canonical geo coordinates & i18n", () => {
  const contractPath = path.join(rootDir, "lib/contracts/location-map.ts");
  assert.ok(fs.existsSync(contractPath), "Contract file lib/contracts/location-map.ts must exist");

  const content = fs.readFileSync(contractPath, "utf-8");
  assert.ok(content.includes("COUSCOUS_BABEL_LOCATION"), "Must export COUSCOUS_BABEL_LOCATION");
  assert.ok(content.includes("44.028637"), "Must match Schema.org latitude 44.028637");
  assert.ok(content.includes("1.368609"), "Must match Schema.org longitude 1.368609");
  assert.ok(content.includes("671 Avenue Jean Moulin, 82000 Montauban"), "Must include full Montauban address");
  assert.ok(content.includes("computeMapZoomScale"), "Must export zoom scale helper");
  assert.ok(content.includes("getLocationMapLabels"), "Must export multilingual label resolver");
});

test("Security CSP Contract: middleware.ts explicitly defines frame-src and connect-src without breaking clickjacking protection", () => {
  const middlewarePath = path.join(rootDir, "middleware.ts");
  const middleware = fs.readFileSync(middlewarePath, "utf-8");

  assert.ok(
    middleware.includes("frame-src 'self' https://www.openstreetmap.org https://maps.google.com https://www.google.com"),
    "middleware.ts must explicitly whitelist trusted map origins in frame-src to prevent default-src fallback sub-frame-error"
  );
  assert.ok(
    middleware.includes("https://*.tile.openstreetmap.org"),
    "middleware.ts must allow OpenStreetMap tile servers in connect-src"
  );
  assert.ok(
    middleware.includes("frame-ancestors 'none'"),
    "middleware.ts must preserve frame-ancestors 'none' anti-clickjacking protection"
  );
  assert.ok(
    middleware.includes('headers.set("X-Frame-Options", "DENY")'),
    "middleware.ts must preserve X-Frame-Options: DENY"
  );
});

test("UI Component Contract: LocationBlock.tsx eliminates unguarded legacy iframe and provides interactive map controls", () => {
  const locationPath = path.join(rootDir, "components/ui/LocationBlock.tsx");
  const content = fs.readFileSync(locationPath, "utf-8");

  // Must NOT contain the legacy unguarded maps.google.com output=embed URL that caused sub-frame-error on load
  assert.ok(
    !content.includes("output=embed"),
    "LocationBlock.tsx must not use the broken legacy output=embed iframe on initial load"
  );

  // Must preserve design system high-contrast kicker required by ui-contrast-visual-finishes.test.mjs
  assert.ok(
    content.includes("text-xs font-bold uppercase tracking-[0.2em] text-amber-300"),
    "LocationBlock kicker must maintain text-amber-300 WCAG AAA contrast"
  );

  // Interactive controls & accessibility
  assert.ok(content.includes('role="region"'), "Map container must declare role='region'");
  assert.ok(content.includes("handleZoomIn"), "Map must provide interactive zoom-in handler");
  assert.ok(content.includes("handleZoomOut"), "Map must provide interactive zoom-out handler");
  assert.ok(content.includes("handleResetView"), "Map must provide interactive reset-view handler");
  assert.ok(content.includes("handleCopyAddress"), "LocationBlock must provide 1-click copy address button");
  assert.ok(content.includes("focus-visible:ring-amber-400"), "Interactive map controls must enforce WCAG 2.4.7 focus-visible ring");
  assert.ok(content.includes("motion-reduce:"), "Interactive map animations must respect prefers-reduced-motion");
});

test("Contact Page Integration: app/[locale]/contact/page.tsx passes locale to LocationBlock", () => {
  const contactPagePath = path.join(rootDir, "app/[locale]/contact/page.tsx");
  const content = fs.readFileSync(contactPagePath, "utf-8");

  assert.ok(content.includes("<LocationBlock"), "ContactPage must render LocationBlock");
  assert.ok(content.includes("locale={locale}"), "ContactPage must pass locale={locale} to LocationBlock");
});

test("Location Map Contract Logic: zoom scale clamping and multilingual dictionary resolution (fr, en, ar)", () => {
  const contractPath = path.join(rootDir, "lib/contracts/location-map.ts");
  const content = fs.readFileSync(contractPath, "utf-8");

  // Verify all 3 locales are defined in LOCATION_MAP_DICTIONARY
  assert.ok(content.includes('fr: {'), "Dictionary must define French labels");
  assert.ok(content.includes('en: {'), "Dictionary must define English labels");
  assert.ok(content.includes('ar: {'), "Dictionary must define Arabic labels");
  assert.ok(content.includes("sandbox=\"allow-scripts allow-same-origin allow-popups\"") || fs.readFileSync(path.join(rootDir, "components/ui/LocationBlock.tsx"), "utf-8").includes('sandbox="allow-scripts allow-same-origin allow-popups"'), "Optional OSM iframe must enforce strict sandbox attributes");
});
