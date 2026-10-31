import { businessInfo } from "@/data/business";
import { CTAButton } from "@/components/ui/CTAButton";

interface LocationBlockProps {
  title: string;
  buttonLabel: string;
}

export function LocationBlock({ title, buttonLabel }: LocationBlockProps) {
  return (
    <div className="dark-shell relative overflow-hidden p-6 md:p-8">
      <div className="ornamental-layer" />
      <div className="relative z-10 grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Accès & Retrait des commandes
          </p>
          <h3 className="text-2xl font-semibold text-sand md:text-3xl">{title}</h3>
          <p className="text-base leading-relaxed text-sand/85">
            Situé au <strong>{businessInfo.address}</strong>, avec stationnement facile à proximité immédiate pour récupérer vos commandes chaudes en toute simplicité.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <CTAButton href={businessInfo.mapUrl} label={buttonLabel} external />
            <CTAButton
              href={businessInfo.callHref}
              label={businessInfo.phone}
              variant="secondary"
            />
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-gold/35 bg-black/40 h-64 w-full">
          <iframe
            title="Carte Couscous Babel Montauban"
            src="https://maps.google.com/maps?q=671%20Avenue%20Jean%20Moulin,%2082000%20Montauban&t=&z=15&ie=UTF8&iwloc=&output=embed"
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
