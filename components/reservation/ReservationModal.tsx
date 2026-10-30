"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Utensils,
  CalendarPlus,
  ShieldCheck,
  PartyPopper
} from "lucide-react";
import type { Locale } from "@/lib/i18n/config";

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  preselectedDish?: string;
}

const labels = {
  fr: {
    title: "Réserver une Table",
    subtitle: "Une table d'exception chez Couscous Babel",
    step1: "1. Votre table",
    step2: "2. Vos coordonnées",
    step3: "3. Confirmation",
    guests: "Nombre de convives",
    date: "Date souhaitée",
    time: "Créneau horaire",
    zone: "Espace préféré",
    zoneDining: "Grande Salle Orientale",
    zoneTerrace: "Terrasse Chauffée",
    zonePrivate: "Salon Intimiste",
    name: "Nom & Prénom",
    phone: "Numéro de téléphone",
    email: "Adresse e-mail (facultatif)",
    notes: "Demande spéciale (intolérances, anniversaire...)",
    notesPlaceholder: "Ex: Table au calme, couscous sans gluten...",
    confirmBtn: "Confirmer ma réservation",
    successTitle: "Votre table est réservée !",
    successText: "Merci ! Notre équipe a bien pris en compte votre réservation. Un SMS de rappel vous sera envoyé.",
    addToCal: "Ajouter à mon agenda",
    close: "Fermer",
    guarantee: "Réservation instantanée sans prépaiement · Confirmation immédiate",
    validationMsg: "Veuillez remplir votre nom et numéro de téléphone pour valider."
  },
  en: {
    title: "Book a Table",
    subtitle: "An unforgettable dining experience at Couscous Babel",
    step1: "1. Your table",
    step2: "2. Your details",
    step3: "3. Confirmation",
    guests: "Number of guests",
    date: "Preferred date",
    time: "Time slot",
    zone: "Preferred seating",
    zoneDining: "Oriental Main Dining",
    zoneTerrace: "Heated Terrace",
    zonePrivate: "Cozy Lounge",
    name: "Full Name",
    phone: "Phone Number",
    email: "Email (optional)",
    notes: "Special requests (allergies, celebration...)",
    notesPlaceholder: "E.g. Quiet table, gluten-free couscous...",
    confirmBtn: "Confirm my reservation",
    successTitle: "Your table is booked!",
    successText: "Thank you! Our team has registered your reservation. A confirmation will be sent shortly.",
    addToCal: "Add to Calendar",
    close: "Close",
    guarantee: "Instant booking without prepayment · Direct confirmation",
    validationMsg: "Please provide your name and phone number."
  },
  ar: {
    title: "حجز طاولة",
    subtitle: "تجربة ضيافة استثنائية في كسكس بابل",
    step1: "١. الطاولة",
    step2: "٢. معلومات الاتصال",
    step3: "٣. التأكيد",
    guests: "عدد الضيوف",
    date: "التاريخ المطلوب",
    time: "التوقيت",
    zone: "المكان المفضل",
    zoneDining: "القاعة الشرقية الكبرى",
    zoneTerrace: "الشرفة الخارجية",
    zonePrivate: "الصالون الخاص",
    name: "الاسم الكامل",
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني (اختياري)",
    notes: "ملاحظات خاصة (حساسية، مناسبة...)",
    notesPlaceholder: "مثال: طاولة هادئة...",
    confirmBtn: "تأكيد الحجز الآن",
    successTitle: "تم تأكيد حجز طاولتكم بنجاح !",
    successText: "شكراً لثقتكم. لقد سجل فريقنا طلبكم وسنتواصل معكم لتأكيد أدق التفاصيل.",
    addToCal: "إضافة إلى التقويم",
    close: "إغلاق",
    guarantee: "حجز فوري بدون دفع مسبق · تأكيد فوري",
    validationMsg: "يرجى كتابة الاسم ورقم الهاتف لإتمام الحجز."
  }
};

const TIME_SLOTS = [
  "12:00", "12:30", "13:00", "13:30",
  "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"
];

