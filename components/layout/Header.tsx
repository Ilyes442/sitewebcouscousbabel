"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CalendarCheck, Phone } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";
import { businessInfo } from "@/data/business";
import { CTAButton } from "@/components/ui/CTAButton";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { ReservationModal } from "@/components/reservation/ReservationModal";
import { cn } from "@/lib/utils";

interface HeaderProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function Header({ locale, dictionary }: HeaderProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);

  const navItems = [
    { href: "", label: dictionary.nav.home },
    { href: "/menu", label: dictionary.nav.menu },
    { href: "/gallery", label: dictionary.nav.gallery },
    { href: "/reviews", label: dictionary.nav.reviews },
    { href: "/about", label: dictionary.nav.about },
    { href: "/contact", label: dictionary.nav.contact }
  ];

  const localizedPath = (path: string) => `/${locale}${path}`;

  const isActive = (path: string) => {
    const href = localizedPath(path);

    if (!pathname) {
      return false;
    }

    if (path === "") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2 sm:px-4 py-2 sm:py-3">
      <div className="mx-auto w-full max-w-[96rem] rounded-2xl border border-gold/40 bg-ink/95 px-2.5 py-2 shadow-luxe backdrop-blur-lg sm:px-4 md:px-5 xl:px-6 xl:py-2.5">
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 lg:gap-3 xl:gap-4">
          <Link
            href={localizedPath("")}
            className="group flex items-center gap-2 sm:gap-2.5 xl:gap-3.5 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            onClick={() => setIsMobileOpen(false)}
          >
            <div className="relative h-10 w-24 xl:h-11 xl:w-28 2xl:h-12 2xl:w-32 shrink-0 overflow-hidden rounded-full border border-gold/50 bg-[#1A1512] p-0.5 shadow-sm">
              <Image
                src="/sitewebcouscousbabel/logo-couscous-babel.svg"
                alt="Couscous Babel"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="font-heading text-xs sm:text-sm xl:text-base font-bold uppercase tracking-[0.12em] xl:tracking-[0.14em] text-sand whitespace-nowrap">
                Couscous Babel
              </p>
              <p className="hidden sm:block lg:hidden 2xl:block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300 whitespace-nowrap">
                {dictionary.labels.takeaway} · Montauban
              </p>
            </div>
          </Link>

          <nav className="hidden items-center flex-wrap xl:flex-nowrap justify-center gap-1.5 xl:gap-3.5 2xl:gap-6 lg:flex min-w-0">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={localizedPath(item.href)}
                className={cn(
                  "rounded-md px-1.5 py-1 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.06em] xl:tracking-[0.12em] 2xl:tracking-[0.14em] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
                  isActive(item.href)
                    ? "text-amber-300 font-bold drop-shadow-sm"
                    : "text-sand/90 hover:text-amber-300"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center flex-wrap xl:flex-nowrap justify-end gap-1.5 xl:gap-2 2xl:gap-3 lg:flex shrink-0">
            <LanguageSwitcher locale={locale} />
            <Link
              href={businessInfo.callHref}
              aria-label={`${dictionary.buttons.call} ${businessInfo.phone}`}
              title={businessInfo.phone}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 p-2 2xl:px-3.5 2xl:py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-sand whitespace-nowrap transition-colors hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <Phone className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span className="hidden 2xl:inline whitespace-nowrap">{businessInfo.phone}</span>
            </Link>
            <button
              onClick={() => setIsReservationOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold to-amber-500 px-2.5 py-1.5 xl:px-3.5 xl:py-2 2xl:px-4 2xl:py-2 text-[11px] xl:text-xs font-bold uppercase tracking-[0.06em] xl:tracking-wider text-ink shadow-md hover:scale-105 transition-transform whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <CalendarCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">{locale === "ar" ? "حجز طاولة" : locale === "en" ? "Book Table" : "Réserver"}</span>
            </button>
            <CTAButton
              href={localizedPath("/contact")}
              label={dictionary.buttons.order}
              size="compact"
            />
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/45 text-sand lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            onClick={() => setIsMobileOpen((current) => !current)}
            aria-label="Toggle menu"
          >
            <span className="relative block h-4 w-5">
              <span
                className={cn(
                  "absolute left-0 top-0 block h-[2px] w-5 bg-current transition-all duration-300",
                  isMobileOpen && "top-1.5 rotate-45"
                )}
              />
              <span
                className={cn(
                  "absolute left-0 top-3 block h-[2px] w-5 bg-current transition-all duration-300",
                  isMobileOpen && "top-1.5 -rotate-45"
                )}
              />
            </span>
          </button>
        </div>

        <AnimatePresence>
          {isMobileOpen ? (
            <motion.div
              className="overflow-hidden lg:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28 }}
            >
              <div className="space-y-4 border-t border-gold/20 pt-4 mt-3">
                <div className="grid gap-1.5">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={localizedPath(item.href)}
                      onClick={() => setIsMobileOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
                        isActive(item.href)
                          ? "bg-gold/20 text-amber-300 font-bold"
                          : "text-sand/85 hover:bg-white/5 hover:text-sand"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <LanguageSwitcher locale={locale} />
                  <button
                    onClick={() => {
                      setIsMobileOpen(false);
                      setIsReservationOpen(true);
                    }}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold to-amber-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" />
                    <span>{locale === "ar" ? "حجز طاولة" : locale === "en" ? "Book Table" : "Réserver"}</span>
                  </button>
                  <CTAButton
                    href={businessInfo.callHref}
                    label={dictionary.buttons.call}
                    variant="secondary"
                    className="px-4 py-2 text-xs"
                  />
                  <CTAButton
                    href={localizedPath("/contact")}
                    label={dictionary.buttons.order}
                    className="px-4 py-2 text-xs"
                  />
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <ReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
        locale={locale}
      />
    </header>
  );
}
