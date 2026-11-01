import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("Suggestions Data Contract: dailySuggestions, freshnessPillars and restaurantNews integrity", () => {
  const filePath = path.join(rootDir, "data/suggestions.ts");
  assert.ok(fs.existsSync(filePath), "data/suggestions.ts must exist");
  const content = fs.readFileSync(filePath, "utf-8");

  // Exports check
  assert.ok(content.includes("export const dailySuggestions"), "Must export dailySuggestions array");
  assert.ok(content.includes("export const freshnessPillars"), "Must export freshnessPillars array");
  assert.ok(content.includes("export const restaurantNews"), "Must export restaurantNews array");

  // Check required localized languages in dishes
  const requiredLocales = ["fr:", "en:", "ar:"];
  for (const loc of requiredLocales) {
    assert.ok(content.includes(loc), `Data must contain localized translations for ${loc}`);
  }

  // Check that declared images exist in public/
  const imageMatches = [...content.matchAll(/image:\s*"\/sitewebcouscousbabel\/([^"]+)"/g)];
  assert.ok(imageMatches.length > 0, "Must declare local dish images");
  for (const match of imageMatches) {
    const relativePath = match[1];
    const diskPath = path.join(rootDir, "public", relativePath);
    assert.ok(fs.existsSync(diskPath), `Referenced image ${relativePath} must exist on disk at ${diskPath}`);
  }
});

test("i18n Contract: All 3 dictionaries include full suggestions strings", () => {
  const locales = ["fr", "en", "ar"];
  const requiredKeys = [
    "kicker",
    "title",
    "subtitle",
    "freshnessBadge",
    "freshnessTitle",
    "freshnessSubtitle",
    "newsKicker",
    "newsTitle",
    "newsSubtitle",
    "availableToday",
    "orderDirect",
    "callToReserve",
    "viewFreshSpecials",
    "dailyMarketBadge"
  ];

  for (const loc of locales) {
    const dictPath = path.join(rootDir, `lib/i18n/dictionaries/${loc}.ts`);
    const dictContent = fs.readFileSync(dictPath, "utf-8");

    assert.ok(dictContent.includes("suggestions: {"), `Dictionary ${loc}.ts must contain suggestions block`);
    for (const key of requiredKeys) {
      assert.ok(
        dictContent.includes(`${key}:`),
        `Dictionary ${loc}.ts must define suggestions key: ${key}`
      );
    }
  }
});

test("UI & Accessibility Contract: ChefSuggestionsEncart component architecture", () => {
  const compPath = path.join(rootDir, "components/menu/ChefSuggestionsEncart.tsx");
  assert.ok(fs.existsSync(compPath), "ChefSuggestionsEncart component must exist");
  const content = fs.readFileSync(compPath, "utf-8");

  // Landmark semantics
  assert.ok(content.includes('role="region"'), "Must specify role='region' landmark for accessibility");
  assert.ok(
    content.includes('aria-label="Suggestions du moment et fraîcheur de la carte"'),
    "Must specify descriptive aria-label"
  );
  assert.ok(content.includes('id="suggestions-du-moment"'), "Must provide deep-linkable id anchor");

  // WCAG AAA Contrast palette compliance
  assert.ok(content.includes("text-amber-300"), "Must use high-contrast text-amber-300 for badges and accents");
  assert.ok(content.includes("text-amber-50"), "Must use text-amber-50 for headings on dark backgrounds");
  assert.ok(content.includes("bg-[#14100D]") || content.includes("dark-shell"), "Must use dark-shell background");

  // Visual & responsive attributes
  assert.ok(content.includes("<Image"), "Must use Next.js optimized Image component");
  assert.ok(content.includes("sizes="), "Image must specify responsive sizes attribute");
  assert.ok(content.includes("grid"), "Must provide responsive grid layout for specials and pillars");

  // CTAs
  assert.ok(content.includes("CTAButton"), "Must embed CTAButton for ordering / calling");
  assert.ok(content.includes("businessInfo.callHref"), "Must link to restaurant phone number for orders");
});

test("Page Integration Contract: Menu and Home pages embed ChefSuggestionsEncart", () => {
  const menuPage = fs.readFileSync(path.join(rootDir, "app/[locale]/menu/page.tsx"), "utf-8");
  assert.ok(
    menuPage.includes("<ChefSuggestionsEncart"),
    "Menu page must render <ChefSuggestionsEncart>"
  );
  assert.ok(
    menuPage.includes('variant="full"'),
    "Menu page must render full variant with specials and freshness pillars"
  );

  const homePage = fs.readFileSync(path.join(rootDir, "app/[locale]/page.tsx"), "utf-8");
  assert.ok(
    homePage.includes("<ChefSuggestionsEncart"),
    "Home page must render <ChefSuggestionsEncart>"
  );
  assert.ok(
    homePage.includes('variant="compact"'),
    "Home page must render compact variant with daily specials and news"
  );
});

test("HTTP Live Routing: Verification of Suggestions section on live server", async () => {
  const resMenu = await fetch("http://127.0.0.1/sitewebcouscousbabel/fr/menu");
  assert.equal(resMenu.status, 200, "Menu page must return HTTP 200");
  const menuHtml = await resMenu.text();
  assert.ok(
    menuHtml.includes("suggestions-du-moment") || menuHtml.includes("Suggestions du Moment"),
    "Menu page response should include Suggestions du Moment section"
  );

  const resHome = await fetch("http://127.0.0.1/sitewebcouscousbabel/fr");
  assert.equal(resHome.status, 200, "Home page must return HTTP 200");
  const homeHtml = await resHome.text();
  assert.ok(
    homeHtml.includes("suggestions-du-moment") || homeHtml.includes("Suggestions"),
    "Home page response should include Suggestions section"
  );
});
