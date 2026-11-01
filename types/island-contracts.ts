/**
 * Types & Contrats d'Interface : Architecture en Îlots
 * Couscous Babel Refonte - Next.js 15 / React 19
 *
 * Définit les contrats de données typées, props et règles d'échange
 * pour les composants feuilles interactifs : MenuInteractiveView et ReservationModal.
 */

import type { Locale } from "@/lib/i18n/config";
import type { MenuCategory, MenuItem } from "@/data/menu";

// ==========================================
// 1. MenuInteractiveView Contracts
// ==========================================

export type MenuCategoryId =
  | "all"
  | "couscous"
  | "tajines"
  | "pastillas"
  | "briques"
  | "pastries";

export type MenuFilterType = "all" | "popular" | "veggie" | "halal" | "preorder";

export interface MenuInteractiveViewProps {
  /**
   * Catégories et plats résolus côté serveur (RSC)
   */
  categories: MenuCategory[];

  /**
   * Code de langue courant ('fr' | 'en' | 'ar')
   */
  locale: Locale;

  /**
   * Libellé traduit pour le badge de précommande
   */
  preOrderLabel: string;

  /**
   * Catégorie sélectionnée par défaut ou passée par le parent (optionnelle)
   */
  defaultCategory?: string;
  initialCategory?: MenuCategoryId | string;

  /**
   * Filtre actif par défaut ou passé par le parent (optionnel)
   */
  defaultFilter?: MenuFilterType;
  initialFilter?: MenuFilterType;

  /**
   * Terme de recherche initial (optionnel)
   */
  initialQuery?: string;
}

export interface TrayItem {
  id: string;
  name: string;
  price: number;
}

/**
 * Alias sémantique pour le Wishlist Tray (plateau d'envies)
 */
export type WishlistItem = TrayItem;

export interface MenuFilterParams {
  category: string;
  filter: MenuFilterType;
  query: string;
}

/**
 * Paramètres d'URL synchronisés avec useSearchParams
 */
export interface MenuSearchParams {
  q?: string;
  category?: string;
  filter?: MenuFilterType;
}

/**
 * Constantes d'architecture pour le composant Menu
 */
export const MENU_CONSTANTS = {
  SEARCH_DEBOUNCE_MS: 250,
  DEFAULT_CATEGORY: "all" as const,
  DEFAULT_FILTER: "all" as const,
} as const;

// ==========================================
// 2. ReservationModal Contracts
// ==========================================

export type DiningZone = "dining" | "terrace" | "private";

export interface ReservationData {
  guests: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  zone: DiningZone;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  preselectedDish?: string;
  locale?: Locale;
  createdAt?: string;
}

export interface ReservationPayload extends ReservationData {
  locale: Locale;
  createdAt: string;
}

export interface ReservationModalProps {
  /**
   * État d'ouverture de la modale
   */
  isOpen: boolean;

  /**
   * Handler de fermeture
   */
  onClose: () => void;

  /**
   * Langue active ('fr' | 'en' | 'ar')
   */
  locale: Locale;

  /**
   * Plat(s) préselectionné(s) depuis le menu ou le plateau d'envies
   */
  preselectedDish?: string;

  /**
   * Date initiale optionnelle (YYYY-MM-DD)
   */
  initialDate?: string;

  /**
   * Nombre de convives initial optionnel (1 à 20)
   */
  initialGuests?: number;

  /**
   * Callback appelé lors de la validation avec succès
   */
  onSuccess?: (payload: ReservationPayload) => void;
}

export interface ReservationFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  date?: string;
  time?: string;
  general?: string;
}

/**
 * Règles de validation et regex pour le formulaire de réservation
 */
export const RESERVATION_RULES = {
  MIN_GUESTS: 1,
  MAX_GUESTS: 20,
  DEFAULT_GUESTS: 2,
  DEFAULT_TIME: "19:30",
  DEFAULT_ZONE: "dining" as DiningZone,
  MIN_NAME_LENGTH: 2,
  MAX_NOTES_LENGTH: 500,
  PHONE_REGEX: /^(?:(?:\+|00)\d{1,3}[\s.-]*)?\d{9,14}$/,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
} as const;

/**
 * Contrat de signature pour l'import dynamique de canvas-confetti
 */
export type ConfettiTriggerFn = () => Promise<void>;

// ==========================================
// 3. Tunnel Stepper Contracts
// ==========================================

export * from "@/lib/contracts/tunnel";
