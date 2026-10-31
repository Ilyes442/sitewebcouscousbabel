import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D0A08"
};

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
        className="bg-sand text-ink antialiased"
      >
        {children}
      </body>
    </html>
  );
}
