import type { Locale } from "@/lib/i18n/config";
import type {
  ReservationPayload,
  ReservationFormErrors,
  DiningZone
} from "@/types/island-contracts";
import { RESERVATION_RULES } from "@/types/island-contracts";

export interface ReservationFormData {
  guests: number;
  date: string;
  time: string;
  zone: DiningZone;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  preselectedDish?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ReservationFormErrors;
  sanitizedPhone: string;
}

export const VALIDATION_MESSAGES = {
  fr: {
    nameRequired: "Veuillez renseigner votre nom complet (au moins 2 caractères).",
    phoneRequired: "Numéro de téléphone requis pour la confirmation par SMS.",
    phoneInvalid: "Format de téléphone non valide (ex: 06 12 34 56 78 ou +33 6...).",
    dateRequired: "Veuillez choisir une date valide.",
    datePast: "La date de réservation ne peut pas être dans le passé.",
    timeRequired: "Veuillez sélectionner un créneau horaire.",
    emailInvalid: "Format d'adresse e-mail invalide.",
    guestsInvalid: "Le nombre de convives doit être compris entre 1 et 20.",
    general: "Veuillez corriger les informations requises avant de valider."
  },
  en: {
    nameRequired: "Please enter your full name (at least 2 characters).",
    phoneRequired: "Phone number required for SMS confirmation.",
    phoneInvalid: "Invalid phone number format (e.g. +33 6 12 34 56 78).",
    dateRequired: "Please select a valid date.",
    datePast: "The reservation date cannot be in the past.",
    timeRequired: "Please select a time slot.",
    emailInvalid: "Invalid email address format.",
    guestsInvalid: "Number of guests must be between 1 and 20.",
    general: "Please correct the required fields before submitting."
  },
  ar: {
    nameRequired: "يرجى كتابة الاسم الكامل (حرفين على الأقل).",
    phoneRequired: "رقم الهاتف مطلوب لتأكيد الحجز عبر الرسائل القصيرة.",
    phoneInvalid: "صيغة رقم الهاتف غير صالحة.",
    dateRequired: "يرجى تحديد تاريخ صالح.",
    datePast: "لا يمكن أن يكون تاريخ الحجز في الماضي.",
    timeRequired: "يرجى تحديد وقت الحجز.",
    emailInvalid: "صيغة البريد الإلكتروني غير صالحة.",
    guestsInvalid: "عدد الضيوف يجب أن يكون بين 1 و 20 شخصاً.",
    general: "يرجى تصحيح البيانات المطلوبة قبل إتمام الحجز."
  }
} as const;

export const ALLOWED_TIME_SLOTS: readonly string[] = [
  "12:00", "12:30", "13:00", "13:30",
  "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"
] as const;

/**
 * Normalise un numéro de téléphone en supprimant les espaces et tirets
 */
export function normalizePhone(phone: string): string {
  return phone.trim().replace(/[\s.-]/g, "");
}

/**
 * Valide un numéro de téléphone français ou international
 */
export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed) return false;
  
  // Utilisation de la REGEX stricte définie dans le contrat d'îlot
  if (RESERVATION_RULES.PHONE_REGEX.test(trimmed)) {
    return true;
  }

  // Vérification de repli sur les chiffres nettoyés (entre 9 et 15 chiffres)
  const cleaned = normalizePhone(trimmed).replace(/^\+/, "");
  return /^\d{9,15}$/.test(cleaned);
}

/**
 * Valide si une date est au format YYYY-MM-DD et n'est pas antérieure à aujourd'hui
 */
export function isValidReservationDate(dateStr: string): { valid: boolean; isPast: boolean } {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { valid: false, isPast: false };
  }

  const selectedDate = new Date(`${dateStr}T00:00:00`);
  if (isNaN(selectedDate.getTime())) {
    return { valid: false, isPast: false };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (selectedDate < today) {
    return { valid: false, isPast: true };
  }

  return { valid: true, isPast: false };
}

/**
 * Valide l'ensemble du formulaire de réservation selon les règles strictes
 */
export function validateReservationForm(
  data: ReservationFormData,
  locale: Locale = "fr"
): ValidationResult {
  const errors: ReservationFormErrors = {};
  const msgs = VALIDATION_MESSAGES[locale] || VALIDATION_MESSAGES.fr;

  // 1. Nom
  const trimmedName = data.name.trim();
  if (!trimmedName || trimmedName.length < RESERVATION_RULES.MIN_NAME_LENGTH) {
    errors.name = msgs.nameRequired;
  }

  // 2. Téléphone
  const trimmedPhone = data.phone.trim();
  if (!trimmedPhone) {
    errors.phone = msgs.phoneRequired;
  } else if (!isValidPhone(trimmedPhone)) {
    errors.phone = msgs.phoneInvalid;
  }

  // 3. Date
  const dateCheck = isValidReservationDate(data.date);
  if (!dateCheck.valid) {
    errors.date = dateCheck.isPast ? msgs.datePast : msgs.dateRequired;
  }

  // 4. Heure
  if (!data.time || !ALLOWED_TIME_SLOTS.includes(data.time)) {
    errors.time = msgs.timeRequired;
  }

  // 5. Convives
  if (
    typeof data.guests !== "number" ||
    data.guests < RESERVATION_RULES.MIN_GUESTS ||
    data.guests > RESERVATION_RULES.MAX_GUESTS
  ) {
    errors.general = msgs.guestsInvalid;
  }

  // 6. Email optionnel
  if (data.email && data.email.trim()) {
    const trimmedEmail = data.email.trim();
    if (!RESERVATION_RULES.EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = msgs.emailInvalid;
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  if (hasErrors && !errors.general) {
    errors.general = msgs.general;
  }

  return {
    isValid: !hasErrors,
    errors,
    sanitizedPhone: normalizePhone(data.phone)
  };
}

/**
 * Génère le lien universel Google Calendar pour la réservation
 */
export function generateGoogleCalendarUrl(booking: ReservationPayload): string {
  const dateStr = booking.date.replace(/-/g, "");
  const [hours, minutes] = (booking.time || "19:30").split(":");
  const startDateTime = `${dateStr}T${hours}${minutes}00`;

  const endH = String(Math.min(23, Number(hours) + 2)).padStart(2, "0");
  const endDateTime = `${dateStr}T${endH}${minutes}00`;

  const title = encodeURIComponent("Dîner chez Couscous Babel");
  const details = encodeURIComponent(
    `Réservation confirmée pour ${booking.guests} personne(s).\n` +
    `Zone : ${booking.zone}\n` +
    `Client : ${booking.name} (${booking.phone})\n` +
    (booking.preselectedDish ? `Plat souhaité : ${booking.preselectedDish}\n` : "") +
    (booking.notes ? `Demandes spéciales : ${booking.notes}\n` : "") +
    `Adresse : 671 Av. Jean Moulin, 82000 Montauban\n` +
    `Téléphone : 01 42 08 20 20`
  );
  const location = encodeURIComponent("Couscous Babel, 671 Av. Jean Moulin, 82000 Montauban");

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startDateTime}/${endDateTime}&details=${details}&location=${location}`;
}
