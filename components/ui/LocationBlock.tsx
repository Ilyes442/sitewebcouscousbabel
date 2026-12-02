"use client";

import { useState } from "react";
import {
  MapPin,
  Navigation,
  Plus,
  Minus,
  RotateCcw,
  Copy,
  Check,
  Car,
  Clock,
  ExternalLink,
  Layers
} from "lucide-react";
import { businessInfo } from "@/data/business";
import { CTAButton } from "@/components/ui/CTAButton";
import {
  COUSCOUS_BABEL_LOCATION,
  MONTAUBAN_MAP_LANDMARKS,
  computeMapZoomScale,
  getLocationMapLabels,
  type LocationBlockProps,
  type MapRenderMode
} from "@/lib/contracts/location-map";

export function LocationBlock({
  title,
  buttonLabel,
  locale = "fr"
}: LocationBlockProps) {
  const labels = getLocationMapLabels(locale);
  const [zoom, setZoom] = useState<number>(COUSCOUS_BABEL_LOCATION.defaultZoom);
  const [renderMode, setRenderMode] = useState<MapRenderMode>("interactive-plan");
  const [isPinOpen, setIsPinOpen] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [embedError, setEmbedError] = useState<boolean>(false);

  const scale = computeMapZoomScale(zoom);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(COUSCOUS_BABEL_LOCATION.maxZoom, prev + 1));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(COUSCOUS_BABEL_LOCATION.minZoom, prev - 1));
  };

  const handleResetView = () => {
    setZoom(COUSCOUS_BABEL_LOCATION.defaultZoom);
    setIsPinOpen(true);
  };

  const handleCopyAddress = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(businessInfo.address);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const toggleMapMode = () => {
    setEmbedError(false);
    setRenderMode((prev) =>
      prev === "interactive-plan" ? "osm-embed" : "interactive-plan"
    );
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
            {labels.descriptionPrefix} <strong>{businessInfo.address}</strong>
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
              <span className="font-medium">{businessInfo.address}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/15 px-2.5 py-1 text-xs font-semibold text-amber-300 transition hover:bg-gold/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label={labels.copyAddress}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300" aria-live="polite">
                    {labels.addressCopied}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{labels.copyAddress}</span>
                </>
              )}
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

        {/* Colonne Système de Plan Interactif sans sub-frame-error */}
        <div
          role="region"
          aria-label={labels.mapRegionLabel}
          className="relative flex h-72 sm:h-80 w-full flex-col overflow-hidden rounded-2xl border border-gold/35 bg-[#120E0A] shadow-inner"
        >
          {/* Barre supérieure d'outils de la carte */}
          <div className="relative z-20 flex items-center justify-between border-b border-gold/25 bg-black/75 px-3 py-2 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold tracking-wide text-sand/90">
                {COUSCOUS_BABEL_LOCATION.street} • {COUSCOUS_BABEL_LOCATION.postalCode}{" "}
                {COUSCOUS_BABEL_LOCATION.city}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMapMode}
                className="inline-flex items-center gap-1 rounded-lg border border-gold/35 bg-gold/15 px-2.5 py-1 text-xs font-semibold text-amber-300 transition hover:bg-gold/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {renderMode === "interactive-plan"
                    ? labels.switchToOsm
                    : labels.switchToPlan}
                </span>
              </button>
            </div>
          </div>

            {/* Zone principale du plan */}
            <div className="relative flex-1 overflow-hidden">
              {renderMode === "interactive-plan" || embedError ? (
                <div className="relative h-full w-full overflow-hidden bg-[#16110C]">
                  {/* Calque Vectoriel Topographique Interactif */}
                  <div
                    className="h-full w-full transition-transform duration-300 ease-out motion-reduce:transition-none"
                    style={{ transform: `scale(${scale})` }}
                  >
                  <svg
                    viewBox="0 0 600 320"
                    className="h-full w-full select-none object-cover"
                    aria-hidden="true"
                  >
                    <defs>
                      <pattern
                        id="babel-map-grid"
                        width="40"
                        height="40"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 40 0 L 0 0 0 40"
                          fill="none"
                          stroke="rgba(214, 165, 84, 0.08)"
                          strokeWidth="1"
                        />
                      </pattern>
                      <radialGradient id="babel-glow" cx="50%" cy="48%" r="45%">
                        <stop offset="0%" stopColor="rgba(252, 211, 77, 0.22)" />
                        <stop offset="60%" stopColor="rgba(214, 165, 84, 0.06)" />
                        <stop offset="100%" stopColor="rgba(20, 16, 13, 0)" />
                      </radialGradient>
                    </defs>

                    {/* Fond et grille topographique */}
                    <rect width="600" height="320" fill="#16110C" />
                    <rect width="600" height="320" fill="url(#babel-map-grid)" />
                    <rect width="600" height="320" fill="url(#babel-glow)" />

                    {/* Zones urbaines / Îlots de Montauban Nord */}
                    <rect
                      x="45"
                      y="35"
                      width="130"
                      height="75"
                      rx="10"
                      fill="rgba(255, 248, 231, 0.03)"
                      stroke="rgba(214, 165, 84, 0.12)"
                    />
                    <rect
                      x="380"
                      y="45"
                      width="155"
                      height="90"
                      rx="12"
                      fill="rgba(255, 248, 231, 0.03)"
                      stroke="rgba(214, 165, 84, 0.12)"
                    />
                    <rect
                      x="80"
                      y="185"
                      width="160"
                      height="95"
                      rx="12"
                      fill="rgba(255, 248, 231, 0.03)"
                      stroke="rgba(214, 165, 84, 0.12)"
                    />
                    <rect
                      x="345"
                      y="175"
                      width="180"
                      height="100"
                      rx="12"
                      fill="rgba(255, 248, 231, 0.03)"
                      stroke="rgba(214, 165, 84, 0.12)"
                    />

                    {/* Rivière Tarn stylisée au sud-ouest */}
                    <path
                      d="M 0 265 Q 140 245, 260 285 T 520 310"
                      fill="none"
                      stroke="rgba(56, 189, 248, 0.18)"
                      strokeWidth="18"
                      strokeLinecap="round"
                    />

                    {/* Réseau routier secondaire */}
                    <path
                      d="M 110 0 L 210 320 M 420 0 L 310 320 M 0 130 L 600 190"
                      fill="none"
                      stroke="rgba(232, 216, 200, 0.14)"
                      strokeWidth="4"
                    />

                    {/* Rocade A20 / N20 Est */}
                    <path
                      d="M 485 0 Q 455 150, 495 320"
                      fill="none"
                      stroke="rgba(245, 158, 11, 0.28)"
                      strokeWidth="9"
                    />

                    {/* Axe Majeur : Avenue Jean Moulin (D820) passant par Couscous Babel */}
                    <path
                      d="M 60 295 Q 250 180, 300 154 T 555 25"
                      fill="none"
                      stroke="rgba(252, 211, 77, 0.45)"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 60 295 Q 250 180, 300 154 T 555 25"
                      fill="none"
                      stroke="#16110C"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                    />

                    {/* Repères textuels des grands axes */}
                    <g transform="translate(135, 115)">
                      <rect
                        x="0"
                        y="0"
                        width="152"
                        height="22"
                        rx="6"
                        fill="rgba(18, 14, 10, 0.85)"
                        stroke="rgba(214, 165, 84, 0.35)"
                      />
                      <text
                        x="76"
                        y="14"
                        textAnchor="middle"
                        fill="#FDE68A"
                        fontSize="9.5"
                        fontWeight="bold"
                      >
                        {MONTAUBAN_MAP_LANDMARKS[2].label[locale] ??
                          MONTAUBAN_MAP_LANDMARKS[2].label.fr}
                      </text>
                    </g>

                    <g transform="translate(385, 58)">
                      <rect
                        x="0"
                        y="0"
                        width="148"
                        height="22"
                        rx="6"
                        fill="rgba(18, 14, 10, 0.85)"
                        stroke="rgba(214, 165, 84, 0.3)"
                      />
                      <text
                        x="74"
                        y="14"
                        textAnchor="middle"
                        fill="#E8D8C8"
                        fontSize="9"
                        fontWeight="600"
                      >
                        {MONTAUBAN_MAP_LANDMARKS[3].label[locale] ??
                          MONTAUBAN_MAP_LANDMARKS[3].label.fr}
                      </text>
                    </g>

                    <g transform="translate(318, 182)">
                      <rect
                        x="0"
                        y="0"
                        width="138"
                        height="22"
                        rx="6"
                        fill="rgba(16, 185, 129, 0.16)"
                        stroke="rgba(52, 211, 153, 0.45)"
                      />
                      <text
                        x="69"
                        y="14"
                        textAnchor="middle"
                        fill="#A7F3D0"
                        fontSize="9"
                        fontWeight="600"
                      >
                        P •{" "}
                        {MONTAUBAN_MAP_LANDMARKS[1].label[locale] ??
                          MONTAUBAN_MAP_LANDMARKS[1].label.fr}
                      </text>
                    </g>
                  </svg>

                  {/* Pin Interactif Central Couscous Babel */}
                  <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2">
                    <button
                      type="button"
                      onClick={() => setIsPinOpen((prev) => !prev)}
                      aria-expanded={isPinOpen}
                      aria-label={labels.pinTitle}
                      className="group relative flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
                    >
                      <span className="absolute h-12 w-12 animate-ping motion-reduce:animate-none rounded-full bg-amber-400/25" />
                      <span className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-200 bg-gold text-ink shadow-lg transition-transform motion-reduce:transition-none group-hover:scale-110">
                        <MapPin className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Carte Popover d'information du Pin */}
                {isPinOpen && (
                  <div className="absolute start-3 end-14 top-3 z-10 max-w-xs rounded-xl border border-gold/45 bg-black/85 p-3 shadow-xl backdrop-blur-md">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                          {labels.pinTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-sand/85">
                          {labels.pinSubtitle}
                        </p>
                      </div>
                      <a
                        href={businessInfo.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gold px-2.5 py-1 text-xs font-bold text-ink transition hover:bg-saffron focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <Navigation className="h-3 w-3" aria-hidden="true" />
                        <span>GPS</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Contrôles de Zoom (+ / - / Reset) */}
                <div className="absolute bottom-3 end-3 z-20 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    disabled={zoom >= COUSCOUS_BABEL_LOCATION.maxZoom}
                    aria-label={labels.zoomIn}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold/40 bg-black/80 text-amber-300 transition hover:bg-gold/20 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    disabled={zoom <= COUSCOUS_BABEL_LOCATION.minZoom}
                    aria-label={labels.zoomOut}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold/40 bg-black/80 text-amber-300 transition hover:bg-gold/20 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label={labels.resetView}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold/40 bg-black/80 text-sand/90 transition hover:bg-gold/20 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              /* Mode OpenStreetMap Embed Conforme CSP frame-src avec Fallback */
              <iframe
                title={labels.pinTitle}
                src={COUSCOUS_BABEL_LOCATION.osmEmbedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                sandbox="allow-scripts allow-same-origin allow-popups"
                onError={() => setEmbedError(true)}
              />
            )}
          </div>

          {/* Barre de pied de carte : Coordonnées GPS & Lien direct OpenStreetMap */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-t border-gold/25 bg-black/80 px-3 py-1.5 text-[11px] text-sand/80">
            <span>
              GPS : {COUSCOUS_BABEL_LOCATION.latitude.toFixed(4)}° N,{" "}
              {COUSCOUS_BABEL_LOCATION.longitude.toFixed(4)}° E • Zoom {zoom}x
            </span>
            <a
              href={COUSCOUS_BABEL_LOCATION.osmExternalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-amber-300 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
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
