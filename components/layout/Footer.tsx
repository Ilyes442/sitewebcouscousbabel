import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";
import { businessInfo } from "@/data/business";
import { CTAButton } from "@/components/ui/CTAButton";

interface FooterProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function Footer({ locale, dictionary }: FooterProps) {
  const year = new Date().getFullYear();

  const links = [
    { path: "", label: dictionary.nav.home },
    { path: "/menu", label: dictionary.nav.menu },
    { path: "/gallery", label: dictionary.nav.gallery },
    { path: "/reviews", label: dictionary.nav.reviews },
    { path: "/about", label: dictionary.nav.about },
    { path: "/contact", label: dictionary.nav.contact }
  ];

  return (
    <footer className="relative mt-24 border-t border-gold/25 bg-ink text-sand">
      <div className="ornamental-layer opacity-10" />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 md:grid-cols-3 md:px-6">
        <div className="space-y-4">
          <p className="text-2xl font-bold uppercase tracking-[0.16em] text-amber-300">
            Couscous Babel
          </p>
          <p className="max-w-sm text-lg text-sand/80">{dictionary.footer.tagline}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <CTAButton
              href={`/${locale}/contact`}
              label={dictionary.buttons.order}
              className="px-5 py-2.5 text-xs"
            />
            <CTAButton
              href={businessInfo.callHref}
              label={dictionary.buttons.call}
              variant="secondary"
              className="px-5 py-2.5 text-xs"
            />
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
            {dictionary.nav.menu}
          </p>
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.path}>
                <Link
                  href={`/${locale}${link.path}`}
                  className="text-lg text-sand/85 transition-colors hover:text-amber-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
            {dictionary.labels.address}
          </p>
          <p className="text-lg text-sand/90">{businessInfo.address}</p>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
            {dictionary.labels.phone}
          </p>
          <Link
            href={businessInfo.callHref}
            className="block text-lg text-sand/90 transition-colors hover:text-amber-300"
          >
            {businessInfo.phone}
          </Link>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
            {dictionary.labels.email}
          </p>
          <Link
            href={businessInfo.emailHref}
            className="block text-lg text-sand/90 transition-colors hover:text-amber-300"
          >
            {businessInfo.email}
          </Link>
        </div>
      </div>
      <div className="relative z-10 border-t border-gold/20">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-sand/70 md:flex-row md:items-center md:justify-between md:px-6">
          <p>
            © {year} Couscous Babel. {dictionary.footer.rights}
          </p>
          <p>{businessInfo.address}</p>
        </div>
      </div>
    </footer>
  );
}

