"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, CalendarCheck, UtensilsCrossed } from "lucide-react";
import { businessInfo } from "@/data/business";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";
import { trackConversion } from "@/lib/analytics";
import { ReservationModal } from "@/components/reservation/ReservationModal";

interface MobileStickyActionsProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function MobileStickyActions({
  locale,
  dictionary
}: MobileStickyActionsProps) {
  const [isReservationOpen, setIsReservationOpen] = useState(false);

  return (
    <>
      <div className="fixed inset-x-0 bottom-3 z-40 px-3 md:hidden">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-gold/40 bg-ink/95 p-1.5 shadow-2xl backdrop-blur-lg">
          <div className="grid grid-cols-3 gap-1.5">
            {/* Call */}
            <Link
              href={businessInfo.callHref}
              onClick={() =>
                trackConversion({
                  event: "call_click",
                  href: businessInfo.callHref,
                  label: dictionary.buttons.call,
                  locale
                })
              }
              className="flex flex-col items-center justify-center rounded-xl border border-gold/30 bg-[#16120F] py-2 text-[10px] font-semibold uppercase tracking-wider text-sand hover:bg-gold/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <Phone className="h-4 w-4 text-amber-300 mb-0.5" />
              <span>{dictionary.buttons.call}</span>
            </Link>

            {/* Instant Reservation Modal */}
            <button
              type="button"
              onClick={() => setIsReservationOpen(true)}
              className="flex flex-col items-center justify-center rounded-xl bg-gradient-to-r from-gold to-amber-500 py-2 text-[10px] font-bold uppercase tracking-wider text-ink shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <CalendarCheck className="h-4 w-4 text-ink mb-0.5" />
              <span>{locale === "ar" ? "حجز طاولة" : locale === "en" ? "Book" : "Réserver"}</span>
            </button>

            {/* Menu */}
            <Link
              href={`/${locale}/menu`}
              className="flex flex-col items-center justify-center rounded-xl border border-gold/30 bg-[#16120F] py-2 text-[10px] font-semibold uppercase tracking-wider text-sand hover:bg-gold/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <UtensilsCrossed className="h-4 w-4 text-amber-300 mb-0.5" />
              <span>{dictionary.nav.menu}</span>
            </Link>
          </div>
        </div>
      </div>

      <ReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
        locale={locale}
      />
    </>
  );
}
