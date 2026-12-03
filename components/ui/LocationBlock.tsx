"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Copy, Check, Car, Clock, ExternalLink } from "lucide-react";
import { businessInfo } from "@/data/business";
import { CTAButton } from "@/components/ui/CTAButton";
import {
  COUSCOUS_BABEL_LOCATION,
  getLocationMapLabels,
  type LocationBlockProps
} from "@/lib/contracts/location-map";

export function LocationBlock({
  title,
  buttonLabel,
  locale = "fr"
}: LocationBlockProps) {
  const labels = getLocationMapLabels(locale);
  const [copied, setCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scheduleCopiedReset = () => {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setCopied(true);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2500);
  };

  const handleCopyAddress = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(businessInfo.address);
        scheduleCopiedReset();
        return;
      }
      if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = businessInfo.address;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) {
          scheduleCopiedReset();
        }
      }
    } catch {
      // Clipboard access denied or unavailable; do not throw
    }
  };

  return (
    <div className="dark-shell relative overflow-hidden p-6 md:p-8">
      <div className="ornamental-layer" />
      <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_1.25fr] lg:items-center">
        {/* Colonne Informations & Accès */}
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            {labels.kicker}
          </p>
          <h3 className="text-2xl font-semibold text-sand md:text-3xl">{title}</h3>
          <p className="text-base leading-relaxed text-sand/85">
            {labels.descriptionPrefix}{" "}
            <strong>
              <bdi dir="ltr">{businessInfo.address}</bdi>
            </strong>
            {labels.descriptionSuffix}
          </p>

          {/* Badges pratiques : Parking & Retrait */}
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-medium text-amber-200">
              <Car className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {labels.parkingBadge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-medium text-amber-200">
              <Clock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {labels.pickupBadge}
            </span>
          </div>

          {/* Barre d'adresse copiable en 1 clic */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/25 bg-black/35 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-sm text-sand/90">
              <MapPin className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span dir="ltr" className="font-medium">
                {businessInfo.address}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/15 px-2.5 py-1 text-xs font-semibold text-amber-300 transition hover:bg-gold/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label={labels.copyAddress}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className={copied ? "text-emerald-300" : undefined} aria-live="polite">
                {copied ? labels.addressCopied : labels.copyAddress}
              </span>
            </button>
          </div>

          {/* Boutons d'action principaux */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <CTAButton
              href={businessInfo.mapUrl}
              label={buttonLabel}
              external
              locale={locale}
            />
            <CTAButton
              href={businessInfo.callHref}
              label={businessInfo.phone}
              variant="secondary"
              locale={locale}
            />
          </div>
        </div>

        {/* Colonne Carte OpenStreetMap conforme CSP */}
        <div
          role="region"
          aria-label={labels.mapRegionLabel}
          className="relative flex min-h-[380px] sm:h-[400px] w-full flex-col overflow-hidden rounded-2xl border border-gold/35 bg-[#120E0A] shadow-inner"
        >
          {/* Barre supérieure d'adresse & source OpenStreetMap */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-gold/25 bg-black/75 px-3 py-2 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <span dir="ltr" className="text-xs font-semibold tracking-wide text-sand/90">
                {COUSCOUS_BABEL_LOCATION.street} • {COUSCOUS_BABEL_LOCATION.postalCode}{" "}
                {COUSCOUS_BABEL_LOCATION.city}
              </span>
            </div>
            <span className="rounded-md border border-gold/30 bg-gold/10 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
              OpenStreetMap
            </span>
          </div>

          {/* Carte OpenStreetMap embarquée */}
          <div className="relative min-h-[260px] flex-1 overflow-hidden">
            <iframe
              title={labels.mapIframeTitle}
              src={COUSCOUS_BABEL_LOCATION.osmEmbedUrl}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            />
          </div>

          {/* Barre de pied de carte : Coordonnées GPS & Lien direct OpenStreetMap */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-t border-gold/25 bg-black/80 px-3 py-1.5 text-[11px] text-sand/80">
            <span dir="ltr">
              GPS : {COUSCOUS_BABEL_LOCATION.latitude.toFixed(4)}° N,{" "}
              {COUSCOUS_BABEL_LOCATION.longitude.toFixed(4)}° E
            </span>
            <a
              href={COUSCOUS_BABEL_LOCATION.osmExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded font-medium text-amber-300 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span>{labels.openExternalOsm}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
