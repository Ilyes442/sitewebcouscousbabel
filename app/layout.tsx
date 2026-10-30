import type { Metadata } from "next";
import {
  Cinzel,
  Plus_Jakarta_Sans,
  Noto_Naskh_Arabic
} from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
  weight: ["500", "600", "700"]
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  weight: ["400", "500", "600", "700"]
});

const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-naskh",
  display: "swap",
  weight: ["400", "500", "600", "700"]
});

export const metadata: Metadata = {
  metadataBase: new URL("https://couscous-babel.fr"),
  title: "Couscous Babel — Cuisine Orientale Artisanale à Montauban",
  description:
    "Restaurant oriental artisanal à Montauban (671 Av. Jean Moulin). Couscous généreux à emporter, tajines mijotés, pastillas et pâtisseries orientales maison.",
  icons: {
    icon: "/sitewebcouscousbabel/icon.svg"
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
        className={`${cinzel.variable} ${jakarta.variable} ${naskh.variable} bg-sand text-ink antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
