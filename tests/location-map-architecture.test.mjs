import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(process.cwd());

test("Map Architecture Contract: Spec document exists and covers sub-frame-error RCA, OpenStreetMap-only mode, and CSP", () => {
  const specPath = path.join(rootDir, "docs/specs/contact-map-architecture-spec.md");
  assert.ok(fs.existsSync(specPath), "Architectural specification contact-map-architecture-spec.md must exist");

  const spec = fs.readFileSync(specPath, "utf-8");
  assert.ok(spec.includes("sub-frame-error"), "Spec must document the sub-frame-error root cause analysis");
  assert.ok(spec.includes("frame-src"), "Spec must define the CSP frame-src directive contract");
  assert.ok(spec.includes("connect-src"), "Spec must define the CSP connect-src directive contract");
  assert.ok(spec.includes("44.028637"), "Spec must specify canonical latitude for Couscous Babel");
  assert.ok(spec.includes("1.368609"), "Spec must specify canonical longitude for Couscous Babel");
  assert.ok(spec.includes("OpenStreetMap"), "Spec must document the OpenStreetMap integration");
  assert.ok(!/plan interactif/i.test(spec), "Spec must not reference removed Plan Interactif mode");
});

test("Map Architecture Contract: lib/contracts/location-map.ts exports canonical geo coordinates & i18n without schematic plan artifacts", () => {
  const contractPath = path.join(rootDir, "lib/contracts/location-map.ts");
  assert.ok(fs.existsSync(contractPath), "Contract file lib/contracts/location-map.ts must exist");

  const content = fs.readFileSync(contractPath, "utf-8");
  assert.ok(content.includes("COUSCOUS_BABEL_LOCATION"), "Must export COUSCOUS_BABEL_LOCATION");
  assert.ok(content.includes("44.028637"), "Must match Schema.org latitude 44.028637");
  assert.ok(content.includes("1.368609"), "Must match Schema.org longitude 1.368609");
  assert.ok(content.includes("671 Avenue Jean Moulin, 82000 Montauban"), "Must include full Montauban address");
  assert.ok(content.includes("getLocationMapLabels"), "Must export multilingual label resolver");

  // Removed schematic/interactive plan artifacts must not exist
  for (const forbidden of [
    "interactive-plan",
    "Plan Interactif",
    "Interactive Plan",
    "المخطط التفاعلي",
    "switchToPlan",
    "switchToOsm",
    "MapRenderMode",
    "MONTAUBAN_MAP_LANDMARKS",
    "computeMapZoomScale"
  ]) {
    assert.ok(
      !content.includes(forbidden),
      `lib/contracts/location-map.ts must not contain removed artifact '${forbidden}'`
    );
  }
});

test("Security CSP Contract: middleware.ts explicitly defines frame-src and connect-src without breaking clickjacking protection", () => {
  const middlewarePath = path.join(rootDir, "middleware.ts");
  const middleware = fs.readFileSync(middlewarePath, "utf-8");

  assert.ok(
    middleware.includes("frame-src 'self' https://www.openstreetmap.org"),
    "middleware.ts must explicitly whitelist https://www.openstreetmap.org in frame-src to prevent default-src fallback sub-frame-error"
  );
  assert.ok(
    !middleware.includes("https://maps.google.com"),
    "middleware.ts frame-src must not retain legacy Google Maps iframe origins"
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

test("UI Component Contract: LocationBlock.tsx renders OpenStreetMap embed only, without legacy Google iframe or Plan Interactif", () => {
  const locationPath = path.join(rootDir, "components/ui/LocationBlock.tsx");
  const content = fs.readFileSync(locationPath, "utf-8");

  // Must NOT contain legacy maps.google.com output=embed URL
  assert.ok(
    !content.includes("output=embed"),
    "LocationBlock.tsx must not use the broken legacy output=embed iframe"
  );

  // Must render official OpenStreetMap embed iframe with strict sandbox & lazy loading
  assert.ok(
    content.includes("src={COUSCOUS_BABEL_LOCATION.osmEmbedUrl}"),
    "LocationBlock.tsx must embed COUSCOUS_BABEL_LOCATION.osmEmbedUrl directly"
  );
  assert.ok(
    content.includes('sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"'),
    "OSM iframe must enforce strict sandbox attributes while allowing outbound OSM attribution links to escape sandbox"
  );
  assert.ok(
    content.includes('loading="lazy"') &&
      content.includes('referrerPolicy="no-referrer-when-downgrade"'),
    "OSM iframe must enforce lazy loading and strict referrer policy"
  );

  // Must NOT contain any trace of the removed vector/schematic Plan Interactif mode or switcher
  for (const forbidden of [
    "interactive-plan",
    "toggleMapMode",
    "Plan Interactif",
    "Interactive Plan",
    "MONTAUBAN_MAP_LANDMARKS",
    "computeMapZoomScale",
    "babel-map-grid",
    "handleZoomIn",
    "handleZoomOut",
    "handleResetView"
  ]) {
    assert.ok(
      !content.includes(forbidden),
      `LocationBlock.tsx must not contain removed interactive plan code '${forbidden}'`
    );
  }

  // Must preserve design system high-contrast kicker required by ui-contrast-visual-finishes.test.mjs
  assert.ok(
    content.includes("text-xs font-bold uppercase tracking-[0.2em] text-amber-300"),
    "LocationBlock kicker must maintain text-amber-300 WCAG AAA contrast"
  );

  // Controls & accessibility
  assert.ok(content.includes('role="region"'), "Map container must declare role='region'");
  assert.ok(content.includes("handleCopyAddress"), "LocationBlock must provide 1-click copy address button");
  assert.ok(content.includes("focus-visible:ring-amber-400"), "Map controls must enforce WCAG 2.4.7 focus-visible ring");
});

test("Contact Page Integration: app/[locale]/contact/page.tsx passes locale to LocationBlock", () => {
  const contactPagePath = path.join(rootDir, "app/[locale]/contact/page.tsx");
  const content = fs.readFileSync(contactPagePath, "utf-8");

  assert.ok(content.includes("<LocationBlock"), "ContactPage must render LocationBlock");
  assert.ok(content.includes("locale={locale}"), "ContactPage must pass locale={locale} to LocationBlock");
});

test("Location Map Contract Logic: multilingual dictionary defines fr, en, and ar labels", () => {
  const contractPath = path.join(rootDir, "lib/contracts/location-map.ts");
  const content = fs.readFileSync(contractPath, "utf-8");

  assert.ok(content.includes("fr: {"), "Dictionary must define French labels");
  assert.ok(content.includes("en: {"), "Dictionary must define English labels");
  assert.ok(content.includes("ar: {"), "Dictionary must define Arabic labels");
});
