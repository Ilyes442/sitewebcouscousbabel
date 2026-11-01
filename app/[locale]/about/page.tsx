import Image from "next/image";
import { notFound } from "next/navigation";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { businessInfo } from "@/data/business";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";

interface AboutPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: AboutPageProps) {
  const { locale } = await params;
  return buildPageMetadata(locale, "about");
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);

  return (
    <div className="space-y-16 pb-16 pt-32 sm:pt-36 md:pt-40 md:space-y-20">
      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 md:p-12">
            <div className="ornamental-layer" />
            <div className="relative z-10 grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
              <div className="space-y-6">
                <SectionTitle
                  kicker={dictionary.nav.about}
                  title={dictionary.aboutPage.heroTitle}
                  subtitle={dictionary.aboutPage.heroSubtitle}
                  tone="light"
                />
                <div className="flex flex-wrap gap-3">
                  <CTAButton href={`/${locale}/menu`} label={dictionary.buttons.viewMenu} />
                  <CTAButton
                    href={`/${locale}/contact`}
                    label={dictionary.buttons.order}
                    variant="secondary"
                  />
                </div>
              </div>
              <div className="section-shell overflow-hidden border-gold/40 bg-white/95 p-4">
                <div className="relative h-64 overflow-hidden rounded-2xl">
                  <Image
                    src="/sitewebcouscousbabel/images/gallery/ambiance-service.jpg"
                    alt="Hospitalité & Tradition du Thé - Restaurant Couscous Babel Montauban"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-2">
          <FadeIn className="section-shell p-7 md:p-9">
            <SectionTitle title={dictionary.aboutPage.storyTitle} />
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink/80">
              {dictionary.aboutPage.storyParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </FadeIn>

          <FadeIn className="section-shell p-7 md:p-9" delay={0.08}>
            <SectionTitle title={dictionary.aboutPage.valuesTitle} />
            <div className="mt-6 space-y-4">
              {dictionary.aboutPage.values.map((value) => (
                <article
                  key={value.title}
                  className="rounded-2xl border border-gold/20 bg-white/75 p-4"
                >
                  <h3 className="text-2xl font-semibold text-ink">{value.title}</h3>
                  <p className="mt-1 text-lg text-ink/75">{value.description}</p>
                </article>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 text-center md:p-10">
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                Couscous Babel
              </p>
              <h3 className="text-3xl font-semibold text-sand md:text-4xl">
                {dictionary.home.orderModesTitle}
              </h3>
              <p className="mx-auto max-w-3xl text-xl text-sand/80">
                {dictionary.home.orderModesText}
              </p>
              <p className="text-lg text-sand/90">{businessInfo.address}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <CTAButton href={`/${locale}/contact`} label={dictionary.buttons.order} />
                <CTAButton
                  href={businessInfo.callHref}
                  label={dictionary.buttons.call}
                  variant="secondary"
                />
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
