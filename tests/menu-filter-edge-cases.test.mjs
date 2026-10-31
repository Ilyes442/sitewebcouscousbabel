import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const jitiFactory = (await import("jiti")).default;
const loadModule = jitiFactory(import.meta.url, { alias: { "@": rootDir } });

const {
  normalizeText,
  filterMenuItems,
  buildMenuQueryString,
  parsePrice
} = loadModule("../components/menu/menu-filter-utils.ts");
const { menuCategories } = loadModule("../data/menu.ts");

// Flatten all items with category metadata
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

test("parsePrice handles diverse European currency formats, spaces, and edge cases", () => {
  assert.equal(parsePrice("14,50 €"), 14.5);
  assert.equal(parsePrice("9,50 €"), 9.5);
  assert.equal(parsePrice("6,50 €"), 6.5);
  assert.equal(parsePrice("2,50 €"), 2.5);
  assert.equal(parsePrice("18 €"), 18.0);
  assert.equal(parsePrice(" 22,00 € "), 22.0);
  assert.equal(parsePrice("15.75 €"), 15.75);
  assert.equal(parsePrice("0 €"), 0);

  // Fallbacks and corrupt values
  assert.equal(parsePrice(""), 0);
  assert.equal(parsePrice("Gratuit"), 0);
  assert.equal(parsePrice("Non communiqué"), 0);
});

test("normalizeText robustly handles null, undefined, special symbols, and diacritics", () => {
  // Empty & falsy safety
  assert.equal(normalizeText(""), "");
  assert.equal(normalizeText(null), "");
  assert.equal(normalizeText(undefined), "");

  // French accented vowels & cedilla
  assert.equal(normalizeText("Pâtisserie à la fleur d'oranger"), "patisserie a la fleur d'oranger");
  assert.equal(normalizeText("Chakchouka épicée"), "chakchouka epicee");
  assert.equal(normalizeText("Bœuf aux herbes"), "bœuf aux herbes");
  assert.equal(normalizeText("Façon Maison"), "facon maison");
  assert.equal(normalizeText("LÉGUMES FRAÎCHEMENT CUITS"), "legumes fraichement cuits");

  // Arabic vocalization & tashkeel stripping
  assert.equal(normalizeText("شَوْرَبَةٌ مَغْرِبِيَّةٌ"), "شوربة مغربية");
  assert.equal(normalizeText("بَسْطِيلَةٌ بِالدَّجَاجِ"), "بسطيلة بالدجاج");
  assert.equal(normalizeText("مَرْقَازٌ حَارٌّ"), "مرقاز حار");

  // Whitespace and casing
  assert.equal(normalizeText("   Couscous    Royal   "), "couscous    royal");
});

test("filterMenuItems handles empty lists and undefined options gracefully", () => {
  assert.deepEqual(filterMenuItems([], { locale: "fr" }), []);
  assert.deepEqual(filterMenuItems([], { category: "all", filterType: "all", query: "", locale: "fr" }), []);

  // Filter with no category/filter options specified
  const defaultFiltered = filterMenuItems(allItems, { locale: "fr" });
  assert.equal(defaultFiltered.length, allItems.length);
});

test("filterMenuItems regex special characters in search input do not throw errors", () => {
  // Queries containing regex syntax tokens should be treated as literal strings
  const regexQuery1 = "couscous (royal)*?+[0-9]";
  assert.doesNotThrow(() => {
    const res = filterMenuItems(allItems, { query: regexQuery1, locale: "fr" });
    assert.equal(res.length, 0);
  });

  const regexQuery2 = ".*";
  assert.doesNotThrow(() => {
    const res = filterMenuItems(allItems, { query: regexQuery2, locale: "fr" });
    assert.equal(res.length, 0); // Should not act as regex wildcard matching everything
  });

  const regexQuery3 = "[";
  assert.doesNotThrow(() => {
    const res = filterMenuItems(allItems, { query: regexQuery3, locale: "fr" });
    assert.equal(res.length, 0);
  });
});

