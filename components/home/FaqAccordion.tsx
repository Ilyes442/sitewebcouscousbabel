"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { FaqItem } from "@/data/faq";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

interface FaqAccordionProps {
  locale: Locale;
  items: FaqItem[];
}

export function FaqAccordion({ locale, items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;

        return (
          <article
            key={item.id}
            className={cn(
              "section-shell overflow-hidden transition-colors",
              isOpen && "border-gold/45 bg-white/90"
            )}
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span className="text-xl font-semibold text-ink">{item.question[locale]}</span>
              <span className="text-2xl font-bold text-clay">{isOpen ? "−" : "+"}</span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <p className="border-t border-gold/20 px-5 py-4 text-lg leading-relaxed text-ink/80">
                    {item.answer[locale]}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </article>
        );
      })}
    </div>
  );
}

