import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";

const baseUrl = "https://couscous-babel.fr";

const routes = ["", "/menu", "/gallery", "/reviews", "/contact", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((locale) =>
    routes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      changeFrequency: "weekly",
      priority: route === "" ? 1 : 0.75
    }))
  );
}

