import type { Locale } from "@/lib/i18n/config";

/**
 * Seating zones available at Couscous Babel
 */
export type ReservationZone = "dining" | "terrace" | "private";

/**
 * Step numbers in the multi-step booking process
 * Step 1: Table & Timing (Guests, Date, Time, Zone)
 * Step 2: Contact Information (Name, Phone, Email, Special Requests)
 * Step 3: Confirmation & Celebration (Summary, Calendar integration, Confetti)
 */
export type ReservationStep = 1 | 2 | 3;

/**
 * Valid service hours and lunch/dinner booking time slots
 */
export const ALLOWED_TIME_SLOTS = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30"
] as const;

export type TimeSlot = (typeof ALLOWED_TIME_SLOTS)[number];

/**
 * Core form state for table reservations
 */
export interface ReservationFormData {
  guests: number;
  date: string;
  time: string;
  zone: ReservationZone;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  preselectedDish?: string;
  locale?: Locale;
  createdAt?: string;
}

export type ReservationPayload = ReservationFormData;

/**
 * Field-level validation error map
 */
export interface ReservationValidationErrors {
  guests?: string;
  date?: string;
  time?: string;
  zone?: string;
  name?: string;
  phone?: string;
  email?: string;
  general?: string;
}

/**
 * Props for the ReservationModal Client Component Island
 * Note: When crossing RSC boundaries, functions like onClose are accepted
 * as event callbacks between Client Components.
 */
export interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  preselectedDish?: string;
  initialDate?: string;
  initialGuests?: number;
  onSuccess?: (reservation: ReservationFormData) => void;
}

/**
 * Confetti trigger parameters specification
 */
export interface ConfettiBurstOptions {
  particleCount?: number;
  spread?: number;
  origin?: { x: number; y: number };
  colors?: string[];
  ticks?: number;
  scalar?: number;
}
