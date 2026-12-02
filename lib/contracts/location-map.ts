import type { Locale } from "@/lib/i18n/config";

/**
 * Mode d'affichage du composant de carte interactive sur la page Contact :
 * - "interactive-plan" : Carte vectorielle & topographique interactive native (0 requête externe bloquante, 0 sub-frame-error)
 * - "osm-embed" : Carte OpenStreetMap embarquée conforme aux directives CSP frame-src
 */
export type MapRenderMode = "interactive-plan" | "osm-embed";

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
  readonly defaultZoom: number;
  readonly minZoom: number;
  readonly maxZoom: number;
  readonly osmBoundingBox: readonly [number, number, number, number];
  readonly osmEmbedUrl: string;
  readonly osmExternalUrl: string;
  readonly googleMapsDirectionsUrl: string;
}

/**
 * Repère cartographique (Point d'intérêt / Axe routier autour du restaurant)
 */
export interface MapLandmark {
  readonly id: string;
  readonly label: Record<Locale, string>;
  readonly category: "restaurant" | "road" | "parking" | "landmark";
  readonly xPercent: number;
  readonly yPercent: number;
}

/**
 * Libellés localisés (FR, EN, AR) pour le bloc de localisation et les contrôles de carte
 */
export interface LocationMapLabels {
  readonly kicker: string;
  readonly descriptionPrefix: string;
  readonly descriptionSuffix: string;
  readonly parkingBadge: string;
  readonly pickupBadge: string;
  readonly copyAddress: string;
  readonly addressCopied: string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly resetView: string;
  readonly switchToOsm: string;
  readonly switchToPlan: string;
  readonly mapRegionLabel: string;
  readonly pinTitle: string;
  readonly pinSubtitle: string;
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
 * Origines explicitement autorisées dans la directive CSP frame-src et connect-src
 */
export const ALLOWED_MAP_CSP_ORIGINS = {
  frameSrc: [
    "'self'",
    "https://www.openstreetmap.org",
    "https://maps.google.com",
    "https://www.google.com"
  ],
  connectSrc: [
    "'self'",
    "https://*.tile.openstreetmap.org",
    "https://nominatim.openstreetmap.org"
  ]
} as const;

/**
 * Configuration géographique canonique de Couscous Babel (Montauban)
 * Alignée avec le graphe JSON-LD Schema.org Restaurant (44.028637, 1.368609)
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
  defaultZoom: 15,
  minZoom: 13,
  maxZoom: 18,
  osmBoundingBox: [1.358609, 44.021637, 1.378609, 44.035637],
  osmEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=1.358609%2C44.021637%2C1.378609%2C44.035637&layer=mapnik&marker=44.028637%2C1.368609",
  osmExternalUrl:
    "https://www.openstreetmap.org/?mlat=44.028637&mlon=1.368609#map=16/44.028637/1.368609",
  googleMapsDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=671+Avenue+Jean+Moulin,+82000+Montauban"
} as const;

/**
 * Points de repère topographiques autour du 671 Avenue Jean Moulin à Montauban
 */
export const MONTAUBAN_MAP_LANDMARKS: readonly MapLandmark[] = [
  {
    id: "couscous-babel",
    label: {
      fr: "Couscous Babel • 671 Av. Jean Moulin",
      en: "Couscous Babel • 671 Av. Jean Moulin",
      ar: "كسكس بابل • 671 شارع جان مولان"
    },
    category: "restaurant",
    xPercent: 50,
    yPercent: 48
  },
  {
    id: "parking-client",
    label: {
      fr: "Parking Facile & Retrait",
      en: "Easy Parking & Pickup",
      ar: "موقف سهل واستلام الطلبات"
    },
    category: "parking",
    xPercent: 56,
    yPercent: 58
  },
  {
    id: "axe-jean-moulin",
    label: {
      fr: "Avenue Jean Moulin (D820)",
      en: "Avenue Jean Moulin (D820)",
      ar: "شارع جان مولان (D820)"
    },
    category: "road",
    xPercent: 34,
    yPercent: 34
  },
  {
    id: "acces-a20",
    label: {
      fr: "Accès Rapide Rocade / A20",
      en: "Fast Access Ring Road / A20",
      ar: "وصول سريع للطريق الدائري A20"
    },
    category: "road",
    xPercent: 76,
    yPercent: 26
  },
  {
    id: "centre-montauban",
    label: {
      fr: "Vers Centre-Ville Montauban",
      en: "Towards Montauban Center",
      ar: "باتجاه وسط مدينة مونتوبان"
    },
    category: "landmark",
    xPercent: 24,
    yPercent: 76
  }
] as const;

/**
 * Dictionnaire de traductions intégré pour le bloc de localisation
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
    zoomIn: "Zoomer sur la carte",
    zoomOut: "Dézoomer la carte",
    resetView: "Recentrer sur Couscous Babel",
    switchToOsm: "Vue OpenStreetMap",
    switchToPlan: "Plan Interactif",
    mapRegionLabel: "Carte interactive de localisation Couscous Babel à Montauban",
    pinTitle: "Couscous Babel Montauban",
    pinSubtitle: "671 Avenue Jean Moulin • À emporter & sur commande",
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
    zoomIn: "Zoom in on map",
    zoomOut: "Zoom out on map",
    resetView: "Recenter on Couscous Babel",
    switchToOsm: "OpenStreetMap View",
    switchToPlan: "Interactive Plan",
    mapRegionLabel: "Interactive location map for Couscous Babel in Montauban",
    pinTitle: "Couscous Babel Montauban",
    pinSubtitle: "671 Avenue Jean Moulin • Takeaway & pre-orders",
    openExternalOsm: "Open in OpenStreetMap"
  },
  ar: {
    kicker: "الوصول واستلام الطلبات",
    descriptionPrefix: "يقع في",
    descriptionSuffix:
      "، مع موقف سيارات سهل ومجاني بالقرب من المطعم لاستلام طلباتكم الساخنة بكل راحة وسهولة.",
    parkingBadge: "موقف سيارات مجاني قريب",
    pickupBadge: "استلام سريع للطلبات الساخنة",
    copyAddress: "نسخ العنوان",
    addressCopied: "تم نسخ العنوان!",
    zoomIn: "تكبير الخريطة",
    zoomOut: "تصغير الخريطة",
    resetView: "إعادة التوسيط على كسكس بابل",
    switchToOsm: "خريطة OpenStreetMap",
    switchToPlan: "المخطط التفاعلي",
    mapRegionLabel: "خريطة تفاعلية لموقع مطعم كسكس بابل في مونتوبان",
    pinTitle: "كسكس بابل مونتوبان",
    pinSubtitle: "671 شارع جان مولان • طلبات سفري وحسب الطلب",
    openExternalOsm: "فتح في OpenStreetMap"
  }
} as const;

/**
 * Calcule le facteur d'échelle visuel à partir du niveau de zoom (13..18)
 */
export function computeMapZoomScale(zoom: number): number {
  const clamped = Math.max(
    COUSCOUS_BABEL_LOCATION.minZoom,
    Math.min(COUSCOUS_BABEL_LOCATION.maxZoom, Math.round(zoom))
  );
  const delta = clamped - COUSCOUS_BABEL_LOCATION.defaultZoom;
  return Number((1 + delta * 0.18).toFixed(2));
}

/**
 * Récupère les libellés localisés du bloc carte avec repli sécurisé sur le français
 */
export function getLocationMapLabels(locale?: string): LocationMapLabels {
  if (locale === "en" || locale === "ar" || locale === "fr") {
    return LOCATION_MAP_DICTIONARY[locale];
  }
  return LOCATION_MAP_DICTIONARY.fr;
}
