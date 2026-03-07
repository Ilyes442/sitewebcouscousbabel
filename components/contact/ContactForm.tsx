"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { trackConversion } from "@/lib/analytics";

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
  fr: "Demande envoyee (mode demo). Nous vous rappelons rapidement.",
  en: "Request sent (demo mode). We will contact you shortly.",
  ar: "تم ارسال الطلب (وضع تجريبي). سنتواصل معك قريبا."
};

export function ContactForm({ locale, labels, placeholders }: ContactFormProps) {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="mt-6 grid gap-4 md:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
        trackConversion({
          event: "form_submit",
          label: "contact_form",
          page: "contact",
          locale
        });
      }}
    >
      <label className="space-y-2">
        <span className="text-sm uppercase tracking-[0.14em] text-clay">{labels.name}</span>
        <input
          type="text"
          name="name"
          className="w-full rounded-xl border border-gold/30 bg-white/90 px-4 py-3 text-lg text-ink outline-none transition-shadow focus:ring-gold"
          placeholder={labels.name}
          required
        />
      </label>
      <label className="space-y-2">
        <span className="text-sm uppercase tracking-[0.14em] text-clay">{labels.phone}</span>
        <input
          type="tel"
          name="phone"
          className="w-full rounded-xl border border-gold/30 bg-white/90 px-4 py-3 text-lg text-ink outline-none transition-shadow focus:ring-gold"
          placeholder={placeholders.phone}
          required
        />
      </label>
      <label className="space-y-2 md:col-span-2">
        <span className="text-sm uppercase tracking-[0.14em] text-clay">{labels.email}</span>
        <input
          type="email"
          name="email"
          className="w-full rounded-xl border border-gold/30 bg-white/90 px-4 py-3 text-lg text-ink outline-none transition-shadow focus:ring-gold"
          placeholder={placeholders.email}
          required
        />
      </label>
      <label className="space-y-2 md:col-span-2">
        <span className="text-sm uppercase tracking-[0.14em] text-clay">{labels.message}</span>
        <textarea
          name="message"
          rows={5}
          className="w-full rounded-xl border border-gold/30 bg-white/90 px-4 py-3 text-lg text-ink outline-none transition-shadow focus:ring-gold"
          placeholder={labels.message}
          required
        />
      </label>
      <div className="md:col-span-2">
        <button
          type="submit"
          className="rounded-full bg-ink px-7 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-sand transition-colors hover:bg-abyss"
        >
          {labels.submit}
        </button>
      </div>
      {sent ? (
        <p className="md:col-span-2 rounded-xl border border-gold/25 bg-gold/10 px-4 py-3 text-base text-ink/80">
          {successMessageByLocale[locale]}
        </p>
      ) : null}
    </form>
  );
}

