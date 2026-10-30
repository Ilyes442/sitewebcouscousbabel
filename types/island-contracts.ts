/**
 * Types & Contrats d'Interface : Architecture en Îlots
 * Couscous Babel Refonte - Next.js 15 / React 19
 */

import type { Locale } from "@/lib/i18n/config";
import type { MenuCategory, MenuItem } from "@/data/menu";

// ==========================================
// 1. MenuInteractiveView Contracts
// ==========================================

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
   * Catégorie sélectionnée par défaut (optionnelle)
   */
  defaultCategory?: string;

  /**
   * Filtre actif par défaut (optionnel)
   */
  defaultFilter?: MenuFilterType;
}

export interface TrayItem {
  id: string;
  name: string;
  price: number;
}

export interface MenuFilterParams {
  category: string;
  filter: MenuFilterType;
  query: string;
}

// ==========================================
// 2. ReservationModal Contracts
// ==========================================

export type DiningZone = "dining" | "terrace" | "private";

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
   * Langue active
   */
  locale: Locale;

  /**
   * Plat(s) préselectionné(s) depuis le menu ou le panier
   */
  preselectedDish?: string;

  /**
   * Callback appelé lors de la validation avec succès
   */
  onSuccess?: (payload: ReservationPayload) => void;
}

export interface ReservationPayload {
  guests: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  zone: DiningZone;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  preselectedDish?: string;
  locale: Locale;
  createdAt: string;
}

export interface ReservationFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  date?: string;
  time?: string;
  general?: string;
}
