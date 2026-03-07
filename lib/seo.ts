import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { defaultLocale, isValidLocale, locales, type Locale } from "@/lib/i18n/config";

type PageKey = "home" | "menu" | "gallery" | "reviews" | "contact" | "about";

const pagePath: Record<PageKey, string> = {
  home: "",
  menu: "/menu",
  gallery: "/gallery",
  reviews: "/reviews",
  contact: "/contact",
  about: "/about"
};

export const buildPageMetadata = (
  localeInput: string,
  page: PageKey
): Metadata => {
  const locale: Locale = isValidLocale(localeInput) ? localeInput : defaultLocale;
  const dict = getDictionary(locale);
  const meta = dict.meta.pages[page];
  const canonicalPath = `/${locale}${pagePath[page]}`;

  return {
    title: `${meta.title} | ${dict.meta.siteName}`,
    description: meta.description,
    keywords: dict.meta.keywords,
    alternates: {
      canonical: canonicalPath,
      languages: Object.fromEntries(
        locales.map((l) => [l, `/${l}${pagePath[page]}`])
      )
    },
    openGraph: {
      title: `${meta.title} | ${dict.meta.siteName}`,
      description: meta.description,
      type: "website",
      locale,
      url: canonicalPath,
      siteName: dict.meta.siteName
    },
    twitter: {
      card: "summary_large_image",
      title: `${meta.title} | ${dict.meta.siteName}`,
      description: meta.description
    }
  };
};

