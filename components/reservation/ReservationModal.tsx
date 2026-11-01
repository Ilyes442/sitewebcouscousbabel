"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Clock,
  Users,
  Sparkles,
  CheckCircle2,
  X,
  Phone,
  User,
  Mail,
  Utensils,
  CalendarPlus,
  ShieldCheck,
  PartyPopper,
  AlertCircle,
  Check
} from "lucide-react";
import type {
  ReservationModalProps,
  ReservationPayload,
  ReservationFormErrors,
  DiningZone
} from "@/types/island-contracts";
import { RESERVATION_RULES } from "@/types/island-contracts";
import type { TunnelStepId } from "@/lib/contracts/tunnel";
import { computeTunnelStepStates } from "@/lib/contracts/tunnel";
import {
  ALLOWED_TIME_SLOTS,
  validateReservationForm,
  generateGoogleCalendarUrl,
  type ReservationFormData
} from "./reservation-validation";

const labels = {
  fr: {
    title: "Réserver une Table",
    subtitle: "Une table d'exception chez Couscous Babel à Montauban",
    tagline: "Réservation en Direct",
    guests: "Nombre de convives",
    date: "Date souhaitée",
    time: "Créneau horaire",
    zone: "Espace préféré",
    zoneDining: "Grande Salle Orientale",
    zoneTerrace: "Terrasse Chauffée",
    zonePrivate: "Salon Intimiste",
    name: "Nom & Prénom",
    namePlaceholder: "Ilyes Ben...",
    phone: "Numéro de téléphone",
    phonePlaceholder: "06 12 34 56 78",
    email: "Adresse e-mail (facultatif)",
    emailPlaceholder: "contact@exemple.fr",
    notes: "Demande spéciale (intolérances, événement...)",
    notesPlaceholder: "Ex: Table au calme, couscous sans gluten...",
    preselectedBadge: "Plat sélectionné :",
    confirmBtn: "Confirmer ma réservation",
    successTitle: "Votre table est réservée !",
    successText: "Merci ! Notre équipe a bien enregistré votre réservation. Un SMS de confirmation vous a été adressé.",
    bookingDetails: "Récapitulatif de la réservation",
    detailName: "Nom :",
    detailGuests: "Convives :",
    detailDateTime: "Date & Heure :",
    detailZone: "Espace :",
    detailPhone: "Téléphone :",
    detailEmail: "E-mail :",
    detailDish: "Plat souhaité :",
    addToCal: "Ajouter à mon agenda",
    close: "Fermer",
    guarantee: "Réservation instantanée sans prépaiement · Confirmation immédiate",
    personSingular: "personne",
    personPlural: "personnes",
    stepperAriaLabel: "Progression de la réservation",
    stepCompletedSr: "terminée :",
    stepCurrentSr: "en cours :",
    stepUpcomingSr: "à venir :",
    step1MenuExplored: "Carte explorée",
    step3Celebration: "Table confirmée !"
  },
  en: {
    title: "Book a Table",
    subtitle: "An exceptional culinary journey at Couscous Babel in Montauban",
    tagline: "Direct Booking",
    guests: "Number of guests",
    date: "Preferred date",
    time: "Time slot",
    zone: "Preferred seating",
    zoneDining: "Oriental Main Dining",
    zoneTerrace: "Heated Terrace",
    zonePrivate: "Cozy Lounge",
    name: "Full Name",
    namePlaceholder: "John Doe...",
    phone: "Phone Number",
    phonePlaceholder: "+33 6 12 34 56 78",
    email: "Email Address (optional)",
    emailPlaceholder: "john@example.com",
    notes: "Special requests (allergies, celebration...)",
    notesPlaceholder: "E.g. Quiet corner, gluten-free option...",
    preselectedBadge: "Selected dish:",
    confirmBtn: "Confirm my reservation",
    successTitle: "Your table is booked!",
    successText: "Thank you! Your table is reserved. A confirmation SMS will be sent shortly.",
    bookingDetails: "Booking Summary",
    detailName: "Name:",
    detailGuests: "Guests:",
    detailDateTime: "Date & Time:",
    detailZone: "Seating:",
    detailPhone: "Phone:",
    detailEmail: "Email:",
    detailDish: "Selected dish:",
    addToCal: "Add to Calendar",
    close: "Close",
    guarantee: "Instant booking without prepayment · Direct confirmation",
    personSingular: "guest",
    personPlural: "guests",
    stepperAriaLabel: "Reservation progress",
    stepCompletedSr: "completed:",
    stepCurrentSr: "in progress:",
    stepUpcomingSr: "upcoming:",
    step1MenuExplored: "Menu explored",
    step3Celebration: "Table confirmed!"
  },
  ar: {
    title: "حجز طاولة",
    subtitle: "تجربة ضيافة استثنائية في كسكس بابل بمونتوبان",
    tagline: "حجز مباشر",
    guests: "عدد الضيوف",
    date: "التاريخ المطلوب",
    time: "التوقيت",
    zone: "المكان المفضل",
    zoneDining: "القاعة الشرقية الكبرى",
    zoneTerrace: "الشرفة الخارجية",
    zonePrivate: "الصالون الخاص",
    name: "الاسم الكامل",
    namePlaceholder: "محمد علي...",
    phone: "رقم الهاتف",
    phonePlaceholder: "06 12 34 56 78",
    email: "البريد الإلكتروني (اختياري)",
    emailPlaceholder: "contact@example.com",
    notes: "ملاحظات خاصة (حساسية، مناسبة...)",
    notesPlaceholder: "مثال: طاولة هادئة...",
    preselectedBadge: "الطبق المختار:",
    confirmBtn: "تأكيد الحجز الآن",
    successTitle: "تم تأكيد حجز طاولتكم بنجاح !",
    successText: "شكراً لثقتكم. لقد تم تسجيل حجزكم وسنوافيكم بتأكيد فوري عبر رسالة نصية قصيرة.",
    bookingDetails: "تفاصيل الحجز",
    detailName: "الاسم :",
    detailGuests: "الضيوف :",
    detailDateTime: "التاريخ والتوقيت :",
    detailZone: "المكان :",
    detailPhone: "الهاتف :",
    detailEmail: "البريد :",
    detailDish: "الطبق المفضل :",
    addToCal: "إضافة إلى التقويم",
    close: "إغلاق",
    guarantee: "حجز فوري بدون دفع مسبق · تأكيد فوري",
    personSingular: "شخص",
    personPlural: "أشخاص",
    stepperAriaLabel: "مراحل الحجز",
    stepCompletedSr: "اكتملت:",
    stepCurrentSr: "قيد التنفيذ:",
    stepUpcomingSr: "قادمة:",
    step1MenuExplored: "تم تصفح القائمة",
    step3Celebration: "تم تأكيد الطاولة!"
  }
} as const;

