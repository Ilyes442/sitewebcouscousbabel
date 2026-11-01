import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  Building,
  Server,
  Lock,
  Cookie,
  Scale,
  FileText,
  Mail,
  Phone,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { businessInfo } from "@/data/business";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale, rtlLocales } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";

interface LegalPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "legal");
}

const sectionIcons: Record<string, typeof ShieldCheck> = {
  editeur: Building,
  hebergeur: Server,
  "propriete-intellectuelle": FileText,
  "rgpd-donnees": ShieldCheck,
  "droits-utilisateurs": Scale,
  cookies: Cookie,
  "securite-serveur": Lock
};

export default async function LegalPage({ params }: LegalPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const legal = dictionary.legalPage;
  const isRtl = rtlLocales.includes(locale);

  return (
    <div className="space-y-12 pb-20 pt-32 sm:pt-36 md:space-y-16 md:pt-40">
      {/* Hero Section */}
      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 md:p-12">
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-6">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-sand/70">
                <Link
                  href={`/${locale}`}
                  className="transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink rounded"
                >
                  {dictionary.nav.home}
                </Link>
                <ChevronRight className={`h-4 w-4 ${isRtl ? "rotate-180" : ""}`} />
                <span className="font-semibold text-amber-300">
                  {dictionary.footer.legalNotice || dictionary.meta.pages.legal.title}
                </span>
              </nav>

              <SectionTitle
                kicker={dictionary.meta.siteName}
                title={legal.heroTitle}
                subtitle={legal.heroSubtitle}
                tone="light"
              />

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/10 px-4 py-1.5 text-xs font-medium text-amber-300 backdrop-blur-sm">
                  <ShieldCheck className="h-4 w-4" />
                  {legal.lastUpdated}
                </span>
                <CTAButton
                  href={`/${locale}`}
                  label={legal.backHome}
                  variant="secondary"
                  className="px-5 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* Main Content Area */}
      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[300px_1fr]">
          {/* Sticky Table of Contents (Desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4 rounded-2xl border border-gold/25 bg-white/90 p-6 shadow-sm backdrop-blur-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#7A4B1A]">
                {legal.tableOfContentsTitle}
              </h2>
              <ul className="space-y-2 text-sm">
                {legal.sections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="block rounded-lg px-3 py-2 text-ink/80 transition-all hover:bg-gold/10 hover:text-[#7A4B1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
                    >
                      {sec.title}
                    </a>
                  </li>
                ))}
              </ul>

              {/* Direct Help Card */}
              <div className="mt-6 border-t border-gold/20 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
                  {dictionary.nav.contact}
                </p>
                <div className="mt-3 space-y-2 text-xs text-ink/80">
                  <a
                    href={businessInfo.callHref}
                    className="flex items-center gap-2 transition-colors hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 rounded"
                  >
                    <Phone className="h-3.5 w-3.5 text-amber-600" />
                    <span>{businessInfo.phone}</span>
                  </a>
                  <a
                    href={businessInfo.emailHref}
                    className="flex items-center gap-2 transition-colors hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 rounded"
                  >
                    <Mail className="h-3.5 w-3.5 text-amber-600" />
                    <span className="truncate">{businessInfo.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>

          {/* Legal Sections */}
          <main className="space-y-8">
            {legal.sections.map((section, idx) => {
              const Icon = sectionIcons[section.id] || FileText;

              return (
                <FadeIn key={section.id} delay={idx * 0.04}>
                  <article
                    id={section.id}
                    className="section-shell scroll-mt-28 p-7 md:p-9 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-[#7A4B1A]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-xl font-bold text-[#120F0D] md:text-2xl">
                        {section.title}
                      </h2>
                    </div>

                    <div className="mt-6 space-y-4 text-base leading-relaxed text-ink/85 md:text-lg">
                      {section.content.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>

                    {/* Specific Action Callouts */}
                    {section.id === "editeur" && (
                      <div className="mt-6 grid gap-4 rounded-xl border border-gold/25 bg-amber-50/50 p-4 sm:grid-cols-2 text-sm">
                        <div className="space-y-1">
                          <p className="font-semibold text-[#7A4B1A]">{dictionary.labels.address}</p>
                          <p className="text-ink/80">{businessInfo.address}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-[#7A4B1A]">{dictionary.nav.contact}</p>
                          <p className="text-ink/80">
                            <a
                              href={businessInfo.callHref}
                              className="underline hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 rounded"
                            >
                              {businessInfo.phone}
                            </a>
                            {" • "}
                            <a
                              href={businessInfo.emailHref}
                              className="underline hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 rounded"
                            >
                              {businessInfo.email}
                            </a>
                          </p>
                        </div>
                      </div>
                    )}

                    {section.id === "droits-utilisateurs" && (
                      <div className="mt-6 rounded-xl border border-amber-300/40 bg-amber-50/70 p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="space-y-1">
                            <p className="font-bold text-[#120F0D] text-sm">
                              {legal.cnilNotice}
                            </p>
                            <p className="text-xs text-ink/75">
                              Commission Nationale de l&apos;Informatique et des Libertés — 3 Place de Fontenoy, Paris
                            </p>
                          </div>
                          <a
                            href="https://www.cnil.fr"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#7A4B1A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#623a13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
                          >
                            <span>Portail CNIL.fr</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    )}

                    {section.id === "securite-serveur" && (
                      <div className="mt-6 flex flex-wrap gap-2 pt-2">
                        <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800">
                          HTTPS / TLS 1.3
                        </span>
                        <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800">
                          Content-Security-Policy
                        </span>
                        <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800">
                          X-Frame-Options: DENY
                        </span>
                        <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800">
                          HSTS Active
                        </span>
                      </div>
                    )}
                  </article>
                </FadeIn>
              );
            })}
          </main>
        </div>
      </section>
    </div>
  );
}
