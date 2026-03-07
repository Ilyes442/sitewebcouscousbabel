import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MenuItemCard } from "@/components/cards/MenuItemCard";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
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
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 3);
  const reviewPreview = getSortedTestimonials().slice(0, 3);
  const galleryPreview = galleryItems.slice(0, 4);

  return (
    <div className="space-y-20 pb-16 pt-28 md:space-y-24">
      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <FadeIn className="dark-shell relative overflow-hidden p-8 md:p-12" y={30}>
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-7">
              <p className="text-xs uppercase tracking-[0.24em] text-gold/80">
                {dictionary.home.heroKicker}
              </p>
              <div className="space-y-3">
                <h1 className="text-balance text-4xl font-semibold text-sand md:text-6xl">
                  {dictionary.home.heroTitle}
                </h1>
                <p className="text-2xl uppercase tracking-[0.18em] text-gold">
                  {dictionary.home.heroSubtitle}
                </p>
              </div>
              <p className="max-w-2xl text-xl leading-relaxed text-sand/85">
                {dictionary.home.heroDescription}
              </p>
              <div className="flex flex-wrap gap-3">
                <CTAButton
                  href={`/${locale}/contact`}
                  label={dictionary.buttons.order}
                  className="text-xs"
                />
                <CTAButton
                  href={`/${locale}/menu`}
                  label={dictionary.buttons.viewMenu}
                  variant="secondary"
                  className="text-xs"
                />
              </div>
            </div>
          </FadeIn>

          <FadeIn className="section-shell p-8 md:p-10" delay={0.1}>
            <div className="space-y-6">
              <div className="relative mx-auto h-28 w-full max-w-xs">
                <Image
                  src="/logo-couscous-babel.svg"
                  alt="Logo Couscous Babel"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-gold/25 bg-white/75 p-4 text-center">
                  <p className="text-xs uppercase tracking-[0.16em] text-clay">
                    {dictionary.labels.averageRating}
                  </p>
                  <p className="text-3xl font-semibold text-ink">{average} / 5</p>
                </div>
                <div className="rounded-2xl border border-gold/25 bg-white/75 p-4 text-center">
                  <p className="text-xs uppercase tracking-[0.16em] text-clay">
                    {dictionary.labels.customerReviews}
                  </p>
                  <p className="text-lg font-semibold text-ink">Google & Tripadvisor</p>
                </div>
              </div>
              <div className="space-y-3 rounded-2xl border border-gold/25 bg-gold/10 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-clay">
                  {dictionary.home.orderModesTitle}
                </p>
                <p className="text-lg text-ink/80">{dictionary.home.orderModesText}</p>
                <p className="text-base font-semibold text-ink">{orderNotice[locale]}</p>
              </div>
              <div className="space-y-2 rounded-2xl border border-gold/25 bg-white/70 p-4 text-base">
                <p className="text-xs uppercase tracking-[0.16em] text-clay">
                  {dictionary.labels.address}
                </p>
                <p className="font-semibold text-ink">{businessInfo.address}</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-10">
          <FadeIn>
            <SectionTitle
              kicker={dictionary.nav.menu}
              title={dictionary.home.specialtiesTitle}
              subtitle={dictionary.home.specialtiesSubtitle}
            />
          </FadeIn>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredItems.map((item, index) => (
              <FadeIn key={item.id} delay={0.08 * (index + 1)}>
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

      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-2">
          <FadeIn className="section-shell p-7 md:p-10">
            <SectionTitle
              title={dictionary.home.authenticityTitle}
              subtitle={dictionary.home.authenticityText}
            />
            <ul className="mt-6 space-y-3 text-lg text-ink/80">
              {dictionary.home.authenticityPoints.map((point) => (
                <li
                  key={point}
                  className="rounded-xl border border-gold/20 bg-white/65 px-4 py-3"
                >
                  {point}
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn className="dark-shell relative overflow-hidden p-7 md:p-10" delay={0.08}>
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-5">
              <p className="text-xs uppercase tracking-[0.24em] text-gold/80">
                {dictionary.home.orderModesTitle}
              </p>
              <h3 className="text-3xl font-semibold text-sand md:text-4xl">
                {dictionary.labels.orderOnSite} & {dictionary.labels.takeaway}
              </h3>
              <p className="max-w-xl text-xl text-sand/85">
                {dictionary.home.orderModesText}
              </p>
              <div className="flex flex-wrap gap-3">
                <CTAButton href={businessInfo.callHref} label={dictionary.buttons.call} />
                <CTAButton
                  href={`/${locale}/contact`}
                  label={dictionary.buttons.order}
                  variant="secondary"
                />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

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

      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-10">
          <FadeIn>
            <SectionTitle
              kicker={dictionary.nav.reviews}
              title={dictionary.home.reviewsPreviewTitle}
              subtitle={dictionary.home.reviewsPreviewSubtitle}
            />
          </FadeIn>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {reviewPreview.map((testimonial, index) => (
              <FadeIn key={testimonial.id} delay={0.06 * (index + 1)}>
                <ReviewCard testimonial={testimonial} locale={locale} />
              </FadeIn>
            ))}
          </div>
          <FadeIn>
            <CTAButton
              href={`/${locale}/reviews`}
              label={dictionary.labels.viewAllReviews}
              variant="dark"
              className="text-xs"
            />
          </FadeIn>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-10">
          <FadeIn>
            <SectionTitle
              kicker={dictionary.nav.gallery}
              title={dictionary.home.galleryPreviewTitle}
              subtitle={dictionary.home.galleryPreviewSubtitle}
            />
          </FadeIn>
          <div className="grid gap-5 sm:grid-cols-2">
            {galleryPreview.map((item, index) => (
              <FadeIn key={item.id} delay={0.08 * (index + 1)}>
                <article className="section-shell group overflow-hidden">
                  <div className="relative h-60">
                    <Image
                      src={item.image}
                      alt={item.title[locale]}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                  </div>
                  <div className="p-4">
                    <h3 className="text-2xl font-semibold text-ink">{item.title[locale]}</h3>
                    <p className="text-lg text-ink/70">{item.description[locale]}</p>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
          <FadeIn>
            <CTAButton
              href={`/${locale}/gallery`}
              label={dictionary.nav.gallery}
              variant="dark"
              className="text-xs"
            />
          </FadeIn>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 md:p-12">
            <div className="ornamental-layer" />
            <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <h3 className="text-2xl font-semibold text-sand md:text-3xl">
                  {dictionary.home.contactBandTitle}
                </h3>
                <p className="text-lg text-sand/80">{dictionary.home.contactBandText}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <CTAButton
                  href={businessInfo.callHref}
                  label={dictionary.buttons.call}
                  variant="secondary"
                />
                <CTAButton
                  href={businessInfo.mapUrl}
                  label={dictionary.buttons.getDirections}
                  external
                />
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl rounded-3xl border border-gold/30 bg-white/70 p-6 text-center shadow-card md:p-10">
          <p className="text-2xl font-semibold text-ink md:text-3xl">
            {dictionary.home.orderModesTitle}
          </p>
          <p className="mx-auto mt-3 max-w-3xl text-lg text-ink/75">
            {dictionary.home.orderModesText}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <CTAButton href={`/${locale}/contact`} label={dictionary.buttons.order} />
            <CTAButton
              href={`/${locale}/menu`}
              label={dictionary.buttons.viewMenu}
              variant="dark"
            />
          </div>
          <Link
            href={businessInfo.callHref}
            className="mt-4 inline-block text-lg font-semibold text-clay hover:text-ink"
          >
            {businessInfo.phone}
          </Link>
        </FadeIn>
      </section>
    </div>
  );
}
