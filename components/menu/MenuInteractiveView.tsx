"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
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
  Check
} from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { MenuCategory, MenuItem } from "@/data/menu";
import { ReservationModal } from "@/components/reservation/ReservationModal";

interface MenuInteractiveViewProps {
  categories: MenuCategory[];
  locale: Locale;
  preOrderLabel: string;
}

const UI_TEXT = {
  fr: {
    searchPlaceholder: "Rechercher un couscous, tajine, ingrédient...",
    allCategories: "Tout le menu",
    allFilter: "Tous les plats",
    popularFilter: "★ Incontournables",
    veggieFilter: "🌿 Végétarien",
    preOrderFilter: "⏳ Sur commande",
    matchingResults: (count: number) => `${count} spécialité${count > 1 ? "s" : ""} trouvée${count > 1 ? "s" : ""}`,
    noResultsTitle: "Aucun plat ne correspond à votre recherche",
    noResultsDesc: "Essayez de modifier votre mot-clé ou réinitialisez les filtres.",
    resetFilters: "Réinitialiser les filtres",
    bookDish: "Réserver ce plat",
    addToOrder: "Ajouter au plateau",
    inTray: "Sélectionné",
    trayTitle: "Mon plateau d'envies",
    trayCount: (count: number) => `${count} plat${count > 1 ? "s" : ""}`,
    reserveTableWithTray: "Réserver une table pour déguster",
    clearTray: "Vider",
    approxTotal: "Total estimé :"
  },
  en: {
    searchPlaceholder: "Search for couscous, tajine, ingredients...",
    allCategories: "Full Menu",
    allFilter: "All dishes",
    popularFilter: "★ Chef's Specials",
    veggieFilter: "🌿 Vegetarian",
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
    reserveTableWithTray: "Book a table for these dishes",
    clearTray: "Clear",
    approxTotal: "Estimated total:"
  },
  ar: {
    searchPlaceholder: "ابحث عن كسكس، طاجين، أو مكونات...",
    allCategories: "كامل القائمة",
    allFilter: "جميع الأطباق",
    popularFilter: "★ أطباق مميزة",
    veggieFilter: "🌿 أطباق نباتية",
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
    reserveTableWithTray: "حجز طاولة لتذوق هذه الأطباق",
    clearTray: "تفريغ",
    approxTotal: "المجموع التقديري:"
  }
};

