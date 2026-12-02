"use client";

import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
  useTransition
} from "react";
import Image from "next/image";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Crown,
  Clock,
  UtensilsCrossed,
  X,
  Plus,
  ShoppingBag,
  CalendarCheck,
  Check,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import type { MenuItem } from "@/data/menu";
import { ReservationModal } from "@/components/reservation/ReservationModal";
import { computeTunnelStepStates } from "@/lib/contracts/tunnel";
import {
  normalizeText,
  filterMenuItems,
  buildMenuQueryString
} from "./menu-filter-utils";
import type {
  MenuFilterType,
  MenuCategoryId,
  WishlistItem,
  MenuInteractiveViewProps
} from "@/types/island-contracts";

export type { MenuFilterType, MenuCategoryId, WishlistItem, MenuInteractiveViewProps };
export { normalizeText, filterMenuItems, buildMenuQueryString };

export interface MenuItemWithCategory extends MenuItem {
  categoryId: string;
  categoryName: string;
}

const UI_TEXT = {
  fr: {
    searchPlaceholder: "Rechercher un couscous, tajine, ingrédient...",
    clearSearch: "Effacer la recherche",
    allCategories: "Tout le menu",
    allFilter: "Tous les plats",
    popularFilter: "★ Incontournables",
    veggieFilter: "🌿 Végétarien",
    halalFilter: "✨ 100% Halal",
    preOrderFilter: "⏳ Sur commande",
    matchingResults: (count: number) =>
      `${count} spécialité${count > 1 ? "s" : ""} trouvée${count > 1 ? "s" : ""}`,
    noResultsTitle: "Aucun plat ne correspond à votre recherche",
    noResultsDesc: "Essayez de modifier votre mot-clé ou réinitialisez les filtres.",
    resetFilters: "Réinitialiser les filtres",
    bookDish: "Réserver ce plat",
    addToOrder: "Ajouter au plateau",
    inTray: "Sélectionné",
    trayTitle: "Mon plateau d'envies",
    trayCount: (count: number) => `${count} plat${count > 1 ? "s" : ""}`,
    trayStepBadge: (stepName: string) => `Étape 1 sur 3 · ${stepName}`,
    trayNextStepHint: "Étape 2 : Choix de la table",
    reserveTableWithTray: "Réserver une table pour déguster",
    clearTray: "Vider",
    approxTotal: "Total estimé :"
  },
  en: {
    searchPlaceholder: "Search for couscous, tajine, ingredients...",
    clearSearch: "Clear search",
    allCategories: "Full Menu",
    allFilter: "All dishes",
    popularFilter: "★ Chef's Specials",
    veggieFilter: "🌿 Vegetarian",
    halalFilter: "✨ 100% Halal",
    preOrderFilter: "⏳ Pre-order only",
    matchingResults: (count: number) => `${count} dish${count > 1 ? "es" : ""} found`,
    noResultsTitle: "No dishes match your query",
    noResultsDesc: "Try adjusting your search terms or reset the active filters.",
    resetFilters: "Reset filters",
    bookDish: "Reserve this dish",
    addToOrder: "Add to tray",
    inTray: "Selected",
    trayTitle: "My Wishlist Tray",
    trayCount: (count: number) => `${count} dish${count > 1 ? "es" : ""}`,
    trayStepBadge: (stepName: string) => `Step 1 of 3 · ${stepName}`,
    trayNextStepHint: "Step 2: Table & Time",
    reserveTableWithTray: "Book a table for these dishes",
    clearTray: "Clear",
    approxTotal: "Estimated total:"
  },
  ar: {
    searchPlaceholder: "ابحث عن كسكس، طاجين، أو مكونات...",
    clearSearch: "مسح البحث",
    allCategories: "كامل القائمة",
    allFilter: "جميع الأطباق",
    popularFilter: "★ أطباق مميزة",
    veggieFilter: "🌿 أطباق نباتية",
    halalFilter: "✨ حلال 100%",
    preOrderFilter: "⏳ بالطلب المسبق",
    matchingResults: (count: number) => `تم العثور على ${count} طبق`,
    noResultsTitle: "لم يتم العثور على أطباق تطابق بحثكم",
    noResultsDesc: "يرجى تجربة كلمات بحث أخرى أو إلغاء الفلاتر.",
    resetFilters: "إعادة تعيين البحث",
    bookDish: "حجز هذا الطبق",
    addToOrder: "إضافة للرغبات",
    inTray: "تم الاختيار",
    trayTitle: "قائمة أطباقي المفضلة",
    trayCount: (count: number) => `${count} أطباق`,
    trayStepBadge: (stepName: string) => `الخطوة 1 من 3 · ${stepName}`,
    trayNextStepHint: "الخطوة 2: اختيار الطاولة والموعد",
    reserveTableWithTray: "حجز طاولة لتذوق هذه الأطباق",
    clearTray: "تفريغ",
    approxTotal: "المجموع التقديري:"
  }
};

