import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileStickyActions } from "@/components/layout/MobileStickyActions";
import { JsonLd } from "@/components/seo/JsonLd";
import { getDictionary } from "@/lib/i18n";
import { isValidLocale, rtlLocales } from "@/lib/i18n/config";
import { buildCompleteGraph, getDefaultGeneratorContext } from "@/lib/seo/schema-generators";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{
    locale: string;
  }>;
}

export default async function LocaleLayout({
  children,
  params
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const isRtl = rtlLocales.includes(locale);
  const schemaGraph = buildCompleteGraph(getDefaultGeneratorContext(locale), "common");

  return (
    <div
      lang={locale}
      dir={isRtl ? "rtl" : "ltr"}
      className={`relative min-h-screen ${isRtl ? "font-arabic" : ""}`}
    >
      <JsonLd data={schemaGraph} />
      <div className="pointer-events-none fixed inset-0 -z-10 bg-ornamental-grid bg-[size:32px_32px] opacity-10" />
      <Header locale={locale} dictionary={dictionary} />
      <main className="relative z-10 pb-20 md:pb-0">{children}</main>
      <MobileStickyActions locale={locale} dictionary={dictionary} />
      <Footer locale={locale} dictionary={dictionary} />
    </div>
  );
}
