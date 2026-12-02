import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { defaultLocale, isValidLocale, locales, type Locale } from "@/lib/i18n/config";

export type PageKey = "home" | "menu" | "gallery" | "reviews" | "contact" | "about" | "legal";

export const pagePath: Record<PageKey, string> = {
  home: "",
  menu: "/menu",
  gallery: "/gallery",
  reviews: "/reviews",
  contact: "/contact",
  about: "/about",
  legal: "/legal"
};

export const ogLocaleMap: Record<Locale, string> = {
  fr: "fr_FR",
  en: "en_US",
  ar: "ar_AR"
};

export const getOgLocale = (locale: Locale): string => ogLocaleMap[locale] || "fr_FR";

export const getAlternateOgLocales = (currentLocale: Locale): string[] =>
  locales.filter((l) => l !== currentLocale).map((l) => ogLocaleMap[l]);

export const buildHreflangAlternates = (page: PageKey): Record<string, string> => {
  const path = pagePath[page];
  return {
    fr: `/fr${path}`,
    en: `/en${path}`,
    ar: `/ar${path}`,
    "fr-FR": `/fr${path}`,
    "en-US": `/en${path}`,
    "ar-FR": `/ar${path}`,
    "x-default": `/${defaultLocale}${path}`
  };
};

export interface PageOgImageSpec {
  url: string;
  width: number;
  height: number;
  type: string;
  alt: Record<Locale, string>;
}

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://couscous-babel.fr").replace(/\/+$/, "");

export const pageOgImages: Record<PageKey, PageOgImageSpec> = {
  home: {
    url: "/sitewebcouscousbabel/images/gallery/couscous-royal.jpg",
    width: 1280,
    height: 884,
    type: "image/jpeg",
    alt: {
      fr: "Couscous Royal généreux et merguez artisanales — Couscous Babel Montauban",
      en: "Generous Royal Couscous with handcrafted merguez — Couscous Babel Montauban",
      ar: "كسكس ملكي شهي مع مرقاز تقليدي — كسكس بابل مونتوبان"
    }
  },
  menu: {
    url: "/sitewebcouscousbabel/images/gallery/couscous-royal.jpg",
    width: 1280,
    height: 884,
    type: "image/jpeg",
    alt: {
      fr: "Carte authentique couscous, tajines mijotés et pastillas — Couscous Babel",
      en: "Authentic menu of couscous, slow-cooked tajines and pastillas — Couscous Babel",
      ar: "قائمة الكسكس الأصيل، الطواجن المطهوة على نار هادئة والبسطيلة — كسكس بابل"
    }
  },
  gallery: {
    url: "/sitewebcouscousbabel/images/gallery/ambiance-service.jpg",
    width: 1280,
    height: 960,
    type: "image/jpeg",
    alt: {
      fr: "Galerie culinaire et ambiance orientale chaleureuse — Couscous Babel",
      en: "Culinary photo gallery and warm oriental atmosphere — Couscous Babel",
      ar: "معرض الصور والأجواء الشرقية الدافئة — كسكس بابل"
    }
  },
  reviews: {
    url: "/sitewebcouscousbabel/images/gallery/ambiance-comptoir.jpg",
    width: 1280,
    height: 960,
    type: "image/jpeg",
    alt: {
      fr: "Avis vérifiés et accueil convivial des clients — Couscous Babel Montauban",
      en: "Verified customer reviews and warm hospitable welcome — Couscous Babel Montauban",
      ar: "تقييمات موثوقة وترحيب ودي بالعملاء — كسكس بابل مونتوبان"
    }
  },
  contact: {
    url: "/sitewebcouscousbabel/images/gallery/ambiance-service.jpg",
    width: 1280,
    height: 960,
    type: "image/jpeg",
    alt: {
      fr: "Coordonnées, commandes à emporter et localisation — Couscous Babel Montauban",
      en: "Contact details, takeaway orders and restaurant location — Couscous Babel Montauban",
      ar: "معلومات الاتصال، طلبات السفري وموقع المطعم — كسكس بابل مونتوبان"
    }
  },
  about: {
    url: "/sitewebcouscousbabel/images/gallery/ambiance-comptoir.jpg",
    width: 1280,
    height: 960,
    type: "image/jpeg",
    alt: {
      fr: "Histoire de famille et savoir-faire traditionnel oriental — Couscous Babel",
      en: "Family history and traditional oriental culinary craft — Couscous Babel",
      ar: "تاريخ عائلي وتراث طهي شرقي عريق — كسكس بابل"
    }
  },
  legal: {
    url: "/sitewebcouscousbabel/images/gallery/ambiance-service.jpg",
    width: 1280,
    height: 960,
    type: "image/jpeg",
    alt: {
      fr: "Mentions Légales et Politique de Confidentialité RGPD — Couscous Babel Montauban",
      en: "Legal Notice and GDPR Privacy Policy — Couscous Babel Montauban",
      ar: "الإشعار القانوني وسياسة الخصوصية وحماية البيانات — كسكس بابل مونتوبان"
    }
  }
};

export const buildPageMetadata = (
  localeInput: string,
  page: PageKey
): Metadata => {
  const locale: Locale = isValidLocale(localeInput) ? localeInput : defaultLocale;
  const dict = getDictionary(locale);
  const meta = dict.meta.pages[page];
  const canonicalPath = `/${locale}${pagePath[page]}`;
  const ogImage = pageOgImages[page];
  const ogLocale = getOgLocale(locale);
  const alternateOgLocales = getAlternateOgLocales(locale);
  const hreflangAlternates = buildHreflangAlternates(page);

  const title = `${meta.title} | ${dict.meta.siteName}`;
  const description = meta.description;

  return {
    title,
    description,
    keywords: dict.meta.keywords,
    alternates: {
      canonical: canonicalPath,
      languages: hreflangAlternates
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: ogLocale,
      alternateLocale: alternateOgLocales,
      url: canonicalPath,
      siteName: dict.meta.siteName,
      images: [
        {
          url: ogImage.url,
          secureUrl: `${siteUrl}${ogImage.url}`,
          width: ogImage.width,
          height: ogImage.height,
          alt: ogImage.alt[locale],
          type: ogImage.type
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: ogImage.url,
          width: ogImage.width,
          height: ogImage.height,
          alt: ogImage.alt[locale]
        }
      ],
      creator: "@CouscousBabel"
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1
      }
    }
  };
};

export * from "./seo/schema-generators";
