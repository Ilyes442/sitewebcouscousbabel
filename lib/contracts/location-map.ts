import type { Locale } from "@/lib/i18n/config";

/**
 * Coordonnées géographiques et métadonnées de localisation certifiées
 */
export interface GeoLocationConfig {
  readonly name: string;
  readonly address: string;
  readonly street: string;
  readonly postalCode: string;
  readonly city: string;
  readonly country: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly osmBoundingBox: readonly [number, number, number, number];
  readonly osmEmbedUrl: string;
  readonly osmExternalUrl: string;
  readonly googleMapsDirectionsUrl: string;
}

/**
 * Libellés localisés (FR, EN, AR) pour le bloc de localisation OpenStreetMap
 */
export interface LocationMapLabels {
  readonly kicker: string;
  readonly descriptionPrefix: string;
  readonly descriptionSuffix: string;
  readonly parkingBadge: string;
  readonly pickupBadge: string;
  readonly copyAddress: string;
  readonly addressCopied: string;
  readonly mapRegionLabel: string;
  readonly mapIframeTitle: string;
  readonly openExternalOsm: string;
}

/**
 * Propriétés du composant LocationBlock
 */
export interface LocationBlockProps {
  title: string;
  buttonLabel: string;
  locale?: Locale;
}

/**
 * Origines explicitement autorisées dans la directive CSP frame-src et connect-src pour OpenStreetMap
 */
export const ALLOWED_MAP_CSP_ORIGINS = {
  frameSrc: ["'self'", "https://www.openstreetmap.org"],
  connectSrc: [
    "'self'",
    "https://*.tile.openstreetmap.org",
    "https://nominatim.openstreetmap.org"
  ]
} as const;

/**
 * Configuration géographique canonique de Couscous Babel (Montauban)
 * Alignée avec le graphe JSON-LD Schema.org (44.028637, 1.368609)
 */
export const COUSCOUS_BABEL_LOCATION: GeoLocationConfig = {
  name: "Couscous Babel",
  address: "671 Avenue Jean Moulin, 82000 Montauban",
  street: "671 Avenue Jean Moulin",
  postalCode: "82000",
  city: "Montauban",
  country: "France",
  latitude: 44.028637,
  longitude: 1.368609,
  osmBoundingBox: [1.358609, 44.021637, 1.378609, 44.035637],
  osmEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=1.358609%2C44.021637%2C1.378609%2C44.035637&layer=mapnik&marker=44.028637%2C1.368609",
  osmExternalUrl:
    "https://www.openstreetmap.org/?mlat=44.028637&mlon=1.368609#map=16/44.028637/1.368609",
  googleMapsDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=671+Avenue+Jean+Moulin,+82000+Montauban"
} as const;

/**
 * Dictionnaire de traductions intégré pour le bloc de localisation OpenStreetMap
 */
export const LOCATION_MAP_DICTIONARY: Record<Locale, LocationMapLabels> = {
  fr: {
    kicker: "Accès & Retrait des commandes",
    descriptionPrefix: "Situé au",
    descriptionSuffix:
      ", avec stationnement facile à proximité immédiate pour récupérer vos commandes chaudes en toute simplicité.",
    parkingBadge: "Stationnement gratuit à proximité",
    pickupBadge: "Retrait rapide commandes chaudes",
    copyAddress: "Copier l'adresse",
    addressCopied: "Adresse copiée !",
    mapRegionLabel: "Carte OpenStreetMap de localisation Couscous Babel à Montauban",
    mapIframeTitle: "Carte OpenStreetMap — Couscous Babel Montauban",
    openExternalOsm: "Ouvrir sur OpenStreetMap"
  },
  en: {
    kicker: "Access & Order Pickup",
    descriptionPrefix: "Located at",
    descriptionSuffix:
      ", with easy parking right nearby so you can pick up your hot takeaway orders effortlessly.",
    parkingBadge: "Free parking nearby",
    pickupBadge: "Fast hot order pickup",
    copyAddress: "Copy address",
    addressCopied: "Address copied!",
    mapRegionLabel: "OpenStreetMap location map for Couscous Babel in Montauban",
    mapIframeTitle: "OpenStreetMap — Couscous Babel Montauban",
    openExternalOsm: "Open in OpenStreetMap"
  },
  ar: {
    kicker: "الوصول واستلام الطلبات",
    descriptionPrefix: "يقع في",
    descriptionSuffix:
      "، مع موقف سيارات سهل ومجاني بالقرب من المكان لاستلام طلباتكم الساخنة بكل راحة وسهولة.",
    parkingBadge: "موقف سيارات مجاني قريب",
    pickupBadge: "استلام سريع للطلبات الساخنة",
    copyAddress: "نسخ العنوان",
    addressCopied: "تم نسخ العنوان!",
    mapRegionLabel: "خريطة OpenStreetMap لموقع كسكس بابل في مونتوبان",
    mapIframeTitle: "خريطة OpenStreetMap — كسكس بابل مونتوبان",
    openExternalOsm: "فتح في OpenStreetMap"
  }
} as const;

/**
 * Récupère les libellés localisés du bloc carte avec repli sécurisé sur le français
 */
export function getLocationMapLabels(locale?: string): LocationMapLabels {
  if (locale === "en" || locale === "ar" || locale === "fr") {
    return LOCATION_MAP_DICTIONARY[locale];
  }
  return LOCATION_MAP_DICTIONARY.fr;
}
