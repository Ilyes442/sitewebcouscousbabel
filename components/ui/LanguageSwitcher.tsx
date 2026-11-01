"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const labelByLocale: Record<Locale, string> = {
  fr: "FR",
  en: "EN",
  ar: "AR"
};

interface LanguageSwitcherProps {
  locale: Locale;
}

const createLocalePath = (pathname: string, nextLocale: Locale) => {
  const segments = pathname.split("/");

  if (segments.length < 2) {
    return `/${nextLocale}`;
  }

  segments[1] = nextLocale;
  const joined = segments.join("/");
  return joined || `/${nextLocale}`;
};

export function LanguageSwitcher({ locale }: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${locale}`;

  return (
    <div className="inline-flex items-center rounded-full border border-gold/40 bg-ink/50 p-1">
      {locales.map((target) => (
        <Link
          key={target}
          href={createLocalePath(pathname, target)}
          onClick={() => {
            document.cookie = `locale=${target}; path=/; max-age=31536000; samesite=lax`;
          }}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
            locale === target
              ? "bg-gold text-ink"
              : "text-sand/80 hover:bg-gold/20 hover:text-sand"
          )}
        >
          {labelByLocale[target]}
        </Link>
      ))}
    </div>
  );
}

