import type { Metadata } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  Noto_Naskh_Arabic
} from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap"
});

const cormorant = Cormorant_Garamond({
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
  title: "Couscous Babel",
  description:
    "Restaurant oriental premium à Montauban. Couscous à emporter, tajines, pastillas et pâtisseries orientales.",
  icons: {
    icon: "/icon.svg"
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
        className={`${cinzel.variable} ${cormorant.variable} ${naskh.variable} bg-sand text-ink antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
