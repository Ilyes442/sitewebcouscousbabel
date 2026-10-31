import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D0A08"
};

export const metadata: Metadata = {
  metadataBase: new URL("https://couscous-babel.fr"),
  title: {
    default: "Couscous Babel — Cuisine Orientale Artisanale à Montauban",
    template: "%s | Couscous Babel"
  },
  description:
    "Restaurant oriental artisanal à Montauban (671 Av. Jean Moulin). Couscous généreux à emporter, tajines mijotés, pastillas et pâtisseries orientales maison.",
  applicationName: "Couscous Babel",
  category: "restaurant",
  authors: [{ name: "Couscous Babel", url: "https://couscous-babel.fr" }],
  icons: {
    icon: "/sitewebcouscousbabel/icon.svg",
    apple: "/sitewebcouscousbabel/icon.svg"
  },
  openGraph: {
    type: "website",
    siteName: "Couscous Babel",
    locale: "fr_FR",
    alternateLocale: ["en_US", "ar_AR"],
    url: "/",
    title: "Couscous Babel — Cuisine Orientale Artisanale à Montauban",
    description:
      "Restaurant oriental artisanal à Montauban (671 Av. Jean Moulin). Couscous généreux à emporter, tajines mijotés, pastillas et pâtisseries orientales maison.",
    images: [
      {
        url: "/images/gallery/couscous-royal.jpg",
        width: 1280,
        height: 884,
        alt: "Couscous Babel — Cuisine Orientale Artisanale à Montauban",
        type: "image/jpeg"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Couscous Babel — Cuisine Orientale Artisanale à Montauban",
    description:
      "Restaurant oriental artisanal à Montauban (671 Av. Jean Moulin). Couscous généreux à emporter, tajines mijotés, pastillas et pâtisseries orientales maison.",
    images: ["/images/gallery/couscous-royal.jpg"],
    creator: "@CouscousBabel"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="bg-sand text-ink antialiased"
      >
        {children}
      </body>
    </html>
  );
}