test("filterMenuItems strict dietary vegetarian filtering guarantee", () => {
  const veggieDishes = filterMenuItems(allItems, {
    category: "all",
    filterType: "veggie",
    locale: "fr"
  });

  assert.ok(veggieDishes.length > 0, "Vegetarian options must exist");

  // Strict behavioral contract: No meat or poultry dish should ever slip through
  const forbiddenMeatKeywords = [
    "poulet",
    "agneau",
    "merguez",
    "boeuf",
    "viande",
    "kefta",
    "poisson",
    "thon",
    "saumon",
    "royal"
  ];

  for (const dish of veggieDishes) {
    for (const meat of forbiddenMeatKeywords) {
      assert.equal(
        dish.id.toLowerCase().includes(meat),
        false,
        `Veggie dish '${dish.id}' must not contain meat keyword '${meat}'`
      );
      assert.equal(
        (dish.name.fr || "").toLowerCase().includes(meat),
        false,
        `Veggie dish name '${dish.name.fr}' must not contain meat keyword '${meat}'`
      );
    }
  }

  // Verifying known vegetarian specialties are present
  const veggieIds = veggieDishes.map((d) => d.id);
  assert.ok(veggieIds.includes("couscous-legumes"), "Couscous légumes must be in vegetarian list");
  assert.ok(veggieIds.includes("taboule-libanais"), "Taboulé libanais must be in vegetarian list");
  assert.ok(veggieIds.includes("makrout"), "Makrout must be in vegetarian list");
});

test("filterMenuItems preorder faceted filtering contract", () => {
  const preorderDishes = filterMenuItems(allItems, {
    category: "all",
    filterType: "preorder",
    locale: "fr"
  });

  assert.ok(preorderDishes.length > 0, "Preorder dishes must exist");
  assert.ok(
    preorderDishes.every((d) => d.preOrder === true),
    "Every preorder filtered dish must have preOrder set to true"
  );

  // Tajines are slow simmered for 4 people on pre-order
  assert.ok(
    preorderDishes.some((d) => d.id === "tajine-poulet-pruneaux"),
    "Tajines on demand must appear under preorder filter"
  );
});

test("filterMenuItems multi-lingual search across French, English, and Arabic", () => {
  // Search in French
  const searchFr = filterMenuItems(allItems, {
    query: "carottes",
    locale: "fr"
  });
  assert.ok(searchFr.some((d) => d.id === "couscous-legumes"));

  // Search in English
  const searchEn = filterMenuItems(allItems, {
    query: "semolina",
    locale: "en"
  });
  assert.ok(searchEn.length > 0);
  assert.ok(searchEn.some((d) => d.id.includes("couscous") || d.id === "supp-semoule"));

  // Search in Arabic
  const searchAr = filterMenuItems(allItems, {
    query: "طاجين",
    locale: "ar"
  });
  assert.ok(searchAr.length > 0);
  assert.ok(searchAr.every((d) => d.categoryId === "tajines" || d.name.ar.includes("طاجين")));
});

test("filterMenuItems cross-category search matches item category name and id", () => {
  // Search query matches category name "briques"
  const searchCategoryName = filterMenuItems(allItems, {
    query: "briques",
    locale: "fr"
  });
  assert.ok(searchCategoryName.length > 0);
  assert.ok(searchCategoryName.some((d) => d.categoryId === "briques"));

  // Search query matches dish id directly
  const searchId = filterMenuItems(allItems, {
    query: "couscous-royal-merguez",
    locale: "fr"
  });
  assert.equal(searchId.length, 1);
  assert.equal(searchId[0].id, "couscous-royal-merguez");
});

test("buildMenuQueryString exhaustive matrix testing", () => {
  // Empty / defaults must yield empty string (clean URL)
  assert.equal(buildMenuQueryString({}), "");
  assert.equal(buildMenuQueryString({ category: "all", filter: "all", query: "" }), "");
  assert.equal(buildMenuQueryString({ category: "all", filter: "all", query: "   " }), "");

  // Single parameters
  assert.equal(
    buildMenuQueryString({ category: "tajines" }),
    "category=tajines"
  );
  assert.equal(
    buildMenuQueryString({ filter: "veggie" }),
    "filter=veggie"
  );
  assert.equal(
    buildMenuQueryString({ query: "royal" }),
    "q=royal"
  );

  // Query parameter trimming
  assert.equal(
    buildMenuQueryString({ query: "   merguez   " }),
    "q=merguez"
  );

  // All parameters combined
  assert.equal(
    buildMenuQueryString({ category: "pastillas", filter: "popular", query: "poulet" }),
    "category=pastillas&filter=popular&q=poulet"
  );
});