export function MenuInteractiveView({
  categories,
  locale,
  preOrderLabel,
  initialCategory,
  defaultCategory,
  initialFilter,
  defaultFilter,
  initialQuery
}: MenuInteractiveViewProps) {
  const t = UI_TEXT[locale] || UI_TEXT.fr;
  const isRtl = locale === "ar";
  const tunnelStepStates = useMemo(() => computeTunnelStepStates(1, locale), [locale]);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Non-blocking navigation transition
  const [isPending, startTransition] = useTransition();

  // URL state resolution (Priority: URL searchParams > Props > Defaults)
  const resolvedCategory = (searchParams?.get("category") ||
    searchParams?.get("cat") ||
    initialCategory ||
    defaultCategory ||
    "all") as string;
  const resolvedFilter = (searchParams?.get("filter") ||
    initialFilter ||
    defaultFilter ||
    "all") as MenuFilterType;
  const resolvedQuery = searchParams?.get("q") || initialQuery || "";

  // Local component states
  const [searchInput, setSearchInput] = useState(resolvedQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(resolvedQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(resolvedCategory);
  const [filterType, setFilterType] = useState<MenuFilterType>(resolvedFilter);

  // Wishlist Tray state
  const [trayItems, setTrayItems] = useState<WishlistItem[]>([]);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [preselectedDish, setPreselectedDish] = useState<string>("");

  // Refs for tracking navigation and avoiding redundant router updates
  const isInitialMount = useRef(true);
  const lastPushedUrl = useRef<string>("");

  // Debounce search input by 250ms for URL synchronization
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);

    return () => {
      clearTimeout(timer);
    };
  }, [searchInput]);

  // Synchronise state to URL searchParams with useTransition without page reload (scroll: false)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const currentParams = new URLSearchParams(searchParams ? searchParams.toString() : "");

    // Remove legacy or alternative parameter key to keep URLs clean
    currentParams.delete("cat");

    // Clean up or set query parameter 'q'
    if (debouncedQuery.trim()) {
      currentParams.set("q", debouncedQuery.trim());
    } else {
      currentParams.delete("q");
    }

    // Clean up or set query parameter 'category'
    if (selectedCategory && selectedCategory !== "all") {
      currentParams.set("category", selectedCategory);
    } else {
      currentParams.delete("category");
    }

    // Clean up or set query parameter 'filter'
    if (filterType && filterType !== "all") {
      currentParams.set("filter", filterType);
    } else {
      currentParams.delete("filter");
    }

    const newQueryString = currentParams.toString();
    const targetUrl = newQueryString ? `${pathname}?${newQueryString}` : pathname;

    if (lastPushedUrl.current !== targetUrl) {
      lastPushedUrl.current = targetUrl;
      startTransition(() => {
        router.replace(targetUrl, { scroll: false });
      });
    }
  }, [debouncedQuery, selectedCategory, filterType, pathname, router, searchParams]);

  // Handle browser back/forward history navigation (PopState)
  useEffect(() => {
    if (!searchParams) return;

    const urlQ = searchParams.get("q") ?? "";
    const urlCat = searchParams.get("category") ?? searchParams.get("cat") ?? "all";
    const urlFilter = (searchParams.get("filter") ?? "all") as MenuFilterType;

    setSearchInput((prev) => (prev !== urlQ ? urlQ : prev));
    setDebouncedQuery((prev) => (prev !== urlQ ? urlQ : prev));
    setSelectedCategory((prev) => (prev !== urlCat ? urlCat : prev));
    setFilterType((prev) => (prev !== urlFilter ? urlFilter : prev));
  }, [searchParams]);

  // Flatten all menu items enriched with category information
  const allItemsWithCat = useMemo(() => {
    const list: MenuItemWithCategory[] = [];
    categories.forEach((cat) => {
      cat.items.forEach((item) => {
        list.push({
          ...item,
          categoryId: cat.id,
          categoryName: cat.name[locale]
        });
      });
    });
    return list;
  }, [categories, locale]);

  // Instant filtering based on instant searchInput, category, and faceted filter
  const filteredDishes = useMemo(() => {
    return filterMenuItems(allItemsWithCat, {
      category: selectedCategory,
      filterType,
      query: searchInput,
      locale
    });
  }, [allItemsWithCat, selectedCategory, filterType, searchInput, locale]);

  // Parse price string e.g. "14,50 €" to numeric float
  const parsePrice = (priceStr: string) => {
    const clean = priceStr.replace("€", "").replace(",", ".").trim();
    return parseFloat(clean) || 0;
  };

  // Add / Remove from Wishlist Tray
  const toggleTrayItem = (item: MenuItem) => {
    setTrayItems((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      if (exists) {
        return prev.filter((x) => x.id !== item.id);
      } else {
        return [...prev, { id: item.id, name: item.name[locale], price: parsePrice(item.price) }];
      }
    });
  };

  // Calculated tray total
  const trayTotal = useMemo(() => {
    return trayItems.reduce((acc, curr) => acc + curr.price, 0).toFixed(2);
  }, [trayItems]);

  // Open reservation modal with preselected dishes
  const handleOpenReservation = (dishName?: string) => {
    if (dishName) {
      setPreselectedDish(dishName);
    } else if (trayItems.length > 0) {
      setPreselectedDish(trayItems.map((x) => x.name).join(", "));
    } else {
      setPreselectedDish("");
    }
    setIsReservationOpen(true);
  };

  // Reset all filters and search input
  const handleResetAll = useCallback(() => {
    setSearchInput("");
    setDebouncedQuery("");
    setSelectedCategory("all");
    setFilterType("all");
  }, []);

  // Clear search input specifically
  const handleClearSearch = useCallback(() => {
    setSearchInput("");
    setDebouncedQuery("");
  }, []);

  return (
    <div className="space-y-10" dir={isRtl ? "rtl" : "ltr"}>
      {/* Search & Filter Bar */}
      <div className="rounded-3xl border border-gold/40 bg-[#120F0D]/90 p-5 shadow-xl backdrop-blur-md md:p-6 space-y-5">
        {/* Search input with searchbox ARIA role and form region */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="relative"
          aria-busy={isPending}
        >
          <Search
            className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-amber-300/80 pointer-events-none ${
              isRtl ? "right-4" : "left-4"
            }`}
            aria-hidden="true"
          />
          <input
            type="search"
            role="searchbox"
            aria-label={t.searchPlaceholder}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`w-full rounded-2xl border border-gold/30 bg-[#1A1613] py-3.5 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 transition-all ${
              isRtl ? "pr-12 pl-12" : "pl-12 pr-12"
            }`}
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              className={`absolute top-1/2 -translate-y-1/2 p-1.5 text-sand/50 hover:text-gold transition-colors ${
                isRtl ? "left-3" : "right-3"
              }`}
              aria-label={t.clearSearch}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </form>

        {/* Categories Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gold/15">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              selectedCategory === "all"
                ? "bg-gold text-ink font-bold shadow-md shadow-gold/20"
                : "border border-gold/25 bg-[#1A1613] text-sand/80 hover:border-gold/50 hover:text-sand"
            }`}
          >
            {t.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              aria-pressed={selectedCategory === cat.id}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? "bg-gold text-ink font-bold shadow-md shadow-gold/20"
                  : "border border-gold/25 bg-[#1A1613] text-sand/80 hover:border-gold/50 hover:text-sand"
              }`}
            >
              {cat.name[locale]}
            </button>
          ))}
        </div>

        {/* Dietary / Feature Tags */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterType("all")}
              aria-pressed={filterType === "all"}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "all"
                  ? "border-amber-400 bg-gold/25 text-amber-300 font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.allFilter}
            </button>
            <button
              type="button"
              onClick={() => setFilterType("popular")}
              aria-pressed={filterType === "popular"}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "popular"
                  ? "border-amber-400 bg-amber-400/20 text-amber-300 font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.popularFilter}
            </button>
            <button
              type="button"
              onClick={() => setFilterType("veggie")}
              aria-pressed={filterType === "veggie"}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "veggie"
                  ? "border-emerald-400 bg-emerald-400/20 text-emerald-300 font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.veggieFilter}
            </button>
            <button
              type="button"
              onClick={() => setFilterType("halal")}
              aria-pressed={filterType === "halal"}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "halal"
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.halalFilter}
            </button>
            <button
              type="button"
              onClick={() => setFilterType("preorder")}
              aria-pressed={filterType === "preorder"}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "preorder"
                  ? "border-sky-400 bg-sky-400/20 text-sky-300 font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.preOrderFilter}
            </button>
          </div>

          {/* Results count live announcement */}
          <div
            className="flex items-center gap-2 text-sand/70 font-mono text-xs"
            aria-live="polite"
            aria-atomic="true"
            aria-busy={isPending}
          >
            {isPending && (
              <span
                className="inline-block h-2 w-2 rounded-full bg-gold animate-ping"
                aria-hidden="true"
              />
            )}
            <span>{t.matchingResults(filteredDishes.length)}</span>
          </div>
        </div>
      </div>

      {/* Floating Tray Summary when items selected */}
      <AnimatePresence>
        {trayItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="sticky top-20 z-30 rounded-2xl border border-gold/50 bg-[#16120F]/95 p-4 shadow-2xl backdrop-blur-lg flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-ink font-bold shadow-md">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">{t.trayTitle}</p>
                <p className="text-xs text-sand/80">
                  {t.trayCount(trayItems.length)} ·{" "}
                  <span className="font-bold text-white">
                    {t.approxTotal} {trayTotal} €
                  </span>
                </p>
              </div>
            </div>

            {/* Stepper Indicator : Compact Badge + Connected Micro-dots */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-bold text-amber-300">
                <span className="inline-block h-2 w-2 rounded-full bg-gold animate-pulse" aria-hidden="true" />
                <span>{t.trayStepBadge(tunnelStepStates[0].label)}</span>
              </div>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span
                  title={tunnelStepStates[0].label}
                  className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-ink shadow-sm"
                >
                  1
                </span>
                <span className="h-0.5 w-4 sm:w-6 bg-gold/40" />
                <span
                  title={tunnelStepStates[1].label}
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-gold/30 bg-black/40 text-[10px] text-sand/60"
                >
                  2
                </span>
                <span className="h-0.5 w-4 sm:w-6 bg-sand/20" />
                <span
                  title={tunnelStepStates[2].label}
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-sand/20 bg-black/40 text-[10px] text-sand/40"
                >
                  3
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTrayItems([])}
                className="rounded-xl px-3 py-2 text-xs text-sand/80 hover:text-red-300 transition-colors"
              >
                {t.clearTray}
              </button>
              <button
                type="button"
                onClick={() => handleOpenReservation()}
                className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold to-amber-500 px-4 sm:px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink shadow-md hover:scale-[1.02] transition-transform"
              >
                <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="flex flex-col text-start">
                  <span>{t.reserveTableWithTray}</span>
                  <span className="text-[10px] font-medium lowercase tracking-normal text-ink/80">
                    {`→ ${t.trayNextStepHint}`}
                  </span>
                </div>
                {isRtl ? (
                  <ChevronLeft className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dishes Grid */}
      {filteredDishes.length > 0 ? (
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-200 ${
            isPending ? "opacity-75" : "opacity-100"
          }`}
        >
          {filteredDishes.map((item) => {
            const isSelected = trayItems.some((x) => x.id === item.id);

            return (
              <motion.article
                layout
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-gold/30 bg-[#14100D]/90 transition-all duration-300 hover:border-gold/60 hover:shadow-xl hover:shadow-gold/10"
              >
                {item.image && (
                  <div className="relative h-56 w-full overflow-hidden bg-ink">
                    <Image
                      src={item.image}
                      alt={item.name[locale]}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14100D] via-transparent to-transparent" />

                    {/* Badges */}
                    <div
                      className={`absolute top-3 flex flex-wrap gap-1.5 ${
                        isRtl ? "right-3" : "left-3"
                      }`}
                    >
                      {item.popular && (
                        <span className="flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink shadow-md">
                          <Crown className="h-3 w-3" aria-hidden="true" />
                          <span>Signature</span>
                        </span>
                      )}
                      {item.preOrder && (
                        <span className="flex items-center gap-1 rounded-full bg-blue-700 px-2.5 py-1 text-[10px] font-bold uppercase text-white shadow-md border border-blue-400/40">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{preOrderLabel}</span>
                        </span>
                      )}
                    </div>

                    {/* Price tag */}
                    <div
                      className={`absolute bottom-3 rounded-full border border-gold/50 bg-[#120F0D]/90 px-3 py-1 backdrop-blur-md ${
                        isRtl ? "left-3" : "right-3"
                      }`}
                    >
                      <span className="text-base font-bold text-amber-300">{item.price}</span>
                      {item.serving[locale] && (
                        <span className="ml-1 text-[11px] text-sand/75">
                          {item.serving[locale]}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-heading text-lg font-bold text-white group-hover:text-gold transition-colors">
                        {item.name[locale]}
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-sand/75 line-clamp-3">
                      {item.description[locale]}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-between gap-2 border-t border-gold/20 pt-3">
                    <button
                      type="button"
                      onClick={() => toggleTrayItem(item)}
                      aria-pressed={isSelected}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-all ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold"
                          : "border-gold/30 bg-[#1A1613] text-sand/80 hover:border-gold hover:text-sand"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span>{t.inTray}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                          <span>{t.addToOrder}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenReservation(item.name[locale])}
                      className="rounded-xl bg-gold/15 border border-gold/40 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-gold hover:text-ink transition-colors flex items-center gap-1.5"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.bookDish}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl border border-gold/30 bg-[#14100D]/80 p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-amber-300 border border-gold/40">
            <UtensilsCrossed className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-white">{t.noResultsTitle}</h3>
          <p className="text-xs text-sand/70 max-w-sm mx-auto">{t.noResultsDesc}</p>
          <button
            type="button"
            onClick={handleResetAll}
            className="rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-ink hover:bg-amber-400 transition-colors"
          >
            {t.resetFilters}
          </button>
        </div>
      )}

      {/* Reservation Modal connected */}
      <ReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
        locale={locale}
        preselectedDish={preselectedDish}
      />
    </div>
  );
}

export default MenuInteractiveView;