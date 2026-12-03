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
  LOCATION_MAP_DICTIONARY,
  getLocationMapLabels
} = jiti("../lib/contracts/location-map.ts");

const { businessInfo } = jiti("../data/business.ts");

// ============================================================================
// 1. UNIT TESTS: GEOGRAPHIC CONTRACTS & MULTILINGUAL LABELS
// ============================================================================

test("Contact Map Unit: getLocationMapLabels resolves fr, en, ar and falls back safely on unknown locales", () => {
  const requiredKeys = [
    "kicker",
    "descriptionPrefix",
    "descriptionSuffix",
    "parkingBadge",
    "pickupBadge",
    "copyAddress",
    "addressCopied",
    "mapRegionLabel",
    "mapIframeTitle",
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
    // Ensure removed Plan Interactif / switcher labels are not present
    assert.equal("switchToPlan" in labels, false, `Locale '${locale}' must not define switchToPlan`);
    assert.equal("switchToOsm" in labels, false, `Locale '${locale}' must not define switchToOsm`);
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

test("Contact Map Unit: COUSCOUS_BABEL_LOCATION integrity, OSM bounding box, and CSP origins", () => {
  assert.equal(COUSCOUS_BABEL_LOCATION.address, businessInfo.address);
  assert.equal(COUSCOUS_BABEL_LOCATION.googleMapsDirectionsUrl, businessInfo.mapUrl);
  assert.equal(COUSCOUS_BABEL_LOCATION.latitude, 44.028637);
  assert.equal(COUSCOUS_BABEL_LOCATION.longitude, 1.368609);

  // Bounding box [minLon, minLat, maxLon, maxLat] must enclose establishment coordinates
  const [minLon, minLat, maxLon, maxLat] = COUSCOUS_BABEL_LOCATION.osmBoundingBox;
  assert.ok(
    minLon < COUSCOUS_BABEL_LOCATION.longitude && COUSCOUS_BABEL_LOCATION.longitude < maxLon,
    "OSM bounding box longitude range must enclose establishment longitude"
  );
  assert.ok(
    minLat < COUSCOUS_BABEL_LOCATION.latitude && COUSCOUS_BABEL_LOCATION.latitude < maxLat,
    "OSM bounding box latitude range must enclose establishment latitude"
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
  assert.ok(
    COUSCOUS_BABEL_LOCATION.osmExternalUrl.startsWith("https://www.openstreetmap.org/"),
    "OSM external URL must point to https://www.openstreetmap.org/"
  );

  // CSP Origins whitelist contract
  assert.ok(ALLOWED_MAP_CSP_ORIGINS.frameSrc.includes("https://www.openstreetmap.org"));
  assert.ok(ALLOWED_MAP_CSP_ORIGINS.connectSrc.includes("https://*.tile.openstreetmap.org"));
});

// ============================================================================
// 2. OPENSTREETMAP-ONLY EMBED CONTRACT (NO PLAN INTERACTIF)
// ============================================================================

test("Contact Map Embed Contract: LocationBlock renders OpenStreetMap iframe directly without mode switcher", () => {
  const locationPath = path.join(rootDir, "components/ui/LocationBlock.tsx");
  const content = fs.readFileSync(locationPath, "utf-8");

  // Direct OpenStreetMap iframe with sandbox, lazy loading, and referrer policy
  assert.ok(
    content.includes("src={COUSCOUS_BABEL_LOCATION.osmEmbedUrl}") &&
      content.includes('loading="lazy"') &&
      content.includes('sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"') &&
      content.includes('referrerPolicy="no-referrer-when-downgrade"'),
    "OSM iframe must render COUSCOUS_BABEL_LOCATION.osmEmbedUrl with lazy loading, sandbox (with allow-popups-to-escape-sandbox), and strict referrer policy"
  );

  // No SVG schematic plan or mode switcher
  assert.ok(!content.includes("<svg"), "LocationBlock must not embed a custom SVG schematic map");
  assert.ok(!content.includes("toggleMapMode"), "LocationBlock must not include a map mode switcher");
  assert.ok(!content.includes("interactive-plan"), "LocationBlock must not reference interactive-plan mode");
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

  // Responsive map height: min-h-[380px] on mobile with min-h-[260px] iframe area so wrapped bars never crush OSM on 375px screens
  assert.ok(
    locationContent.includes("min-h-[380px] sm:h-[400px] w-full") &&
      locationContent.includes("min-h-[260px]") &&
      locationContent.includes("overflow-hidden rounded-2xl"),
    "Map viewport container must provide generous responsive height (min-h-[380px] sm:h-[400px] w-full) and min-h-[260px] iframe area with overflow-hidden"
  );

  // Mobile 375px overflow protection on badges, copy address bar, CTA buttons, top bar, and footer bar
  const flexWrapMatches = locationContent.match(/flex-wrap/g) ?? [];
  assert.ok(
    flexWrapMatches.length >= 4,
    "Badges, copy-address bar, CTA buttons, and map status bars must use flex-wrap to prevent horizontal overflow on 375px screens"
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

  // Iframe exposes localized title
  assert.ok(
    content.includes("title={labels.mapIframeTitle}"),
    "OpenStreetMap iframe must expose a localized accessible title"
  );

  // RTL BiDi isolation for Latin address and GPS coordinates in Arabic locale
  const ltrMatches = content.match(/dir="ltr"/g) ?? [];
  assert.ok(
    ltrMatches.length >= 4,
    `Address, map header, and GPS coordinates must enforce dir="ltr" isolation for Arabic RTL integrity (found ${ltrMatches.length})`
  );

  // Phone CTAs preserve LTR digit ordering in RTL
  const ctaContent = fs.readFileSync(path.join(rootDir, "components/ui/CTAButton.tsx"), "utf-8");
  assert.ok(
    ctaContent.includes('dir={href.startsWith("tel:") ? "ltr" : undefined}'),
    "CTAButton must isolate tel: phone numbers with dir='ltr' in RTL layouts"
  );

  // Copy address polite screen-reader announcement
  assert.ok(
    content.includes('aria-live="polite"'),
    "Copy address confirmation must announce politely via aria-live='polite'"
  );

  // Keyboard focus-visible rings (WCAG 2.4.7) across interactive controls (copy address + open external OSM link)
  const focusRingMatches = content.match(/focus-visible:ring-2 focus-visible:ring-amber-400/g) ?? [];
  assert.ok(
    focusRingMatches.length >= 2,
    `Interactive controls must enforce focus-visible:ring-amber-400 (found ${focusRingMatches.length})`
  );
});

// ============================================================================
// 4. LIVE HTTP & MULTILINGUAL CONTACT ROUTE VERIFICATION (/fr, /en, /ar)
// ============================================================================

test("Live HTTP Contact Page Verification: /fr/contact, /en/contact, /ar/contact load with HTTP 200", async () => {
  const locales = ["fr", "en", "ar"];
  const explicitBaseUrl = process.env.LIVE_TEST_BASE_URL?.replace(/\/$/, "");
  const candidateBaseUrls = explicitBaseUrl
    ? [explicitBaseUrl]
    : [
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
      csp.includes("default-src 'self'") && csp.includes("https://www.openstreetmap.org"),
      `/${locale}/contact response must include Content-Security-Policy header allowing OpenStreetMap`
    );

    const html = await res.text();
    assert.ok(
      html.includes("671 Avenue Jean Moulin, 82000 Montauban"),
      `/${locale}/contact HTML must display the establishment address`
    );

    if (explicitBaseUrl) {
      assert.ok(
        html.includes("https://www.openstreetmap.org/export/embed.html"),
        `/${locale}/contact HTML must embed the OpenStreetMap iframe`
      );
      assert.ok(
        !/plan interactif|interactive-plan|toggleMapMode/i.test(html),
        `/${locale}/contact HTML must contain zero traces of removed Plan Interactif`
      );
    }
  }
});
