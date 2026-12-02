/**
 * Service de Génération Schema.org JSON-LD (@graph)
 * Couscous Babel — Référencement & Données Structurées
 *
 * Implémente SchemaGeneratorService conformément aux spécifications
 * de l'architecte (docs/specs/schema-org-jsonld-spec.md) et aux contrats
 * stricts de lib/contracts/schema-org.ts.
 */

import type {
  SchemaRestaurant,
  SchemaMenu,
  SchemaMenuSection,
  SchemaMenuItem,
  SchemaReview,
  SchemaGraph,
  JsonLdGeneratorContext,
  SchemaGeneratorService,
  SchemaPostalAddress,
  SchemaGeoCoordinates,
  SchemaOpeningHoursSpecification,
  SchemaAggregateRating
} from "@/lib/contracts/schema-org";
import type { Locale } from "@/lib/i18n/config";
import { businessInfo } from "@/data/business";
import { menuCategories } from "@/data/menu";
import { getAverageRating, testimonials } from "@/data/reviews";
import { getDictionary } from "@/lib/i18n";

export const defaultBaseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://couscous-babel.fr").replace(/\/+$/, "");
export const defaultBasePath = "/sitewebcouscousbabel";

export function getDefaultGeneratorContext(locale: Locale): JsonLdGeneratorContext {
  return {
    locale,
    baseUrl: defaultBaseUrl,
    basePath: defaultBasePath
  };
}

export function parseNumericPrice(priceStr: string): number {
  const cleaned = priceStr.replace(/[^\d.,]/g, "").replace(",", ".");
  const val = parseFloat(cleaned);
  return isNaN(val) ? 0 : val;
}

export function buildRestaurantSchema(ctx: JsonLdGeneratorContext): SchemaRestaurant {
  const dict = getDictionary(ctx.locale);
  const average = getAverageRating();

  const address: SchemaPostalAddress = {
    "@type": "PostalAddress",
    streetAddress: "671 Avenue Jean Moulin",
    addressLocality: "Montauban",
    postalCode: "82000",
    addressRegion: "Occitanie",
    addressCountry: "FR"
  };

  const geo: SchemaGeoCoordinates = {
    "@type": "GeoCoordinates",
    latitude: 44.028637,
    longitude: 1.368609
  };

  const openingHoursSpecification: SchemaOpeningHoursSpecification[] = [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "20:00"
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Sunday",
      opens: "09:00",
      closes: "12:30"
    }
  ];

  const aggregateRating: SchemaAggregateRating = {
    "@type": "AggregateRating",
    ratingValue: average,
    reviewCount: testimonials.length,
    bestRating: 5,
    worstRating: 1
  };

  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${ctx.baseUrl}/#restaurant`,
    name: "Couscous Babel",
    alternateName: ["Babel Couscous", "Couscous Babel Montauban"],
    description: dict.meta.pages.home.description || dict.home.heroDescription,
    url: `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}`,
    telephone: businessInfo.phone,
    email: businessInfo.email,
    priceRange: "€",
    servesCuisine: ["Marocaine", "Orientale", "Maghrébine", "Halal"],
    acceptsReservations: "True",
    paymentAccepted: "Cash, Credit Card",
    currenciesAccepted: "EUR",
    address,
    geo,
    openingHoursSpecification,
    image: [
      `${ctx.baseUrl}${ctx.basePath}/images/gallery/couscous-royal.jpg`,
      `${ctx.baseUrl}${ctx.basePath}/images/gallery/couscous-poulet.jpg`,
      `${ctx.baseUrl}${ctx.basePath}/logo-couscous-babel.svg`
    ],
    sameAs: [
      "https://www.tripadvisor.fr/Restaurant_Review-g187172-d5503510-Reviews-Coucous_Babel_a_emporter-Montauban_Tarn_et_Garonne_Occitanie.html",
      "https://share.google/aiSIF41bWadxSBpUT",
      "https://instagram.com/couscousbabel",
      "https://facebook.com/couscousbabel"
    ],
    hasMenu: `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}/menu#menu`,
    aggregateRating
  };
}

export function buildMenuSchema(ctx: JsonLdGeneratorContext): SchemaMenu {
  const dict = getDictionary(ctx.locale);
  const sections: SchemaMenuSection[] = menuCategories.map((cat) => {
    const items: SchemaMenuItem[] = cat.items.map((item) => ({
      "@type": "MenuItem",
      "@id": `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}/menu#${item.id}`,
      name: item.name[ctx.locale],
      description: item.description[ctx.locale],
      image: item.image ? `${ctx.baseUrl}${item.image}` : undefined,
      offers: {
        "@type": "Offer",
        price: parseNumericPrice(item.price),
        priceCurrency: "EUR",
        availability: item.preOrder ? "https://schema.org/PreOrder" : "https://schema.org/InStock"
      },
      suitableForDiet:
        item.id === "couscous-legumes" ? "https://schema.org/VegetarianDiet" : undefined
    }));

    return {
      "@type": "MenuSection",
      "@id": `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}/menu#${cat.id}`,
      name: cat.name[ctx.locale],
      description: cat.subtitle[ctx.locale],
      hasMenuItem: items
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}/menu#menu`,
    name: `${dict.nav.menu} — Couscous Babel`,
    description: dict.meta.pages.menu.description,
    url: `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}/menu`,
    inLanguage: ctx.locale,
    mainEntityOfPage: `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}/menu`,
    hasMenuSection: sections
  };
}

export function buildReviewsSchema(ctx: JsonLdGeneratorContext): SchemaReview[] {
  return testimonials.map((t) => ({
    "@type": "Review",
    "@id": `${ctx.baseUrl}${ctx.basePath}/${ctx.locale}/reviews#${t.id}`,
    author: {
      "@type": "Person",
      name: t.author
    },
    datePublished: t.date,
    reviewBody: t.text[ctx.locale],
    reviewRating: {
      "@type": "Rating",
      ratingValue: t.rating,
      bestRating: 5,
      worstRating: 1
    },
    publisher: {
      "@type": "Organization",
      name: t.source,
      url: t.url
    },
    itemReviewed: {
      "@id": `${ctx.baseUrl}/#restaurant`
    }
  }));
}

export function buildCompleteGraph(
  ctx: JsonLdGeneratorContext,
  pageType: "home" | "menu" | "reviews" | "common"
): SchemaGraph {
  const restaurant = buildRestaurantSchema(ctx);

  if (pageType === "menu") {
    const menu = buildMenuSchema(ctx);
    restaurant.hasMenu = menu["@id"];
    return {
      "@context": "https://schema.org",
      "@graph": [restaurant, menu]
    };
  }

  if (pageType === "reviews") {
    const reviews = buildReviewsSchema(ctx);
    restaurant.review = reviews;
    return {
      "@context": "https://schema.org",
      "@graph": [restaurant, ...reviews]
    };
  }

  if (pageType === "home") {
    const reviews = buildReviewsSchema(ctx).slice(0, 3);
    restaurant.review = reviews;
    return {
      "@context": "https://schema.org",
      "@graph": [restaurant]
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [restaurant]
  };
}

export const schemaGeneratorService: SchemaGeneratorService = {
  buildRestaurantSchema,
  buildMenuSchema,
  buildReviewsSchema,
  buildCompleteGraph
};
