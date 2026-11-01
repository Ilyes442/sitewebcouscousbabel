import type { Locale } from "@/lib/i18n/config";

/**
 * Identifiant strict de chaque étape dans le tunnel de découverte et réservation Couscous Babel
 * Étape 1 : Sélection Gourmande (Plateau d'envies / Wishlist Tray sur le Menu)
 * Étape 2 : Table & Horaires (Convives, Date, Heure, Espace & Coordonnées dans la modale)
 * Étape 3 : Confirmation & Célébration (Succès instantané, récapitulatif, SMS et agenda)
 */
export type TunnelStepId = 1 | 2 | 3;

/**
 * Statut visuel et sémantique d'une étape
 */
export type StepStatus = "completed" | "current" | "upcoming";

/**
 * Définition contractuelle multilingue d'une étape du tunnel
 */
export interface TunnelStepDefinition {
  readonly id: TunnelStepId;
  readonly number: number;
  readonly label: Record<Locale, string>;
  readonly shortLabel: Record<Locale, string>;
  readonly description: Record<Locale, string>;
}

/**
 * État résolu à l'exécution pour les composants d'interface
 */
export interface TunnelStepState {
  id: TunnelStepId;
  number: number;
  label: string;
  shortLabel: string;
  description: string;
  status: StepStatus;
  isCurrent: boolean;
  isCompleted: boolean;
}

/**
 * Contrat de configuration pour l'indicateur visuel d'étapes (Tray & Modal)
 */
export interface StepperConfig {
  currentStep: TunnelStepId;
  hasPreselection?: boolean;
  itemCount?: number;
  locale: Locale;
}

/**
 * Matrice canonique des étapes du tunnel Couscous Babel
 */
export const TUNNEL_STEPS: readonly TunnelStepDefinition[] = [
  {
    id: 1,
    number: 1,
    label: {
      fr: "Sélection gourmande",
      en: "Gourmet Selection",
      ar: "اختيار الأطباق"
    },
    shortLabel: {
      fr: "1. Sélection",
      en: "1. Selection",
      ar: "1. الأطباق"
    },
    description: {
      fr: "Plateau d'envies & spécialités",
      en: "Wishlist tray & dishes",
      ar: "قائمة الرغبات والأطباق"
    }
  },
  {
    id: 2,
    number: 2,
    label: {
      fr: "Table & Horaires",
      en: "Table & Time",
      ar: "الطاولة والموعد"
    },
    shortLabel: {
      fr: "2. Table",
      en: "2. Table",
      ar: "2. الطاولة"
    },
    description: {
      fr: "Convives, créneau & coordonnées",
      en: "Guests, time & contact",
      ar: "الضيوف، الموعد والتفاصيل"
    }
  },
  {
    id: 3,
    number: 3,
    label: {
      fr: "Confirmation",
      en: "Confirmation",
      ar: "تأكيد الحجز"
    },
    shortLabel: {
      fr: "3. Confirmé",
      en: "3. Confirmed",
      ar: "3. التأكيد"
    },
    description: {
      fr: "Validation instantanée & SMS",
      en: "Instant booking & SMS",
      ar: "تأكيد فوري وإشعار"
    }
  }
] as const;

/**
 * Résout l'état complet des étapes selon l'étape courante et la langue
 */
export function computeTunnelStepStates(
  currentStep: TunnelStepId,
  locale: Locale
): TunnelStepState[] {
  return TUNNEL_STEPS.map((step) => {
    let status: StepStatus;
    if (step.id < currentStep) {
      status = "completed";
    } else if (step.id === currentStep) {
      status = "current";
    } else {
      status = "upcoming";
    }

    return {
      id: step.id,
      number: step.number,
      label: step.label[locale] || step.label.fr,
      shortLabel: step.shortLabel[locale] || step.shortLabel.fr,
      description: step.description[locale] || step.description.fr,
      status,
      isCurrent: status === "current",
      isCompleted: status === "completed"
    };
  });
}
