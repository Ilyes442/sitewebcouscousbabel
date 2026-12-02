import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("Reviews Filter Island: Component exists and implements required filtering states", () => {
  const islandPath = path.join(rootDir, "components/reviews/ReviewsFilterIsland.tsx");
  assert.ok(fs.existsSync(islandPath), "ReviewsFilterIsland.tsx must exist");
  const content = fs.readFileSync(islandPath, "utf-8");

  assert.ok(content.includes('"use client"'), "Must be a client island");
  assert.ok(content.includes("ratingFilter"), "Must handle rating filter state");
  assert.ok(content.includes("platformFilter"), "Must handle platform filter state");
  assert.ok(content.includes('aria-live="polite"'), "Must include screen reader polite live announcements");
  assert.ok(content.includes("focus-visible:ring-2"), "Must include accessible keyboard focus rings");
});

test("Reviews Filter i18n & Dictionaries: All 3 locales include filter dictionaries", () => {
  const locales = ["fr", "en", "ar"];
  const requiredKeys = [
    "filterSectionLabel",
    "ratingLabel",
    "platformLabel",
    "allRatings",
    "fiveStarsOnly",
    "fourStarsAndAbove",
    "allPlatforms",
    "googleVerified",
    "tripadvisorDirect",
    "resultsAnnouncementSingular",
    "resultsAnnouncementPlural",
    "noResultsTitle",
    "noResultsDesc",
    "resetFilters"
  ];

  for (const loc of locales) {
    const dictPath = path.join(rootDir, `lib/i18n/dictionaries/${loc}.ts`);
    const dictContent = fs.readFileSync(dictPath, "utf-8");

    assert.ok(dictContent.includes("filters: {"), `Dictionary ${loc}.ts must contain reviewsPage.filters block`);
    for (const key of requiredKeys) {
      assert.ok(
        dictContent.includes(`${key}:`),
        `Dictionary ${loc}.ts must define filter key: ${key}`
      );
    }
  }
});

test("Reviews Page Integration: app/[locale]/reviews/page.tsx embeds ReviewsFilterIsland", () => {
  const pagePath = path.join(rootDir, "app/[locale]/reviews/page.tsx");
  assert.ok(fs.existsSync(pagePath), "Reviews page must exist");
  const content = fs.readFileSync(pagePath, "utf-8");

  assert.ok(content.includes("ReviewsFilterIsland"), "Reviews page must import and render ReviewsFilterIsland");
});
