/**
 * Types & Contrats d'Interface : Schema.org JSON-LD
 * Couscous Babel — Référencement & Données Structurées
 *
 * Définit les contrats TypeScript stricts pour la génération des microdonnées
 * Schema.org (Restaurant, Menu, Reviews, AggregateRating) conformes
 * aux spécifications Schema.org et aux recommandations Google Search Central.
 */

import type { Locale } from "@/lib/i18n/config";

// ==========================================
// 1. Types de Base Schema.org
// ==========================================

export interface SchemaPostalAddress {
  "@type": "PostalAddress";
  streetAddress: string;
  addressLocality: string;
  postalCode: string;
  addressRegion?: string;
  addressCountry: string;
}

export interface SchemaGeoCoordinates {
  "@type": "GeoCoordinates";
  latitude: number;
  longitude: number;
}

export interface SchemaOpeningHoursSpecification {
  "@type": "OpeningHoursSpecification";
  dayOfWeek:
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday"
    | Array<
        | "Monday"
        | "Tuesday"
        | "Wednesday"
        | "Thursday"
        | "Friday"
        | "Saturday"
        | "Sunday"
      >;
  opens?: string; // Format "HH:mm"
  closes?: string; // Format "HH:mm"
  validFrom?: string;
  validThrough?: string;
}

export interface SchemaRating {
  "@type": "Rating";
  ratingValue: number;
  bestRating?: number;
  worstRating?: number;
}

export interface SchemaAggregateRating {
  "@type": "AggregateRating";
  ratingValue: number;
  reviewCount: number;
  bestRating?: number;
  worstRating?: number;
}

export interface SchemaPerson {
  "@type": "Person";
  name: string;
}

export interface SchemaOrganization {
  "@type": "Organization";
  name: string;
  url?: string;
}

export interface SchemaReview {
  "@type": "Review";
  "@id"?: string;
  author: SchemaPerson;
  datePublished: string; // ISO 8601 YYYY-MM-DD
  reviewBody: string;
  reviewRating: SchemaRating;
  publisher?: SchemaOrganization;
  itemReviewed?: {
    "@id": string;
  };
}

export interface SchemaOffer {
  "@type": "Offer";
  price: number | string;
  priceCurrency: "EUR";
  availability?: "https://schema.org/InStock" | "https://schema.org/PreOrder";
  validFrom?: string;
}

// ==========================================
// 2. Menu & Menu Items
// ==========================================

export interface SchemaMenuItem {
  "@type": "MenuItem";
  "@id"?: string;
  name: string;
  description?: string;
  image?: string;
  offers?: SchemaOffer;
  suitableForDiet?: string | string[];
}

export interface SchemaMenuSection {
  "@type": "MenuSection";
  "@id"?: string;
  name: string;
  description?: string;
  hasMenuItem: SchemaMenuItem[];
}

export interface SchemaMenu {
  "@context"?: "https://schema.org";
  "@type": "Menu";
  "@id": string;
  name: string;
  description?: string;
  url: string;
  inLanguage: Locale;
  mainEntityOfPage?: string;
  hasMenuSection: SchemaMenuSection[];
}

// ==========================================
// 3. Restaurant Entity
// ==========================================

export interface SchemaRestaurant {
  "@context"?: "https://schema.org";
  "@type": "Restaurant";
  "@id": string;
  name: string;
  alternateName?: string[];
  description: string;
  url: string;
  telephone: string;
  email?: string;
  priceRange: "€" | "€€";
  servesCuisine: string[];
  image: string[];
  address: SchemaPostalAddress;
  geo: SchemaGeoCoordinates;
  openingHoursSpecification: SchemaOpeningHoursSpecification[];
  acceptsReservations: "True" | "False" | boolean;
  paymentAccepted?: string;
  currenciesAccepted?: "EUR";
  hasMenu?: string | SchemaMenu;
  aggregateRating?: SchemaAggregateRating;
  review?: SchemaReview[];
  sameAs?: string[];
}

// ==========================================
// 4. Linked Data Graph Container
// ==========================================

export interface SchemaGraph {
  "@context": "https://schema.org";
  "@graph": Array<
    | SchemaRestaurant
    | SchemaMenu
    | SchemaReview
    | Record<string, unknown>
  >;
}

// ==========================================
// 5. Contrats des Générateurs de Données
// ==========================================

export interface JsonLdGeneratorContext {
  locale: Locale;
  baseUrl: string;
  basePath: string;
}

export interface SchemaGeneratorService {
  buildRestaurantSchema(ctx: JsonLdGeneratorContext): SchemaRestaurant;
  buildMenuSchema(ctx: JsonLdGeneratorContext): SchemaMenu;
  buildReviewsSchema(ctx: JsonLdGeneratorContext): SchemaReview[];
  buildCompleteGraph(ctx: JsonLdGeneratorContext, pageType: "home" | "menu" | "reviews" | "common"): SchemaGraph;
}