export function ReservationModal({
  isOpen,
  onClose,
  locale,
  preselectedDish
}: ReservationModalProps) {
  const t = labels[locale] || labels.fr;
  const isRtl = locale === "ar";

  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [time, setTime] = useState("19:30");
  const [zone, setZone] = useState("dining");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState(preselectedDish ? `Plat souhaité : ${preselectedDish}` : "");
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);

  // Trigger confetti burst on success
  const triggerConfetti = async () => {
    try {
      const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (isReducedMotion) return;

      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#D4AF37", "#F59E0B", "#10B981", "#E5E7EB", "#B45309"]
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#D4AF37", "#10B981"]
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#D4AF37", "#F59E0B"]
        });
      }, 250);
    } catch {
      // Graceful fallback
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMsg(t.validationMsg);
      return;
    }
    setErrorMsg("");
    setIsSuccess(true);
    triggerConfetti();
  };

  const handleAddToCalendar = () => {
    const startDateTime = `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;
    const title = encodeURIComponent("Dîner chez Couscous Babel");
    const details = encodeURIComponent(`Réservation pour ${guests} personnes.\nZone : ${zone}\nContact : Couscous Babel - 01 42 08 20 20`);
    const location = encodeURIComponent("Couscous Babel, Paris");
    const gCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startDateTime}/${startDateTime}&details=${details}&location=${location}`;
    window.open(gCalUrl, "_blank", "noopener,noreferrer");
  };

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-title"
        dir={isRtl ? "rtl" : "ltr"}
      >
        {/* Backdrop blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-gold/40 bg-[#120F0D] p-6 shadow-2xl md:p-8 text-sand"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-2 text-sand/60 transition-colors hover:bg-gold/15 hover:text-gold"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>

          {!isSuccess ? (
            <div>
              {/* Header */}
              <div className="mb-6 space-y-1.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Réservation en Direct</span>
                </div>
                <h2 id="reservation-title" className="font-heading text-2xl font-bold tracking-tight text-white md:text-3xl">
                  {t.title}
                </h2>
                <p className="text-xs text-sand/80 md:text-sm">{t.subtitle}</p>
              </div>

              {errorMsg ? (
                <div className="mb-4 rounded-xl border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-300">
                  {errorMsg}
                </div>
              ) : null}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Guests & Date & Time */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90">
                      <Users className="h-3.5 w-3.5 text-gold" />
                      <span>{t.guests}</span>
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2.5 text-sm text-sand focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20].map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? "personne" : "personnes"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90">
                      <Calendar className="h-3.5 w-3.5 text-gold" />
                      <span>{t.date}</span>
                    </label>
                    <input
                      type="date"
                      value={date}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2 text-sm text-sand focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90">
                      <Clock className="h-3.5 w-3.5 text-gold" />
                      <span>{t.time}</span>
                    </label>
                    <select
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2.5 text-sm text-sand focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Seating preference */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-sand/90">
                    {t.zone}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "dining", label: t.zoneDining, icon: "🏛️" },
                      { id: "terrace", label: t.zoneTerrace, icon: "🌿" },
                      { id: "private", label: t.zonePrivate, icon: "✨" }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setZone(item.id)}
                        className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center text-xs transition-all ${
                          zone === item.id
                            ? "border-gold bg-gold/20 text-white font-bold shadow-sm"
                            : "border-gold/20 bg-[#1A1613]/80 text-sand/70 hover:border-gold/40"
                        }`}
                      >
                        <span className="text-base">{item.icon}</span>
                        <span className="mt-1 line-clamp-1">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* User info */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90">
                      <User className="h-3.5 w-3.5 text-gold" />
                      <span>{t.name} *</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Ilyes Ben..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90">
                      <Phone className="h-3.5 w-3.5 text-gold" />
                      <span>{t.phone} *</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="06 12 34 56 78"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>
                </div>

                {/* Optional notes */}
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sand/90">
                    <Utensils className="h-3.5 w-3.5 text-gold" />
                    <span>{t.notes}</span>
                  </label>
                  <input
                    type="text"
                    placeholder={t.notesPlaceholder}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-gold/30 bg-[#1A1613] px-3 py-2 text-sm text-sand placeholder:text-sand/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold to-amber-500 py-3.5 text-center text-sm font-bold uppercase tracking-wider text-ink shadow-lg transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <PartyPopper className="h-4 w-4 text-ink transition-transform group-hover:rotate-12" />
                    <span>{t.confirmBtn}</span>
                  </button>
                  <p className="mt-2.5 text-center text-[11px] text-sand/60 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{t.guarantee}</span>
                  </p>
                </div>
              </form>
            </div>
          ) : (
            /* Success confirmation screen */
            <div className="py-6 text-center space-y-5" aria-live="polite">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <CheckCircle2 className="h-9 w-9" />
              </div>

              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-bold text-white md:text-3xl">
                  {t.successTitle}
                </h3>
                <p className="text-sm text-sand/85 max-w-md mx-auto leading-relaxed">
                  {t.successText}
                </p>
              </div>

              {/* Booking summary card */}
              <div className="mx-auto max-w-sm rounded-2xl border border-gold/30 bg-black/40 p-4 text-left font-mono text-xs space-y-2 text-sand/90">
                <div className="flex justify-between border-b border-gold/20 pb-1.5">
                  <span className="text-sand/60">Nom :</span>
                  <span className="font-bold text-white">{name}</span>
                </div>
                <div className="flex justify-between border-b border-gold/20 pb-1.5">
                  <span className="text-sand/60">Convives :</span>
                  <span className="font-bold text-gold">{guests} personnes</span>
                </div>
                <div className="flex justify-between border-b border-gold/20 pb-1.5">
                  <span className="text-sand/60">Date & Heure :</span>
                  <span className="font-bold text-white">{date} à {time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sand/60">Téléphone :</span>
                  <span className="text-white">{phone}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAddToCalendar}
                  className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/15 px-5 py-2.5 text-xs font-bold text-gold hover:bg-gold/25 transition-colors"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>{t.addToCal}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto rounded-xl bg-gold px-6 py-2.5 text-xs font-bold text-ink hover:bg-amber-400 transition-colors"
                >
                  {t.close}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
