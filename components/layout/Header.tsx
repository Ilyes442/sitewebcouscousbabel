"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";
import { businessInfo } from "@/data/business";
import { CTAButton } from "@/components/ui/CTAButton";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { cn } from "@/lib/utils";

interface HeaderProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function Header({ locale, dictionary }: HeaderProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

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
    <header className="fixed inset-x-0 top-0 z-50 px-4 py-4">
      <div className="mx-auto w-full max-w-7xl rounded-2xl border border-gold/35 bg-ink/90 px-4 py-3 shadow-luxe backdrop-blur-lg md:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={localizedPath("")}
            className="group flex items-center gap-3"
            onClick={() => setIsMobileOpen(false)}
          >
            <div className="relative h-11 w-28 overflow-hidden rounded-full border border-gold/60 bg-white/95 p-1">
              <Image
                src="/logo-couscous-babel.svg"
                alt="Couscous Babel"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="text-lg font-semibold uppercase tracking-[0.16em] text-sand">
                Couscous Babel
              </p>
              <p className="text-xs uppercase tracking-[0.16em] text-gold/85">
                {dictionary.labels.takeaway}
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={localizedPath(item.href)}
                className={cn(
                  "text-sm uppercase tracking-[0.16em] transition-colors",
                  isActive(item.href)
                    ? "text-gold"
                    : "text-sand/85 hover:text-sand"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitcher locale={locale} />
            <CTAButton
              href={localizedPath("/contact")}
              label={dictionary.buttons.order}
              className="px-5 py-2.5 text-xs"
            />
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/45 text-sand lg:hidden"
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
              <div className="space-y-4 border-t border-gold/20 pt-4">
                <div className="grid gap-2">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={localizedPath(item.href)}
                      onClick={() => setIsMobileOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-2 text-sm uppercase tracking-[0.14em] transition-colors",
                        isActive(item.href)
                          ? "bg-gold/20 text-gold"
                          : "text-sand/85 hover:bg-white/5 hover:text-sand"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <LanguageSwitcher locale={locale} />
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
    </header>
  );
}
