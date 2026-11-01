import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MenuItemCard } from "@/components/cards/MenuItemCard";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { HoursBlock } from "@/components/ui/HoursBlock";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { businessInfo, orderNotice } from "@/data/business";
import { faqItems, faqSectionText } from "@/data/faq";
import { galleryItems } from "@/data/gallery";
import { featuredMenuIds, menuCategories } from "@/data/menu";
import {
  getAverageRating,
  getSortedTestimonials
} from "@/data/reviews";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";
import { ChefSuggestionsEncart } from "@/components/menu/ChefSuggestionsEncart";

interface HomePageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: HomePageProps) {
  const { locale } = await params;
  return buildPageMetadata(locale, "home");
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const average = getAverageRating();
  const featuredItems = featuredMenuIds
    .map((id) =>
      menuCategories.flatMap((category) => category.items).find((item) => item.id === id)
    )
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const reviewPreview = getSortedTestimonials().slice(0, 3);
  const galleryPreview = galleryItems.slice(0, 4);

  return (
    <div className="space-y-20 pb-16 pt-32 sm:pt-36 md:pt-40 md:space-y-24">
      {/* Hero Section */}
      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-stretch">
          <FadeIn className="dark-shell relative flex flex-col justify-between overflow-hidden p-8 md:p-12" y={30}>
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-4 py-1.5">
                <span className="font-bold text-amber-300">★ {average} / 5</span>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">
                  {dictionary.home.heroKicker}
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="text-balance text-4xl font-bold leading-tight text-sand md:text-5xl xl:text-6xl">
                  {dictionary.home.heroTitle}
                </h1>
                <p className="font-heading text-xl font-bold uppercase tracking-[0.18em] text-amber-300 md:text-2xl">
                  {dictionary.home.heroSubtitle} · Montauban
                </p>
              </div>

              <p className="max-w-2xl text-base leading-relaxed text-sand/85 md:text-lg">
                {dictionary.home.heroDescription}
              </p>

              <div className="grid grid-cols-3 gap-3 border-y border-gold/20 py-4 text-center sm:text-left">
                <div>
                  <p className="text-lg font-bold text-amber-300 md:text-xl">Dès 6,50 €</p>
                  <p className="text-xs uppercase tracking-wider text-sand/75">Couscous maison</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-amber-300 md:text-xl">100% Artisanal</p>
                  <p className="text-xs uppercase tracking-wider text-sand/75">Semoule fine & produits frais</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-amber-300 md:text-xl">{average} ★</p>
                  <p className="text-xs uppercase tracking-wider text-sand/75">Google & Tripadvisor</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <CTAButton
                  href={`/${locale}/contact`}
                  label={dictionary.buttons.order}
                />
                <CTAButton
                  href={`/${locale}/menu`}
                  label={dictionary.buttons.viewMenu}
                  variant="secondary"
                />
                <CTAButton
                  href={businessInfo.callHref}
                  label={businessInfo.phone}
                  variant="secondary"
                />
              </div>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-black/30 px-4 py-3 text-xs text-sand/85">
              <span>📍 {businessInfo.address}</span>
              <span className="font-bold text-amber-300">{orderNotice[locale]}</span>
            </div>
          </FadeIn>

          {/* Right Hero Visual Showcase */}
          <FadeIn className="section-shell flex flex-col justify-between overflow-hidden p-5 md:p-6" delay={0.1}>
            <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-gold/30 bg-ink sm:h-80">
              <Image
                src="/sitewebcouscousbabel/images/gallery/couscous-royal.jpg"
                alt="Couscous Royal & Merguez - Semoule fine, viandes mijotées, merguez grillées - Restaurant Couscous Babel"
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <div className="absolute left-4 top-4 rounded-full bg-gold px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-ink shadow">
                Spécialité Signature
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-sand">
                <div>
                  <p className="font-heading text-2xl font-bold">Couscous Royal & Merguez</p>
                  <p className="text-xs text-sand/85">Semoule fine, viandes mijotées, merguez grillées & bouillon parfumé</p>
                </div>
                <span className="shrink-0 rounded-full border border-gold/60 bg-ink/90 px-3.5 py-1.5 text-base font-bold text-amber-300">
                  10,50 €
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3.5">
              <div className="relative h-32 overflow-hidden rounded-2xl border border-gold/25 bg-ink">
                <Image
                  src="/sitewebcouscousbabel/images/gallery/tajine-pruneaux.jpg"
                  alt="Tajine Poulet, Pruneaux & Amandes - Spécialité mijotée - Restaurant Couscous Babel"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <p className="absolute bottom-2.5 left-3 right-3 text-xs font-bold text-sand">
                  Tajines mijotés · 42 € (4 pers.)
                </p>
              </div>
              <div className="relative h-32 overflow-hidden rounded-2xl border border-gold/25 bg-ink">
                <Image
                  src="/sitewebcouscousbabel/images/gallery/patisseries.jpg"
                  alt="Makrouts & Pâtisseries au Miel - Douceurs artisanales - Restaurant Couscous Babel"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <p className="absolute bottom-2.5 left-3 right-3 text-xs font-bold text-sand">
                  Pâtisseries maison · 1,10 € / p.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3.5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">
                  {dictionary.home.orderModesTitle}
                </p>
                <p className="text-sm font-semibold text-ink">
                  Mardi – Samedi (9h–20h) · Dimanche matin (9h–12h30)
                </p>
              </div>
              <Link
                href={businessInfo.callHref}
                className="shrink-0 rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-300 transition-colors hover:bg-abyss"
              >
                {dictionary.buttons.call}
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Featured Specialties (4 cards) */}
      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-10">
          <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionTitle
              kicker={dictionary.nav.menu}
              title={dictionary.home.specialtiesTitle}
              subtitle={dictionary.home.specialtiesSubtitle}
            />
            <CTAButton
              href={`/${locale}/menu`}
              label={dictionary.buttons.viewMenu}
              variant="dark"
            />
          </FadeIn>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {featuredItems.map((item, index) => (
              <FadeIn key={item.id} delay={0.06 * (index + 1)}>
                <MenuItemCard
                  item={item}
                  locale={locale}
                  preOrderLabel={dictionary.badges.preOrder}
                />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurant News & Daily Specials Section */}
      <section className="px-4 md:px-6">
        <ChefSuggestionsEncart locale={locale} variant="compact" />
      </section>

      {/* Authenticity & Practical Hours */}
      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <FadeIn className="section-shell flex flex-col justify-between p-7 md:p-10">
            <div>
              <SectionTitle
                kicker="Savoir-faire"
                title={dictionary.home.authenticityTitle}
                subtitle={dictionary.home.authenticityText}
              />
              <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                {dictionary.home.authenticityPoints.map((point, idx) => (
                  <li
                    key={point}
                    className="rounded-2xl border border-gold/25 bg-sand/40 p-4 text-sm font-medium text-ink"
                  >
                    <span className="mb-2 block font-heading text-lg font-bold text-clay">
                      0{idx + 1}
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/25 bg-ink p-5 text-sand">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                  Envie d&apos;un tajine ou d&apos;une pastilla ?
                </p>
                <p className="text-sm text-sand/85">{orderNotice[locale]}</p>
              </div>
              <CTAButton
                href={businessInfo.callHref}
                label={dictionary.buttons.call}
                className="px-5 py-2.5 text-xs"
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.08}>
            <HoursBlock locale={locale} title={dictionary.labels.openingHours} />
          </FadeIn>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-10">
          <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionTitle
              kicker={dictionary.nav.reviews}
              title={dictionary.home.reviewsPreviewTitle}
              subtitle={dictionary.home.reviewsPreviewSubtitle}
            />
            <CTAButton
              href={`/${locale}/reviews`}
              label={dictionary.labels.viewAllReviews}
              variant="dark"
            />
          </FadeIn>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {reviewPreview.map((testimonial, index) => (
              <FadeIn key={testimonial.id} delay={0.06 * (index + 1)}>
                <ReviewCard testimonial={testimonial} locale={locale} />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-10">
          <FadeIn className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionTitle
              kicker={dictionary.nav.gallery}
              title={dictionary.home.galleryPreviewTitle}
              subtitle={dictionary.home.galleryPreviewSubtitle}
            />
            <CTAButton
              href={`/${locale}/gallery`}
              label={dictionary.nav.gallery}
              variant="dark"
            />
          </FadeIn>
          <div className="grid gap-6 sm:grid-cols-2">
            {galleryPreview.map((item, index) => (
              <FadeIn key={item.id} delay={0.08 * (index + 1)}>
                <article className="section-shell group overflow-hidden">
                  <div className="relative h-64 bg-ink">
                    <Image
                      src={item.image}
                      alt={`${item.title[locale]} - ${item.description[locale]} - Restaurant Couscous Babel`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-ink">{item.title[locale]}</h3>
                    <p className="mt-1 text-sm text-ink/75">{item.description[locale]}</p>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-8">
          <FadeIn>
            <SectionTitle
              kicker={faqSectionText[locale].kicker}
              title={faqSectionText[locale].title}
              subtitle={faqSectionText[locale].subtitle}
            />
          </FadeIn>
          <FadeIn delay={0.06}>
            <FaqAccordion locale={locale} items={faqItems} />
          </FadeIn>
        </div>
      </section>

      {/* Bottom Conversion Banner */}
      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 md:p-12">
            <div className="ornamental-layer" />
            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                  {dictionary.home.orderModesTitle}
                </p>
                <h3 className="text-2xl font-bold text-sand md:text-4xl">
                  {dictionary.home.contactBandTitle}
                </h3>
                <p className="text-base text-sand/85">{dictionary.home.contactBandText}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <CTAButton
                  href={businessInfo.callHref}
                  label={`${dictionary.buttons.call} (${businessInfo.phone})`}
                />
                <CTAButton
                  href={businessInfo.mapUrl}
                  label={dictionary.buttons.getDirections}
                  variant="secondary"
                  external
                />
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
