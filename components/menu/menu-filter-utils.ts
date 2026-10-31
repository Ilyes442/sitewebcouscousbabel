/**
 * Utility functions for MenuInteractiveView filtering, text normalization, and URL query handling
 */

import type { Locale } from "@/lib/i18n/config";
import type { MenuItem } from "@/data/menu";
import type { MenuFilterType } from "@/types/island-contracts";

export interface MenuItemWithCategory extends MenuItem {
  categoryId: string;
  categoryName: string;
}

/**
 * Normalise a text string for accent-insensitive, case-insensitive and diacritic-insensitive search
 */
export function normalizeText(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Strip Latin accents
    .replace(/[\u064B-\u065F]/g, "") // Strip Arabic tashkeel
    .toLowerCase()
    .trim();
}

/**
 * Pure filtering function for menu items matching category, faceted quick filter, and search query
 */
export function filterMenuItems(
  items: MenuItemWithCategory[],
  options: {
    category?: string;
    filterType?: MenuFilterType;
    query?: string;
    locale: Locale;
  }
): MenuItemWithCategory[] {
  const { category = "all", filterType = "all", query = "", locale } = options;
  const trimmedQuery = query.trim();
  const normQ = trimmedQuery ? normalizeText(trimmedQuery) : "";

  return items.filter((item) => {
    // 1. Category filter
    if (category && category !== "all" && item.categoryId !== category) {
      return false;
    }

    // 2. Faceted quick filter
    if (filterType === "popular" && !item.popular) return false;
    if (filterType === "preorder" && !item.preOrder) return false;
    if (filterType === "veggie") {
      const nonVeggieKeywords = ["poulet", "agneau", "merguez", "boeuf", "viande", "kefta", "poisson", "thon", "saumon", "royal"];
      const hasMeat = nonVeggieKeywords.some((k) =>
        item.id.toLowerCase().includes(k) ||
        (item.name.fr || "").toLowerCase().includes(k)
      );
      if (hasMeat) return false;

      const isVeggie =
        (item as unknown as Record<string, unknown>).vegetarian === true ||
        ((item as unknown as Record<string, unknown>).dietary as string[] | undefined)?.includes("vegetarian") ||
        item.id.includes("legume") ||
        item.id.includes("pastries") ||
        item.categoryId === "pastries" ||
        item.id.includes("taboule") ||
        item.id.includes("oeufs-persillade") ||
        item.id.includes("crepe-orientale") ||
        item.id.includes("supp-semoule") ||
        (item.description[locale] || "").toLowerCase().includes("légumes") ||
        (item.description[locale] || "").toLowerCase().includes("vegetable") ||
        (item.description.fr || "").toLowerCase().includes("légumes") ||
        (item.name[locale] || "").toLowerCase().includes("légume") ||
        (item.name.fr || "").toLowerCase().includes("légume");
      if (!isVeggie) return false;
    }
    if (filterType === "halal") {
      // 100% Halal certification for all Couscous Babel specialties
      return true;
    }

    // 3. Instant normalized search query match across name, description, category name and id
    if (normQ) {
      const inName =
        normalizeText(item.name[locale] || "").includes(normQ) ||
        normalizeText(item.name.fr || "").includes(normQ) ||
        normalizeText(item.name.en || "").includes(normQ);
      const inDesc =
        normalizeText(item.description[locale] || "").includes(normQ) ||
        normalizeText(item.description.fr || "").includes(normQ) ||
        normalizeText(item.description.en || "").includes(normQ);
      const inCat = normalizeText(item.categoryName || "").includes(normQ);
      const inId = normalizeText(item.id || "").includes(normQ);
      return inName || inDesc || inCat || inId;
    }

    return true;
  });
}

/**
 * Builds the URL search query string from active filters without polluting with default values
 */
export function buildMenuQueryString(params: {
  category?: string;
  filter?: MenuFilterType;
  query?: string;
}): string {
  const qp = new URLSearchParams();
  if (params.category && params.category !== "all") {
    qp.set("category", params.category);
  }
  if (params.filter && params.filter !== "all") {
    qp.set("filter", params.filter);
  }
  if (params.query && params.query.trim()) {
    qp.set("q", params.query.trim());
  }
  return qp.toString();
}

/**
 * Parse price string e.g. "14,50 €" to numeric float
 */
export function parsePrice(priceStr: string): number {
  const clean = priceStr.replace("€", "").replace(",", ".").trim();
  return parseFloat(clean) || 0;
}
