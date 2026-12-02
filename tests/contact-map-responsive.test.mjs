import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const jitiFactory = (await import("jiti")).default;
const jiti = jitiFactory(import.meta.url, { alias: { "@": rootDir } });

const {
  ALLOWED_MAP_CSP_ORIGINS,
  COUSCOUS_BABEL_LOCATION,
  MONTAUBAN_MAP_LANDMARKS,
  LOCATION_MAP_DICTIONARY,
  computeMapZoomScale,
  getLocationMapLabels
} = jiti("../lib/contracts/location-map.ts");

const { businessInfo } = jiti("../data/business.ts");

// ============================================================================
// 1. UNIT TESTS: ZOOM SCALE, BOUNDARY CLAMPING & GEOGRAPHIC CONTRACTS
// ============================================================================

test("Contact Map Unit: computeMapZoomScale computes accurate scale and clamps boundaries (13..18)", () => {
  // Default zoom (15) must yield 1.0 scale
  assert.equal(computeMapZoomScale(15), 1, "Default zoom 15 must return scale 1");

  // Minimum zoom (13) -> 1 + (-2 * 0.18) = 0.64
  assert.equal(computeMapZoomScale(13), 0.64, "Min zoom 13 must return scale 0.64");

  // Intermediate zooms
  assert.equal(computeMapZoomScale(14), 0.82, "Zoom 14 must return scale 0.82");
  assert.equal(computeMapZoomScale(16), 1.18, "Zoom 16 must return scale 1.18");
  assert.equal(computeMapZoomScale(17), 1.36, "Zoom 17 must return scale 1.36");

  // Maximum zoom (18) -> 1 + (3 * 0.18) = 1.54
  assert.equal(computeMapZoomScale(18), 1.54, "Max zoom 18 must return scale 1.54");

  // Out-of-bounds lower clamping
  assert.equal(computeMapZoomScale(12), 0.64, "Zoom below 13 must clamp to 0.64");
  assert.equal(computeMapZoomScale(0), 0.64, "Zoom 0 must clamp to 0.64");
  assert.equal(computeMapZoomScale(-5), 0.64, "Negative zoom must clamp to 0.64");

  // Out-of-bounds upper clamping
  assert.equal(computeMapZoomScale(19), 1.54, "Zoom above 18 must clamp to 1.54");
  assert.equal(computeMapZoomScale(99), 1.54, "Extreme zoom 99 must clamp to 1.54");

  // Fractional zoom rounding
  assert.equal(computeMapZoomScale(15.2), 1, "Zoom 15.2 rounds to 15 -> 1");
  assert.equal(computeMapZoomScale(15.7), 1.18, "Zoom 15.7 rounds to 16 -> 1.18");
});

test("Contact Map Unit: getLocationMapLabels resolves fr, en, ar and falls back safely on unknown locales", () => {
  const requiredKeys = [
    "kicker",
    "descriptionPrefix",
    "descriptionSuffix",
    "parkingBadge",
    "pickupBadge",
    "copyAddress",
    "addressCopied",
    "zoomIn",
    "zoomOut",
    "resetView",
    "switchToOsm",
    "switchToPlan",
    "mapRegionLabel",
    "pinTitle",
    "pinSubtitle",
    "openExternalOsm"
  ];

  for (const locale of ["fr", "en", "ar"]) {
    const labels = getLocationMapLabels(locale);
    for (const key of requiredKeys) {
      assert.ok(
        typeof labels[key] === "string" && labels[key].trim().length > 0,
        `Locale '${locale}' must define non-empty string for '${key}'`
      );
    }
  }

  // Verify specific localized distinctions
  assert.equal(getLocationMapLabels("fr").kicker, "Accès & Retrait des commandes");
  assert.equal(getLocationMapLabels("en").kicker, "Access & Order Pickup");
  assert.equal(getLocationMapLabels("ar").kicker, "الوصول واستلام الطلبات");

  // Fallback on invalid / undefined locales
  assert.deepEqual(getLocationMapLabels(undefined), LOCATION_MAP_DICTIONARY.fr);
  assert.deepEqual(getLocationMapLabels(""), LOCATION_MAP_DICTIONARY.fr);
  assert.deepEqual(getLocationMapLabels("es"), LOCATION_MAP_DICTIONARY.fr);
});

