import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

// 1. Static Architecture and Server-Driven Island Contract Audit
test("MenuInteractiveView static architecture: strict Client Island with useTransition", () => {
  const compPath = path.join(rootDir, "components/menu/MenuInteractiveView.tsx");
  const compContent = fs.readFileSync(compPath, "utf-8");

  // 1. Must be declared as client component
  assert.ok(
    compContent.startsWith('"use client"') || compContent.startsWith("'use client'"),
    "MenuInteractiveView must be a client island with 'use client' directive"
  );

  // 2. Must import and use useTransition for non-blocking URL synchronization
  assert.ok(
    compContent.includes("useTransition"),
    "MenuInteractiveView must import and utilize React useTransition hook"
  );
  assert.ok(
    compContent.includes("startTransition"),
    "MenuInteractiveView must wrap URL navigation in startTransition callback"
  );

  // 3. Must use router.replace with { scroll: false }
  assert.ok(
    compContent.includes("router.replace"),
    "Must use router.replace to avoid polluting history on every keystroke"
  );
  assert.ok(
    compContent.includes("scroll: false"),
    "Must set scroll: false to prevent scrolling to top during search/filter"
  );

  // 4. Must support URL query params q, category (and cat)
  assert.ok(
    compContent.includes("searchParams?.get(\"category\")") ||
    compContent.includes("searchParams.get(\"category\")"),
    "Must inspect 'category' search parameter"
  );
  assert.ok(
    compContent.includes("searchParams?.get(\"q\")") ||
    compContent.includes("searchParams.get(\"q\")"),
    "Must inspect 'q' search parameter"
  );
  assert.ok(
    compContent.includes("searchParams?.get(\"filter\")") ||
    compContent.includes("searchParams.get(\"filter\")"),
    "Must inspect 'filter' search parameter"
  );
});

test("Menu page Next.js 15 Suspense Boundary encapsulation", () => {
  const pagePath = path.join(rootDir, "app/[locale]/menu/page.tsx");
  const pageContent = fs.readFileSync(pagePath, "utf-8");

  // Page must NOT be a client component
  assert.equal(
    pageContent.includes('"use client"') || pageContent.includes("'use client'"),
    false,
    "app/[locale]/menu/page.tsx must remain an async Server Component (RSC First)"
  );

  // Page must encapsulate MenuInteractiveView within Suspense
  assert.ok(
    pageContent.includes("<Suspense"),
    "MenuInteractiveView must be wrapped in <Suspense> boundary"
  );
  assert.ok(
    pageContent.includes("MenuSkeleton"),
    "Suspense fallback must use MenuSkeleton"
  );
});

test("MenuInteractiveView WAI-ARIA and accessibility compliance", () => {
  const compPath = path.join(rootDir, "components/menu/MenuInteractiveView.tsx");
  const compContent = fs.readFileSync(compPath, "utf-8");

  // Search region and input semantics
  assert.ok(compContent.includes('role="search"'), "Must provide search landmark role='search'");
  assert.ok(compContent.includes('role="searchbox"'), "Input must have role='searchbox'");
  assert.ok(compContent.includes('aria-label='), "Must provide aria-label for accessibility");
  assert.ok(compContent.includes('aria-pressed='), "Filter buttons must have aria-pressed attribute");
  assert.ok(
    compContent.includes('aria-live="polite"'),
    "Live results counter must have aria-live='polite'"
  );
  assert.ok(
    compContent.includes('aria-atomic="true"'),
    "Live results counter must have aria-atomic='true'"
  );
  assert.ok(
    compContent.includes('aria-busy={isPending}'),
    "Live results counter or search region must convey transition state via aria-busy"
  );
  assert.ok(
    compContent.includes('dir={isRtl ? "rtl" : "ltr"}'),
    "Component container must adjust reading direction for RTL locales (Arabic)"
  );
});

// 2. Logic, Normalization & Filtering Unit Tests
test("normalizeText logic handles accents, Arabic tashkeel, and casing", async () => {
  const jitiFactory = (await import("jiti")).default;
  const loadModule = jitiFactory(import.meta.url, { alias: { "@": rootDir } });
  const { normalizeText } = loadModule("../components/menu/menu-filter-utils.ts");

  assert.equal(normalizeText(""), "");
  assert.equal(normalizeText("  Couscous  "), "couscous");
  assert.equal(normalizeText("LÉGUMES & Épices"), "legumes & epices");
  assert.equal(normalizeText("Crêpe Pérsillée à l'agneau"), "crepe persillee a l'agneau");
  // Arabic tashkeel removal
  assert.equal(normalizeText("كُسْكُسٌ"), "كسكس");
  assert.equal(normalizeText("طَاجِينٌ بِالبَرْقُوقِ"), "طاجين بالبرقوق");
});