export function MenuInteractiveView({
  categories,
  locale,
  preOrderLabel
}: MenuInteractiveViewProps) {
  const t = UI_TEXT[locale] || UI_TEXT.fr;
  const isRtl = locale === "ar";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [filterType, setFilterType] = useState<"all" | "popular" | "veggie" | "preorder">("all");
  
  // Tray / Wishlist state
  const [trayItems, setTrayItems] = useState<{ id: string; name: string; price: number }[]>([]);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [preselectedDish, setPreselectedDish] = useState<string>("");

  // Flatten all items with category info
  const allItemsWithCat = useMemo(() => {
    const list: (MenuItem & { categoryId: string; categoryName: string })[] = [];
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

  // Filtered dishes
  const filteredDishes = useMemo(() => {
    return allItemsWithCat.filter((item) => {
      // Category filter
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) {
        return false;
      }

      // Quick filter
      if (filterType === "popular" && !item.popular) return false;
      if (filterType === "preorder" && !item.preOrder) return false;
      if (filterType === "veggie") {
        const isVeggie =
          item.id.includes("legume") ||
          item.id.includes("pastries") ||
          (item.description[locale] || "").toLowerCase().includes("légumes");
        if (!isVeggie) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inName = (item.name[locale] || "").toLowerCase().includes(q);
        const inDesc = (item.description[locale] || "").toLowerCase().includes(q);
        const inCat = item.categoryName.toLowerCase().includes(q);
        return inName || inDesc || inCat;
      }

      return true;
    });
  }, [allItemsWithCat, selectedCategory, filterType, searchQuery, locale]);

  // Parse price string e.g. "14,50 €" to number
  const parsePrice = (priceStr: string) => {
    const clean = priceStr.replace("€", "").replace(",", ".").trim();
    return parseFloat(clean) || 0;
  };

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

  const trayTotal = useMemo(() => {
    return trayItems.reduce((acc, curr) => acc + curr.price, 0).toFixed(2);
  }, [trayItems]);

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

  return (
    <div className="space-y-10" dir={isRtl ? "rtl" : "ltr"}>
      {/* Search & Filter Bar */}
      <div className="rounded-3xl border border-gold/40 bg-[#120F0D]/90 p-5 shadow-xl backdrop-blur-md md:p-6 space-y-5">
        {/* Search input */}
        <div className="relative">
          <Search className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-gold/70 ${isRtl ? "right-4" : "left-4"}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`w-full rounded-2xl border border-gold/30 bg-[#1A1613] py-3.5 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 transition-all ${
              isRtl ? "pr-12 pl-10" : "pl-12 pr-10"
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className={`absolute top-1/2 -translate-y-1/2 p-1.5 text-sand/50 hover:text-gold ${isRtl ? "left-3" : "right-3"}`}
              aria-label="Effacer la recherche"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gold/15">
          <button
            onClick={() => setSelectedCategory("all")}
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
              onClick={() => setSelectedCategory(cat.id)}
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
              onClick={() => setFilterType("all")}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "all"
                  ? "border-gold/80 bg-gold/20 text-gold font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.allFilter}
            </button>
            <button
              onClick={() => setFilterType("popular")}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "popular"
                  ? "border-amber-400 bg-amber-400/20 text-amber-300 font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.popularFilter}
            </button>
            <button
              onClick={() => setFilterType("veggie")}
              className={`rounded-full px-3 py-1 border transition-colors ${
                filterType === "veggie"
                  ? "border-emerald-400 bg-emerald-400/20 text-emerald-300 font-bold"
                  : "border-gold/20 bg-transparent text-sand/70 hover:border-gold/40"
              }`}
            >
              {t.veggieFilter}
            </button>
            <button
              onClick={() => setFilterType("preorder")}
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
          <div className="text-sand/70 font-mono text-xs" aria-live="polite">
            {t.matchingResults(filteredDishes.length)}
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-ink font-bold shadow-md">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gold">{t.trayTitle}</p>
                <p className="text-xs text-sand/80">
                  {t.trayCount(trayItems.length)} · <span className="font-bold text-white">{t.approxTotal} {trayTotal} €</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setTrayItems([])}
                className="rounded-xl px-3 py-2 text-xs text-sand/60 hover:text-red-300 transition-colors"
              >
                {t.clearTray}
              </button>
              <button
                onClick={() => handleOpenReservation()}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold to-amber-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink shadow-md hover:scale-[1.02] transition-transform"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>{t.reserveTableWithTray}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dishes Grid */}
      {filteredDishes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {item.popular && (
                        <span className="flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink shadow-md">
                          <Crown className="h-3 w-3" />
                          <span>Signature</span>
                        </span>
                      )}
                      {item.preOrder && (
                        <span className="flex items-center gap-1 rounded-full bg-sky-500/80 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase text-white shadow-md">
                          <Clock className="h-3 w-3" />
                          <span>{preOrderLabel}</span>
                        </span>
                      )}
                    </div>

                    {/* Price tag */}
                    <div className="absolute bottom-3 right-3 rounded-full border border-gold/50 bg-[#120F0D]/90 px-3 py-1 backdrop-blur-md">
                      <span className="text-base font-bold text-gold">{item.price}</span>
                      {item.serving[locale] && (
                        <span className="ml-1 text-[11px] text-sand/75">{item.serving[locale]}</span>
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
                      onClick={() => toggleTrayItem(item)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-all ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold"
                          : "border-gold/30 bg-[#1A1613] text-sand/80 hover:border-gold hover:text-sand"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{t.inTray}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5 text-gold" />
                          <span>{t.addToOrder}</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleOpenReservation(item.name[locale])}
                      className="rounded-xl bg-gold/15 border border-gold/40 px-3.5 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-ink transition-colors flex items-center gap-1.5"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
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
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold border border-gold/30">
            <UtensilsCrossed className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-white">{t.noResultsTitle}</h3>
          <p className="text-xs text-sand/70 max-w-sm mx-auto">{t.noResultsDesc}</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
              setFilterType("all");
            }}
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