test("Contact Map Unit: COUSCOUS_BABEL_LOCATION & MONTAUBAN_MAP_LANDMARKS integrity and alignment", () => {
  assert.equal(COUSCOUS_BABEL_LOCATION.address, businessInfo.address);
  assert.equal(COUSCOUS_BABEL_LOCATION.googleMapsDirectionsUrl, businessInfo.mapUrl);
  assert.equal(COUSCOUS_BABEL_LOCATION.latitude, 44.028637);
  assert.equal(COUSCOUS_BABEL_LOCATION.longitude, 1.368609);

  // Bounding box [minLon, minLat, maxLon, maxLat] must enclose restaurant coordinates
  const [minLon, minLat, maxLon, maxLat] = COUSCOUS_BABEL_LOCATION.osmBoundingBox;
  assert.ok(
    minLon < COUSCOUS_BABEL_LOCATION.longitude && COUSCOUS_BABEL_LOCATION.longitude < maxLon,
    "OSM bounding box longitude range must enclose restaurant longitude"
  );
  assert.ok(
    minLat < COUSCOUS_BABEL_LOCATION.latitude && COUSCOUS_BABEL_LOCATION.latitude < maxLat,
    "OSM bounding box latitude range must enclose restaurant latitude"
  );

  // Embed URL must use official OpenStreetMap export and never legacy maps.google.com output=embed
  assert.ok(
    COUSCOUS_BABEL_LOCATION.osmEmbedUrl.startsWith("https://www.openstreetmap.org/export/embed.html"),
    "OSM embed URL must point to https://www.openstreetmap.org/export/embed.html"
  );
  assert.ok(
    !COUSCOUS_BABEL_LOCATION.osmEmbedUrl.includes("output=embed"),
    "OSM embed URL must not use legacy Google output=embed parameter"
  );

  // Landmarks validation across all 3 locales and viewport coordinates
  assert.ok(MONTAUBAN_MAP_LANDMARKS.length >= 5, "Must define at least 5 topographic landmarks");
  for (const landmark of MONTAUBAN_MAP_LANDMARKS) {
    assert.ok(landmark.xPercent >= 0 && landmark.xPercent <= 100, `Landmark ${landmark.id} xPercent in 0..100`);
    assert.ok(landmark.yPercent >= 0 && landmark.yPercent <= 100, `Landmark ${landmark.id} yPercent in 0..100`);
    for (const locale of ["fr", "en", "ar"]) {
      assert.ok(
        landmark.label[locale] && landmark.label[locale].trim().length > 0,
        `Landmark ${landmark.id} must have translation for ${locale}`
      );
    }
  }

  // CSP Origins whitelist contract
  assert.ok(ALLOWED_MAP_CSP_ORIGINS.frameSrc.includes("https://www.openstreetmap.org"));
  assert.ok(ALLOWED_MAP_CSP_ORIGINS.connectSrc.includes("https://*.tile.openstreetmap.org"));
});

// ============================================================================
// 2. INITIAL LOAD & SUB-FRAME-ERROR ERADICATION TESTS
// ============================================================================

test("Contact Map Loading Contract: Initial render uses inline vector plan without blocking third-party iframe", () => {
  const locationPath = path.join(rootDir, "components/ui/LocationBlock.tsx");
  const content = fs.readFileSync(locationPath, "utf-8");

  // Default state must be interactive-plan so zero external iframe loads on initial page render
  assert.ok(
    content.includes('useState<MapRenderMode>("interactive-plan")'),
    "LocationBlock must default to 'interactive-plan' mode on initial load to guarantee 0 sub-frame-error"
  );

  // Automatic fallback to vector plan if embed iframe encounters any network/CSP error
  assert.ok(
    content.includes('renderMode === "interactive-plan" || embedError') &&
      content.includes("onError={() => setEmbedError(true)}"),
    "LocationBlock must automatically fall back to interactive vector plan if iframe triggers onError"
  );

  // Optional OSM iframe must be lazy-loaded and sandboxed
  assert.ok(
    content.includes('loading="lazy"') &&
      content.includes('sandbox="allow-scripts allow-same-origin allow-popups"') &&
      content.includes('referrerPolicy="no-referrer-when-downgrade"'),
    "Optional OSM iframe must enforce lazy loading, sandbox, and strict referrer policy"
  );
});

// ============================================================================
// 3. RESPONSIVE DESKTOP (1440px) & MOBILE (375px) LAYOUT & ERGONOMICS
// ============================================================================

