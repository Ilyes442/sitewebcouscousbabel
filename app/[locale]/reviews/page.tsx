import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { CTAButton } from "@/components/ui/CTAButton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import {
  getAverageRating,
  getSortedTestimonials,
  reviewPlatforms
} from "@/data/reviews";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale } from "@/lib/i18n/config";
import { buildPageMetadata } from "@/lib/seo";
import { buildCompleteGraph, getDefaultGeneratorContext } from "@/lib/seo/schema-generators";
import { JsonLd } from "@/components/seo/JsonLd";

interface ReviewsPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: ReviewsPageProps) {
  const { locale } = await params;
  return buildPageMetadata(locale, "reviews");
}

export default async function ReviewsPage({ params }: ReviewsPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const average = getAverageRating();
  const sortedTestimonials = getSortedTestimonials();
  const reviewsGraph = buildCompleteGraph(getDefaultGeneratorContext(locale), "reviews");

  return (
    <div className="space-y-16 pb-16 pt-32 sm:pt-36 md:pt-40 md:space-y-20">
      <JsonLd data={reviewsGraph} />
      <section className="px-4 md:px-6">
        <FadeIn className="mx-auto w-full max-w-7xl">
          <div className="dark-shell relative overflow-hidden p-8 md:p-12">
            <div className="ornamental-layer" />
            <div className="relative z-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
              <SectionTitle
                kicker={dictionary.nav.reviews}
                title={dictionary.reviewsPage.heroTitle}
                subtitle={dictionary.reviewsPage.heroSubtitle}
                tone="light"
                className="max-w-4xl"
              />
              <div className="rounded-2xl border border-gold/35 bg-black/20 p-6 text-center">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                  {dictionary.reviewsPage.averageTag}
                </p>
                <p className="mt-2 text-5xl font-semibold text-sand">{average} / 5</p>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-5 md:grid-cols-3">
          {reviewPlatforms.map((platform, index) => (
            <FadeIn key={platform.name} delay={0.06 * (index + 1)}>
              <article className="section-shell p-6 text-center">
                <p className="text-xs uppercase tracking-[0.2em] text-clay">{platform.name}</p>
                <p className="mt-2 text-4xl font-semibold text-ink">{platform.rating} / 5</p>
                <CTAButton
                  href={platform.url}
                  label={dictionary.labels.viewAllReviews}
                  variant="dark"
                  className="mt-5 w-full text-xs"
                  external
                />
              </article>
            </FadeIn>
          ))}
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto w-full max-w-7xl space-y-10">
          <FadeIn>
            <SectionTitle
              title={dictionary.labels.customerReviews}
              subtitle={dictionary.reviewsPage.heroSubtitle}
            />
          </FadeIn>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sortedTestimonials.map((testimonial, index) => (
              <FadeIn key={testimonial.id} delay={0.05 * (index + 1)}>
                <ReviewCard testimonial={testimonial} locale={locale} />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 md:px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[1fr_1fr]">
          <FadeIn className="section-shell p-8 flex flex-col justify-between">
            <div>
              <SectionTitle title={dictionary.reviewsPage.whatClientsLoveTitle} />
              <ul className="mt-5 space-y-3 text-lg text-ink/80">
                {dictionary.reviewsPage.whatClientsLovePoints.map((point) => (
                  <li key={point} className="rounded-xl border border-gold/20 bg-white/70 px-4 py-3">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn className="dark-shell relative overflow-hidden p-8 flex flex-col justify-between" delay={0.08}>
            <div className="ornamental-layer" />
            <div className="relative z-10 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                {dictionary.nav.reviews}
              </p>
              <h3 className="text-3xl font-semibold text-sand">
                {dictionary.buttons.leaveReview}
              </h3>
              <p className="text-lg text-sand/80">
                {dictionary.home.reviewsPreviewSubtitle}
              </p>
              <div className="flex flex-wrap gap-3">
                {reviewPlatforms.map((platform) => (
                  <Link
                    key={platform.name}
                    href={platform.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-gold/50 px-4 py-2 text-sm font-semibold uppercase tracking-[0.12em] text-sand transition-colors hover:bg-gold hover:text-ink"
                  >
                    {platform.name}
                  </Link>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