interface TunnelStepperProps {
  currentStep: TunnelStepId;
  locale: "fr" | "en" | "ar";
  preselectedDish?: string;
  stepperAriaLabel: string;
  stepCompletedSr: string;
  stepCurrentSr: string;
  stepUpcomingSr: string;
  step1MenuExplored: string;
  step3Celebration: string;
}

function TunnelStepper({
  currentStep,
  locale,
  preselectedDish,
  stepperAriaLabel,
  stepCompletedSr,
  stepCurrentSr,
  stepUpcomingSr,
  step1MenuExplored,
  step3Celebration
}: TunnelStepperProps) {
  const steps = computeTunnelStepStates(currentStep, locale);
  const dishCount = preselectedDish
    ? preselectedDish
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0;

  return (
    <nav
      aria-label={stepperAriaLabel}
      className="reservation-stepper mb-6 rounded-2xl border border-gold/30 bg-[#16120F]/90 p-3 sm:p-4 shadow-inner"
    >
      <ol className="flex items-center justify-between gap-1 sm:gap-2" role="list">
        {steps.map((step, idx) => {
          const isCurrent = step.isCurrent;
          const isCompleted = step.isCompleted;

          const srStatus = isCompleted
            ? stepCompletedSr
            : isCurrent
            ? stepCurrentSr
            : stepUpcomingSr;

          const step1CountLabel =
            locale === "fr"
              ? `${dishCount} plat${dishCount > 1 ? "s" : ""} sélectionné${dishCount > 1 ? "s" : ""}`
              : locale === "en"
              ? `${dishCount} dish${dishCount > 1 ? "es" : ""} selected`
              : `${dishCount} أطباق مختارة`;

          return (
            <React.Fragment key={step.id}>
              <li
                className="step-item flex flex-1 items-center gap-1.5 sm:gap-2 min-w-0"
                aria-current={isCurrent ? "step" : undefined}
              >
                <span className="sr-only">
                  {`Étape ${step.number} ${srStatus} ${step.label}`}
                </span>

                {/* Step Badge */}
                <span
                  aria-hidden="true"
                  className={`step-badge flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                    isCompleted
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                      : isCurrent
                      ? "bg-gold text-ink font-bold shadow-md ring-2 ring-gold/40 animate-pulse"
                      : "border border-sand/20 bg-black/40 text-sand/40"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    step.number
                  )}
                </span>

                {/* Step Labels */}
                <div className="flex flex-col min-w-0">
                  <span
                    className={`step-label truncate text-[11px] sm:text-xs font-semibold ${
                      isCurrent
                        ? "text-amber-300 font-bold"
                        : isCompleted
                        ? "text-emerald-400"
                        : "text-sand/60"
                    }`}
                  >
                    <span className="sm:hidden">{step.shortLabel}</span>
                    <span className="hidden sm:inline">
                      {step.id === 1 && dishCount > 0
                        ? `${step.label} (${dishCount})`
                        : step.id === 3 && currentStep === 3
                        ? step3Celebration
                        : step.label}
                    </span>
                  </span>
                  <span className="hidden md:inline truncate text-[10px] text-sand/70">
                    {step.id === 1
                      ? dishCount > 0
                        ? step1CountLabel
                        : step1MenuExplored
                      : step.description}
                  </span>
                </div>
              </li>

              {idx < steps.length - 1 && (
                <li
                  aria-hidden="true"
                  className={`step-separator h-0.5 w-3 sm:w-6 shrink-0 transition-colors duration-300 ${
                    step.isCompleted
                      ? "bg-emerald-500/50"
                      : isCurrent
                      ? "bg-gold/40"
                      : "bg-sand/20"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

export function ReservationModal({
  isOpen,
  onClose,
  locale,
  preselectedDish,
  onSuccess
}: ReservationModalProps) {
  const t = labels[locale] || labels.fr;
  const isRtl = locale === "ar";

  // Today's date in YYYY-MM-DD
  const getTodayStr = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  // Form states
  const [guests, setGuests] = useState<number>(RESERVATION_RULES.DEFAULT_GUESTS);
  const [date, setDate] = useState<string>(getTodayStr);
  const [time, setTime] = useState<string>(RESERVATION_RULES.DEFAULT_TIME);
  const [zone, setZone] = useState<DiningZone>(RESERVATION_RULES.DEFAULT_ZONE);
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [notes, setNotes] = useState<string>(
    preselectedDish ? `Plat souhaité : ${preselectedDish}` : ""
  );

  // Status & error states
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [errors, setErrors] = useState<ReservationFormErrors>({});
  const [lastPayload, setLastPayload] = useState<ReservationPayload | null>(null);

  // DOM Refs for focus management & accessibility
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Synchronize preselectedDish when it changes
  useEffect(() => {
    if (preselectedDish) {
      setNotes((prev) => {
        if (!prev || prev.includes("Plat souhaité")) {
          return `Plat souhaité : ${preselectedDish}`;
        }
        return `${prev} (Plat souhaité : ${preselectedDish})`;
      });
    }
  }, [preselectedDish]);

  // Reset form when opening fresh
  useEffect(() => {
    if (isOpen) {
      setIsSuccess(false);
      setErrors({});
      setDate(getTodayStr());
    }
  }, [isOpen]);

  // Dynamic import on demand for canvas-confetti (strictly segregated from initial bundle)
  const triggerConfetti = useCallback(async () => {
    try {
      // 1. Accessibility guard: respect prefers-reduced-motion (WCAG 2.2 AAA)
      const isReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (isReducedMotion) return;

      // 2. Dynamic import à la demande
      const confettiModule = await import("canvas-confetti");
      const confetti = confettiModule.default;

      // 3. First burst: Oriental brand colors (Gold, Amber, Emerald, Sand)
      confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#D4AF37", "#F59E0B", "#10B981", "#E5E7EB", "#B45309"],
        disableForReducedMotion: true
      });

      // 4. Secondary lateral bursts for festive celebration
      setTimeout(() => {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#D4AF37", "#10B981"],
          disableForReducedMotion: true
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#D4AF37", "#F59E0B"],
          disableForReducedMotion: true
        });
      }, 200);
    } catch (err) {
      // Graceful degradation: never block user flow if confetti fails
      console.warn("Confetti dynamic load failed gracefully:", err);
    }
  }, []);

  // Form submission handler with strict validation
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData: ReservationFormData = {
      guests,
      date,
      time,
      zone,
      name,
      phone,
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
      preselectedDish
    };

    const validation = validateReservationForm(formData, locale);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

    const payload: ReservationPayload = {
      guests,
      date,
      time,
      zone,
      name: name.trim(),
      phone: validation.sanitizedPhone || phone.trim(),
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
      preselectedDish: preselectedDish || undefined,
      locale,
      createdAt: new Date().toISOString()
    };

    setLastPayload(payload);
    setIsSuccess(true);

    // Call downstream listener if registered
    if (onSuccess) {
      try {
        onSuccess(payload);
      } catch (err) {
        console.error("Reservation onSuccess callback error:", err);
      }
    }

    // Trigger celebration
    triggerConfetti();
  };

  // Google Calendar integration
  const handleAddToCalendar = () => {
    if (!lastPayload) return;
    const url = generateGoogleCalendarUrl(lastPayload);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Focus Trap, Body Scroll Lock, and Escape Key Handling
  useEffect(() => {
    if (!isOpen) return;

    // Save previous active element to restore focus on close
    previousActiveElement.current = document.activeElement as HTMLElement | null;

    // Lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Set initial focus
    const timer = setTimeout(() => {
      const modal = modalRef.current;
      if (!modal) return;

      const focusableSelector =
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const focusableElements = modal.querySelectorAll<HTMLElement>(focusableSelector);

      if (focusableElements.length > 0) {
        // Prefer first input or close button
        const firstInput = modal.querySelector<HTMLElement>("input, select");
        (firstInput || focusableElements[0]).focus();
      }
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab") {
        const modal = modalRef.current;
        if (!modal) return;

        const focusableSelector =
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const focusableElements = Array.from(
          modal.querySelectorAll<HTMLElement>(focusableSelector)
        ).filter((el) => el.offsetParent !== null);

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || !modal.contains(document.activeElement)) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement || !modal.contains(document.activeElement)) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;

      // Restore focus to original element
      if (
        previousActiveElement.current &&
        typeof previousActiveElement.current.focus === "function"
      ) {
        previousActiveElement.current.focus();
      }
    };
  }, [isOpen, onClose]);

  const zoneOptions: Array<{ id: DiningZone; label: string; icon: string }> = [
    { id: "dining", label: t.zoneDining, icon: "🏛️" },
    { id: "terrace", label: t.zoneTerrace, icon: "🌿" },
    { id: "private", label: t.zonePrivate, icon: "✨" }
  ];

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reservation-modal-title"
          aria-describedby="reservation-modal-desc"
          dir={isRtl ? "rtl" : "ltr"}
        >
          {/* Backdrop with motion blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal Window Container */}
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-gold/40 bg-[#120F0D] p-6 shadow-2xl md:p-8 text-sand"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className={`absolute top-4 ${
                isRtl ? "left-4" : "right-4"
              } rounded-full p-2 text-sand/80 transition-colors hover:bg-gold/15 hover:text-amber-300 focus:outline-none focus:ring-2 focus:ring-gold`}
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>

            {!isSuccess ? (
              <div>
                {/* Modal Header */}
                <div className="mb-6 space-y-1.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-gold/15 px-3 py-1 text-xs font-bold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t.tagline}</span>
                  </div>
                  <h2
                    id="reservation-modal-title"
                    className="font-heading text-2xl font-bold tracking-tight text-white md:text-3xl"
                  >
                    {t.title}
                  </h2>
                  <p id="reservation-modal-desc" className="text-xs text-sand/80 md:text-sm">
                    {t.subtitle}
                  </p>
                </div>

                {/* Tunnel Stepper Navigation */}
                <TunnelStepper
                  currentStep={2}
                  locale={locale}
                  preselectedDish={preselectedDish}
                  stepperAriaLabel={t.stepperAriaLabel}
                  stepCompletedSr={t.stepCompletedSr}
                  stepCurrentSr={t.stepCurrentSr}
                  stepUpcomingSr={t.stepUpcomingSr}
                  step1MenuExplored={t.step1MenuExplored}
                  step3Celebration={t.step3Celebration}
                />

                {/* Preselected Dish Notification Badge */}
                {preselectedDish ? (
                  <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-gold/15 px-3.5 py-2 text-xs font-bold text-amber-300">
                    <Utensils className="h-4 w-4 shrink-0" />
                    <span>
                      <strong className="font-semibold">{t.preselectedBadge}</strong>{" "}
                      {preselectedDish}
                    </span>
                  </div>
                ) : null}

                {/* General Alert Error Banner */}
                {errors.general ? (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-300"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                    <span>{errors.general}</span>
                  </div>
                ) : null}

                {/* Reservation Form */}
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Row 1: Guests, Date, Time */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {/* Guests Selection */}
                    <div>
                      <label
                        htmlFor="reservation-guests"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90"
                      >
                        <Users className="h-3.5 w-3.5 text-gold" />
                        <span>{t.guests}</span>
                      </label>
                      <select
                        id="reservation-guests"
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2.5 text-sm text-sand focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20].map((num) => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? t.personSingular : t.personPlural}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Date Picker */}
                    <div>
                      <label
                        htmlFor="reservation-date"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90"
                      >
                        <Calendar className="h-3.5 w-3.5 text-gold" />
                        <span>{t.date} *</span>
                      </label>
                      <input
                        id="reservation-date"
                        type="date"
                        value={date}
                        min={getTodayStr()}
                        onChange={(e) => {
                          setDate(e.target.value);
                          if (errors.date) {
                            setErrors((prev) => ({ ...prev, date: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.date)}
                        aria-errormessage={errors.date ? "reservation-date-error" : undefined}
                        className={`w-full rounded-xl border bg-[#1A1613] px-3 py-2 text-sm text-sand focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold ${
                          errors.date ? "border-red-500" : "border-gold/30"
                        }`}
                        required
                      />
                      {errors.date ? (
                        <p
                          id="reservation-date-error"
                          role="alert"
                          className="mt-1 text-[11px] text-red-400"
                        >
                          {errors.date}
                        </p>
                      ) : null}
                    </div>

                    {/* Time Picker */}
                    <div>
                      <label
                        htmlFor="reservation-time"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90"
                      >
                        <Clock className="h-3.5 w-3.5 text-gold" />
                        <span>{t.time} *</span>
                      </label>
                      <select
                        id="reservation-time"
                        value={time}
                        onChange={(e) => {
                          setTime(e.target.value);
                          if (errors.time) {
                            setErrors((prev) => ({ ...prev, time: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.time)}
                        aria-errormessage={errors.time ? "reservation-time-error" : undefined}
                        className={`w-full rounded-xl border bg-[#1A1613] px-3 py-2.5 text-sm text-sand focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold ${
                          errors.time ? "border-red-500" : "border-gold/30"
                        }`}
                      >
                        {ALLOWED_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                      {errors.time ? (
                        <p
                          id="reservation-time-error"
                          role="alert"
                          className="mt-1 text-[11px] text-red-400"
                        >
                          {errors.time}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Seating Preference Zone */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-sand/90">
                      {t.zone}
                    </label>
                    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.zone}>
                      {zoneOptions.map((item) => {
                        const isSelected = zone === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setZone(item.id)}
                            className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center text-xs transition-all ${
                              isSelected
                                ? "border-gold bg-gold/20 text-white font-bold shadow-sm ring-1 ring-gold/50"
                                : "border-gold/20 bg-[#1A1613]/80 text-sand/70 hover:border-gold/40"
                            }`}
                          >
                            <span className="text-base" aria-hidden="true">
                              {item.icon}
                            </span>
                            <span className="mt-1 line-clamp-1">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Row 2: Name & Phone */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Name Field */}
                    <div>
                      <label
                        htmlFor="reservation-name"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90"
                      >
                        <User className="h-3.5 w-3.5 text-gold" />
                        <span>{t.name} *</span>
                      </label>
                      <input
                        id="reservation-name"
                        type="text"
                        placeholder={t.namePlaceholder}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.name)}
                        aria-errormessage={errors.name ? "reservation-name-error" : undefined}
                        className={`w-full rounded-xl border bg-[#1A1613] px-3 py-2 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold ${
                          errors.name ? "border-red-500" : "border-gold/30"
                        }`}
                        required
                      />
                      {errors.name ? (
                        <p
                          id="reservation-name-error"
                          role="alert"
                          className="mt-1 text-[11px] text-red-400"
                        >
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    {/* Phone Field */}
                    <div>
                      <label
                        htmlFor="reservation-phone"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90"
                      >
                        <Phone className="h-3.5 w-3.5 text-gold" />
                        <span>{t.phone} *</span>
                      </label>
                      <input
                        id="reservation-phone"
                        type="tel"
                        placeholder={t.phonePlaceholder}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.phone)}
                        aria-errormessage={errors.phone ? "reservation-phone-error" : undefined}
                        className={`w-full rounded-xl border bg-[#1A1613] px-3 py-2 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold ${
                          errors.phone ? "border-red-500" : "border-gold/30"
                        }`}
                        required
                      />
                      {errors.phone ? (
                        <p
                          id="reservation-phone-error"
                          role="alert"
                          className="mt-1 text-[11px] text-red-400"
                        >
                          {errors.phone}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Row 3: Email (Optional) */}
                  <div>
                    <label
                      htmlFor="reservation-email"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90"
                    >
                      <Mail className="h-3.5 w-3.5 text-gold" />
                      <span>{t.email}</span>
                    </label>
                    <input
                      id="reservation-email"
                      type="email"
                      placeholder={t.emailPlaceholder}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-errormessage={errors.email ? "reservation-email-error" : undefined}
                      className={`w-full rounded-xl border bg-[#1A1613] px-3 py-2 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold ${
                        errors.email ? "border-red-500" : "border-gold/30"
                      }`}
                    />
                    {errors.email ? (
                      <p
                        id="reservation-email-error"
                        role="alert"
                        className="mt-1 text-[11px] text-red-400"
                      >
                        {errors.email}
                      </p>
                    ) : null}
                  </div>

                  {/* Notes / Special Requests */}
                  <div>
                    <label
                      htmlFor="reservation-notes"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90"
                    >
                      <Utensils className="h-3.5 w-3.5 text-gold" />
                      <span>{t.notes}</span>
                    </label>
                    <textarea
                      id="reservation-notes"
                      rows={2}
                      maxLength={RESERVATION_RULES.MAX_NOTES_LENGTH}
                      placeholder={t.notesPlaceholder}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>

                  {/* Submit Button & Reassurance */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold via-amber-500 to-gold py-3.5 text-center text-sm font-bold uppercase tracking-wider text-ink shadow-lg transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-[#120F0D]"
                    >
                      <PartyPopper className="h-4 w-4 text-ink transition-transform group-hover:rotate-12" />
                      <span>{t.confirmBtn}</span>
                    </button>

                    <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-sand/80">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{t.guarantee}</span>
                    </p>
                  </div>
                </form>
              </div>
            ) : (
              /* Success Confirmation Screen */
              <div className="py-6 text-center space-y-5" aria-live="polite">
                {/* Tunnel Stepper Navigation */}
                <TunnelStepper
                  currentStep={3}
                  locale={locale}
                  preselectedDish={preselectedDish}
                  stepperAriaLabel={t.stepperAriaLabel}
                  stepCompletedSr={t.stepCompletedSr}
                  stepCurrentSr={t.stepCurrentSr}
                  stepUpcomingSr={t.stepUpcomingSr}
                  step1MenuExplored={t.step1MenuExplored}
                  step3Celebration={t.step3Celebration}
                />

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  <CheckCircle2 className="h-9 w-9" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-heading text-2xl font-bold text-white md:text-3xl">
                    {t.successTitle}
                  </h3>
                  <p className="mx-auto max-w-md text-sm leading-relaxed text-sand/85">
                    {t.successText}
                  </p>
                </div>

                {/* Booking Summary Card */}
                <div className="mx-auto max-w-sm rounded-2xl border border-gold/30 bg-black/40 p-4 text-left font-mono text-xs space-y-2 text-sand/90">
                  <div className="flex justify-between border-b border-gold/20 pb-1.5">
                    <span className="text-sand/80">{t.detailName}</span>
                    <span className="font-bold text-white">{name}</span>
                  </div>
                  <div className="flex justify-between border-b border-gold/20 pb-1.5">
                    <span className="text-sand/80">{t.detailGuests}</span>
                    <span className="font-bold text-amber-300">
                      {guests} {guests === 1 ? t.personSingular : t.personPlural}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gold/20 pb-1.5">
                    <span className="text-sand/80">{t.detailDateTime}</span>
                    <span className="font-bold text-white">
                      {date} à {time}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gold/20 pb-1.5">
                    <span className="text-sand/60">{t.detailZone}</span>
                    <span className="text-sand/90">
                      {zone === "dining"
                        ? t.zoneDining
                        : zone === "terrace"
                        ? t.zoneTerrace
                        : t.zonePrivate}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gold/20 pb-1.5">
                    <span className="text-sand/60">{t.detailPhone}</span>
                    <span className="text-white">{phone}</span>
                  </div>
                  {email ? (
                    <div className="flex justify-between border-b border-gold/20 pb-1.5">
                      <span className="text-sand/60">{t.detailEmail}</span>
                      <span className="text-white">{email}</span>
                    </div>
                  ) : null}
                  {preselectedDish ? (
                    <div className="flex justify-between">
                      <span className="text-sand/60">{t.detailDish}</span>
                      <span className="text-gold font-semibold">{preselectedDish}</span>
                    </div>
                  ) : null}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAddToCalendar}
                    className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/15 px-5 py-2.5 text-xs font-bold text-gold hover:bg-gold/25 transition-colors focus:outline-none focus:ring-2 focus:ring-gold"
                  >
                    <CalendarPlus className="h-4 w-4" />
                    <span>{t.addToCal}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto rounded-xl bg-gold px-6 py-2.5 text-xs font-bold text-ink hover:bg-amber-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gold"
                  >
                    {t.close}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
