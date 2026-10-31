"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { trackConversion } from "@/lib/analytics";
import { CheckCircle2, Send } from "lucide-react";

interface ContactFormProps {
  locale: Locale;
  labels: {
    name: string;
    phone: string;
    email: string;
    message: string;
    submit: string;
  };
  placeholders: {
    phone: string;
    email: string;
  };
}

const successMessageByLocale: Record<Locale, string> = {
  fr: "✓ Votre demande a bien été reçue par l'équipe Couscous Babel. Nous vous recontactons au plus vite pour confirmer votre commande !",
  en: "✓ Your request has been successfully received by Couscous Babel. We will contact you shortly to confirm your order!",
  ar: "✓ تم استلام طلبكم بنجاح لدى كسكس بابل. سنتواصل معكم هاتفياً في أقرب وقت لتأكيد الطلب !"
};

const dishFieldLabel: Record<Locale, string> = {
  fr: "Spécialité souhaitée",
  en: "Preferred specialty",
  ar: "الطبق المطلوب"
};

const guestsFieldLabel: Record<Locale, string> = {
  fr: "Nombre de parts / personnes",
  en: "Number of servings / guests",
  ar: "عدد الأشخاص / الحصص"
};

export function ContactForm({ locale, labels, placeholders }: ContactFormProps) {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [specialty, setSpecialty] = useState("couscous-royal");
  const [guests, setGuests] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSent(true);

    try {
      const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!isReducedMotion) {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#D4AF37", "#10B981", "#F59E0B"]
        });
      }
    } catch {
      // Graceful fallback
    }

    trackConversion({
      event: "form_submit",
      label: "contact_form",
      page: "contact",
      locale
    });
  };

  return (
    <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
      <label className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{labels.name} *</span>
        <input
          type="text"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-gold/35 bg-white px-4 py-3 text-base text-ink outline-none transition-shadow focus:ring-2 focus:ring-gold"
          placeholder={labels.name}
          required
        />
      </label>

      <label className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{labels.phone} *</span>
        <input
          type="tel"
          name="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-xl border border-gold/35 bg-white px-4 py-3 text-base text-ink outline-none transition-shadow focus:ring-2 focus:ring-gold"
          placeholder={placeholders.phone}
          required
        />
      </label>

      <label className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{dishFieldLabel[locale]}</span>
        <select
          name="specialty"
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="w-full rounded-xl border border-gold/35 bg-white px-4 py-3 text-base text-ink outline-none transition-shadow focus:ring-2 focus:ring-gold"
        >
          <option value="couscous-royal">Couscous Royal / Merguez</option>
          <option value="couscous-poulet">Couscous Poulet / Légumes</option>
          <option value="tajine">Tajine sur commande (4 pers.)</option>
          <option value="pastilla">Pastilla sur commande (4 pers.)</option>
          <option value="patisseries">Pâtisseries & Briques</option>
          <option value="evenement">Commande groupe / Événement familial</option>
        </select>
      </label>

      <label className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{guestsFieldLabel[locale]}</span>
        <input
          type="text"
          name="guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="w-full rounded-xl border border-gold/35 bg-white px-4 py-3 text-base text-ink outline-none transition-shadow focus:ring-2 focus:ring-gold"
          placeholder="Ex: 4 personnes — Samedi 19h30"
        />
      </label>

      <label className="space-y-2 md:col-span-2">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{labels.email}</span>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-gold/35 bg-white px-4 py-3 text-base text-ink outline-none transition-shadow focus:ring-2 focus:ring-gold"
          placeholder={placeholders.email}
        />
      </label>

      <label className="space-y-2 md:col-span-2">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-clay">{labels.message} *</span>
        <textarea
          name="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-gold/35 bg-white px-4 py-3 text-base text-ink outline-none transition-shadow focus:ring-2 focus:ring-gold"
          placeholder="Précisez vos plats, le jour et l'heure souhaités pour le retrait..."
          required
        />
      </label>

      <div className="md:col-span-2 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-ink shadow transition-all hover:bg-saffron active:scale-95"
        >
          <Send className="h-4 w-4" />
          <span>{labels.submit}</span>
        </button>
      </div>

      {sent ? (
        <div className="md:col-span-2 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-50 p-4 text-emerald-900 shadow-sm" aria-live="polite">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
          <p className="text-sm font-semibold">{successMessageByLocale[locale]}</p>
        </div>
      ) : null}
    </form>
  );
}