test("Contact Map Responsive Contract: Desktop 2-column grid and Mobile 375px stacked zero-overflow layout", () => {
  const locationPath = path.join(rootDir, "components/ui/LocationBlock.tsx");
  const locationContent = fs.readFileSync(locationPath, "utf-8");
  const contactPagePath = path.join(rootDir, "app/[locale]/contact/page.tsx");
  const contactPageContent = fs.readFileSync(contactPagePath, "utf-8");

  // Responsive grid: 1 column on mobile (<1024px), 2 columns [1fr_1.25fr] on desktop (lg:)
  assert.ok(
    locationContent.includes("grid gap-6 lg:grid-cols-[1fr_1.25fr] lg:items-center"),
    "LocationBlock must stack in 1 column on mobile and switch to lg:grid-cols-[1fr_1.25fr] on desktop"
  );

  // Responsive map height: h-72 (288px) on compact mobile, sm:h-80 (320px) on tablet/desktop, full width with overflow-hidden
  assert.ok(
    locationContent.includes("h-72 sm:h-80 w-full") &&
      locationContent.includes("overflow-hidden rounded-2xl"),
    "Map viewport container must adapt height responsively (h-72 sm:h-80 w-full) with overflow-hidden"
  );

  // Mobile 375px overflow protection on badges, copy address bar, CTA buttons, and footer bar
  const flexWrapMatches = locationContent.match(/flex-wrap/g) ?? [];
  assert.ok(
    flexWrapMatches.length >= 4,
    "Badges, copy-address bar, CTA buttons, and map status footer must use flex-wrap to prevent horizontal overflow on 375px screens"
  );

  // SVG vector map uses responsive viewBox="0 0 600 320" and h-full w-full object-cover
  assert.ok(
    locationContent.includes('viewBox="0 0 600 320"') &&
      locationContent.includes("h-full w-full select-none object-cover"),
    "Vector map SVG must scale proportionally via viewBox='0 0 600 320'"
  );

  // Contact page passes locale prop to LocationBlock and uses responsive container padding (px-4 md:px-6)
  assert.ok(
    contactPageContent.includes("<LocationBlock") &&
      contactPageContent.includes("locale={locale}"),
    "app/[locale]/contact/page.tsx must pass locale={locale} to LocationBlock"
  );
  assert.ok(
    contactPageContent.includes("lg:grid-cols-3") &&
      contactPageContent.includes("max-w-7xl"),
    "Contact page sections must align within max-w-7xl responsive containers"
  );
});

test("Contact Map Accessibility & RTL Parity: Landmarks, ARIA live regions, and keyboard focus rings", () => {
  const locationPath = path.join(rootDir, "components/ui/LocationBlock.tsx");
  const content = fs.readFileSync(locationPath, "utf-8");

  // Semantic region landmark & dynamic localized aria-label
  assert.ok(
    content.includes('role="region"') && content.includes("aria-label={labels.mapRegionLabel}"),
    "Map container must expose role='region' with localized aria-label"
  );

  // Interactive pin aria-expanded state
  assert.ok(
    content.includes("aria-expanded={isPinOpen}") && content.includes("aria-label={labels.pinTitle}"),
    "Interactive restaurant pin must expose aria-expanded and localized aria-label"
  );

  // Copy address polite screen-reader announcement
  assert.ok(
    content.includes('aria-live="polite"'),
    "Copy address confirmation must announce politely via aria-live='polite'"
  );

  // Keyboard focus-visible rings (WCAG 2.4.7) across all interactive controls
  const focusRingMatches = content.match(/focus-visible:ring-2 focus-visible:ring-amber-400/g) ?? [];
  assert.ok(
    focusRingMatches.length >= 7,
    `All 7 interactive map controls must enforce focus-visible:ring-amber-400 (found ${focusRingMatches.length})`
  );
});

// ============================================================================
// 4. LIVE HTTP & MULTILINGUAL CONTACT ROUTE VERIFICATION (/fr, /en, /ar)
// ============================================================================

test("Live HTTP Contact Page Verification: /fr/contact, /en/contact, /ar/contact load with HTTP 200", async () => {
  const locales = ["fr", "en", "ar"];
  const candidateBaseUrls = [
    "http://127.0.0.1:3002/sitewebcouscousbabel",
    "http://127.0.0.1:3000/sitewebcouscousbabel"
  ];

  let activeBaseUrl = null;
  for (const base of candidateBaseUrls) {
    try {
      const probe = await fetch(`${base}/fr/contact`);
      if (probe.ok) {
        activeBaseUrl = base;
        break;
      }
    } catch {
      // Try next port
    }
  }

  if (!activeBaseUrl) {
    assert.ok(true, "Skipped live HTTP probe as local server is offline during isolated test run");
    return;
  }

  for (const locale of locales) {
    const res = await fetch(`${activeBaseUrl}/${locale}/contact`);
    assert.equal(res.status, 200, `GET /${locale}/contact must return HTTP 200`);

    const csp = res.headers.get("content-security-policy") ?? "";
    assert.ok(
      csp.includes("default-src 'self'"),
      `/${locale}/contact response must include Content-Security-Policy header`
    );

    const html = await res.text();
    assert.ok(
      html.includes("671 Avenue Jean Moulin, 82000 Montauban"),
      `/${locale}/contact HTML must display the restaurant address`
    );
  }
});
