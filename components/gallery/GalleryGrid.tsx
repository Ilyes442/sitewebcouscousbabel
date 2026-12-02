"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { GalleryCategory, GalleryItem } from "@/data/gallery";
import { cn } from "@/lib/utils";

type GalleryFilter = "all" | GalleryCategory;

interface GalleryGridProps {
  locale: Locale;
  items: GalleryItem[];
  labels: Record<GalleryFilter, string>;
}

export function GalleryGrid({ locale, items, labels }: GalleryGridProps) {
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>("all");
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const closeLabel = locale === "fr" ? "Fermer" : locale === "ar" ? "إغلاق" : "Close";

  useEffect(() => {
    if (!activeItem) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveItem(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeItem]);

  const visibleItems = useMemo(() => {
    if (activeFilter === "all") {
      return items;
    }

    return items.filter((item) => item.category === activeFilter);
  }, [activeFilter, items]);

  const filterOrder: GalleryFilter[] = [
    "all",
    "couscous",
    "tajines",
    "pastries",
    "ambiance"
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-center gap-2.5">
        {filterOrder.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold uppercase tracking-[0.14em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2",
              activeFilter === filter
                ? "border-amber-400 bg-ink text-amber-300 font-bold shadow-sm"
                : "border-gold/35 bg-white/70 text-ink hover:border-gold/70 hover:bg-gold/10"
            )}
          >
            {labels[filter]}
          </button>
        ))}
      </div>

      <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visibleItems.map((item, index) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: index * 0.03 }}
              onClick={() => setActiveItem(item)}
              className="group section-shell overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 rounded-2xl"
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={item.image}
                  alt={`${item.title[locale]} - ${item.description[locale]} - Restaurant Couscous Babel`}
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
              </div>
              <div className="space-y-2 p-4">
                <h3 className="text-2xl font-semibold text-ink">{item.title[locale]}</h3>
                <p className="text-lg text-ink/70">{item.description[locale]}</p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {activeItem ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title[locale]}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
          >
            <motion.div
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-gold/50 bg-ink"
              initial={{ y: 18, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 12, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative h-[70vh] min-h-[320px] w-full">
                <Image
                  src={activeItem.image}
                  alt={`${activeItem.title[locale]} - ${activeItem.description[locale]} - Restaurant Couscous Babel`}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-ink/10" />
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="absolute right-4 top-4 rounded-full border border-gold/60 bg-ink/80 px-3 py-1 text-sm font-semibold text-sand transition-colors hover:bg-gold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                >
                  {closeLabel}
                </button>
                <div className="absolute bottom-0 left-0 right-0 space-y-2 p-6">
                  <p className="text-3xl font-semibold text-sand">
                    {activeItem.title[locale]}
                  </p>
                  <p className="max-w-2xl text-lg text-sand/80">
                    {activeItem.description[locale]}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