test("filterMenuItems faceted logic and search combinations", async () => {
  const jitiFactory = (await import("jiti")).default;
  const loadModule = jitiFactory(import.meta.url, { alias: { "@": rootDir } });
  const { filterMenuItems } = loadModule("../components/menu/menu-filter-utils.ts");
  const { menuCategories } = loadModule("../data/menu.ts");

  // Flatten items with category info like MenuInteractiveView does
  const allItems = [];
  menuCategories.forEach((cat) => {
    cat.items.forEach((item) => {
      allItems.push({
        ...item,
        categoryId: cat.id,
        categoryName: cat.name.fr
      });
    });
  });

  const totalItemsCount = allItems.length;
  assert.ok(totalItemsCount > 10, "Menu categories should contain catalog dishes");

  // Test 1: No filters applied returns all items
  const allDishes = filterMenuItems(allItems, {
    category: "all",
    filterType: "all",
    query: "",
    locale: "fr"
  });
  assert.equal(allDishes.length, totalItemsCount);

  // Test 2: Category filter 'couscous'
  const couscousOnly = filterMenuItems(allItems, {
    category: "couscous",
    filterType: "all",
    query: "",
    locale: "fr"
  });
  assert.ok(couscousOnly.length > 0);
  assert.ok(couscousOnly.every((dish) => dish.categoryId === "couscous"));

  // Test 3: Faceted filter 'popular'
  const popularDishes = filterMenuItems(allItems, {
    category: "all",
    filterType: "popular",
    query: "",
    locale: "fr"
  });
  assert.ok(popularDishes.length > 0);
  assert.ok(popularDishes.every((dish) => dish.popular === true));
  assert.ok(popularDishes.some((dish) => dish.id === "couscous-royal"));

  // Test 4: Faceted filter 'veggie'
  const veggieDishes = filterMenuItems(allItems, {
    category: "all",
    filterType: "veggie",
    query: "",
    locale: "fr"
  });
  assert.ok(veggieDishes.length > 0);
  assert.ok(veggieDishes.some((dish) => dish.id === "couscous-legumes"));
  assert.ok(veggieDishes.some((dish) => dish.id === "taboule-libanais"));
  assert.ok(veggieDishes.some((dish) => dish.id === "makrout"));
  // Meat dishes must NOT be in veggie
  assert.equal(veggieDishes.some((dish) => dish.id === "couscous-poulet"), false);
  assert.equal(veggieDishes.some((dish) => dish.id === "tajine-agneau-olives"), false);

  // Test 5: Faceted filter 'preorder'
  const preorderDishes = filterMenuItems(allItems, {
    category: "all",
    filterType: "preorder",
    query: "",
    locale: "fr"
  });
  assert.ok(preorderDishes.length > 0);
  assert.ok(preorderDishes.every((dish) => dish.preOrder === true));
  assert.ok(preorderDishes.some((dish) => dish.id === "tajine-poulet-pruneaux"));

  // Test 6: Faceted filter 'halal'
  const halalDishes = filterMenuItems(allItems, {
    category: "all",
    filterType: "halal",
    query: "",
    locale: "fr"
  });
  assert.equal(halalDishes.length, totalItemsCount);

  // Test 7: Accent-insensitive text search ("legumes" matches "Couscous légumes")
  const searchAccents = filterMenuItems(allItems, {
    category: "all",
    filterType: "all",
    query: "legumes",
    locale: "fr"
  });
  assert.ok(searchAccents.length > 0);
  assert.ok(searchAccents.some((dish) => dish.id === "couscous-legumes"));

  // Test 8: Instant search across descriptions ("pruneaux" matches tajine)
  const searchDesc = filterMenuItems(allItems, {
    category: "all",
    filterType: "all",
    query: "pruneaux",
    locale: "fr"
  });
  assert.ok(searchDesc.some((dish) => dish.id === "tajine-poulet-pruneaux"));

  // Test 9: Combined filter: Category 'tajines' + popular
  const combinedTajines = filterMenuItems(allItems, {
    category: "tajines",
    filterType: "popular",
    query: "",
    locale: "fr"
  });
  assert.ok(combinedTajines.length > 0);
  assert.ok(combinedTajines.every((dish) => dish.categoryId === "tajines" && dish.popular));

  // Test 10: Multi-lingual search: English query on English locale
  const searchEnglish = filterMenuItems(allItems, {
    category: "all",
    filterType: "all",
    query: "chicken",
    locale: "en"
  });
  assert.ok(searchEnglish.some((dish) => dish.id.includes("poulet")));

  // Test 11: Non-matching search query yields empty result
  const noMatches = filterMenuItems(allItems, {
    category: "all",
    filterType: "all",
    query: "xyznonexistentdish123",
    locale: "fr"
  });
  assert.equal(noMatches.length, 0);
});

test("buildMenuQueryString clean URL serialization", async () => {
  const jitiFactory = (await import("jiti")).default;
  const loadModule = jitiFactory(import.meta.url, { alias: { "@": rootDir } });
  const { buildMenuQueryString } = loadModule("../components/menu/menu-filter-utils.ts");

  // Defaults should produce empty string
  assert.equal(
    buildMenuQueryString({ category: "all", filter: "all", query: "" }),
    ""
  );

  // Only category
  assert.equal(
    buildMenuQueryString({ category: "couscous", filter: "all", query: "" }),
    "category=couscous"
  );

  // Only filter
  assert.equal(
    buildMenuQueryString({ category: "all", filter: "popular", query: "" }),
    "filter=popular"
  );

  // Only query
  assert.equal(
    buildMenuQueryString({ category: "all", filter: "all", query: "royal" }),
    "q=royal"
  );

  // Combined
  assert.equal(
    buildMenuQueryString({ category: "tajines", filter: "preorder", query: "agneau" }),
    "category=tajines&filter=preorder&q=agneau"
  );
});
