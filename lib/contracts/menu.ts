import type { Locale } from "@/lib/i18n/config";
import type { MenuCategory, MenuItem } from "@/data/menu";

/**
 * Valid category identifiers matching the canonical data definitions in data/menu.ts
 */
export type MenuCategoryId =
  | "all"
  | "couscous"
  | "tajines"
  | "pastillas"
  | "briques"
  | "pastries";

/**
 * Faceted quick filters supported by the exploration engine
 */
export type QuickFilterType = "all" | "popular" | "veggie" | "preorder";

/**
 * Dietary and culinary classification tags for advanced faceting
 */
export type DietaryTag =
  | "vegetarian"
  | "vegan"
  | "halal"
  | "gluten-free"
  | "chef-special";

/**
 * URL query parameters schema for menu synchronization
 */
export interface MenuQueryParams {
  cat?: string;
  filter?: QuickFilterType;
  q?: string;
  dish?: string;
}

/**
 * Internal state for menu search, filtering, and facets
 */
export interface MenuFilterState {
  category: string;
  filter: QuickFilterType;
  query: string;
}

/**
 * Item added to the visitor's wishlist tray before booking
 */
export interface TrayItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  categoryId: string;
}

/**
 * Enriched menu item with parent category context for flattened listing
 */
export interface EnrichedMenuItem extends MenuItem {
  categoryId: string;
  categoryName: string;
  numericPrice: number;
}

/**
 * Contract for MenuInteractiveView Client Island
 * Must only receive JSON-serializable primitives and objects from RSC
 */
export interface MenuInteractiveViewProps {
  categories: MenuCategory[];
  locale: Locale;
  preOrderLabel: string;
  initialCategory?: string;
  initialFilter?: QuickFilterType;
  initialQuery?: string;
  preselectedDishId?: string;
}

/**
 * UI Localization strings required by MenuInteractiveView
 */
export interface MenuIslandTranslations {
  searchPlaceholder: string;
  allCategories: string;
  allFilter: string;
  popularFilter: string;
  veggieFilter: string;
  preOrderFilter: string;
  matchingResults: (count: number) => string;
  noResultsTitle: string;
  noResultsDesc: string;
  resetFilters: string;
  bookDish: string;
  addToOrder: string;
  inTray: string;
  trayTitle: string;
  trayCount: (count: number) => string;
  reserveTableWithTray: string;
  clearTray: string;
  approxTotal: string;
}
