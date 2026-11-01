import type { MetadataRoute } from "next";
import { locales, defaultLocale, type Locale } from "@/lib/i18n/config";
import { galleryItems } from "@/data/gallery";
import { menuCategories } from "@/data/menu";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://couscous-babel.fr";

interface RouteConfig {
  route: string;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
  getImages?: () => string[];
}

const toAbsoluteUrl = (path: string): string => {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

// Route-specific image extractors for Google Image Sitemap enrichment
const getHomeImages = (): string[] => [
  toAbsoluteUrl("/sitewebcouscousbabel/images/gallery/couscous-royal.jpg"),
  toAbsoluteUrl("/sitewebcouscousbabel/images/gallery/tajine-pruneaux.jpg"),
  toAbsoluteUrl("/sitewebcouscousbabel/images/gallery/pastilla.jpg"),
  toAbsoluteUrl("/sitewebcouscousbabel/logo-couscous-babel.svg"),
];

const getMenuImages = (): string[] => {
  const urls: string[] = [];
  for (const cat of menuCategories) {
    for (const item of cat.items) {
      if (item.image && !urls.includes(item.image)) {
        urls.push(item.image);
      }
    }
  }
  return urls.map(toAbsoluteUrl);
};

const getGalleryImages = (): string[] => {
  const urls: string[] = [];
  for (const item of galleryItems) {
    if (item.image && !urls.includes(item.image)) {
      urls.push(item.image);
    }
  }
  return urls.map(toAbsoluteUrl);
};

const getAboutImages = (): string[] => [
  toAbsoluteUrl("/sitewebcouscousbabel/images/gallery/ambiance-comptoir.jpg"),
  toAbsoluteUrl("/sitewebcouscousbabel/images/gallery/ambiance-service.jpg"),
];

const getContactImages = (): string[] => [
  toAbsoluteUrl("/sitewebcouscousbabel/images/gallery/ambiance-comptoir.jpg"),
];

const getReviewsImages = (): string[] => [
  toAbsoluteUrl("/sitewebcouscousbabel/images/gallery/couscous-royal.jpg"),
];

const routes: RouteConfig[] = [
  {
    route: "",
    changeFrequency: "daily",
    priority: 1.0,
    getImages: getHomeImages,
  },
  {
    route: "/menu",
    changeFrequency: "daily",
    priority: 0.95,
    getImages: getMenuImages,
  },
  {
    route: "/contact",
    changeFrequency: "weekly",
    priority: 0.85,
    getImages: getContactImages,
  },
  {
    route: "/reviews",
    changeFrequency: "weekly",
    priority: 0.85,
    getImages: getReviewsImages,
  },
  {
    route: "/gallery",
    changeFrequency: "weekly",
    priority: 0.8,
    getImages: getGalleryImages,
  },
  {
    route: "/about",
    changeFrequency: "monthly",
    priority: 0.75,
    getImages: getAboutImages,
  },
  {
    route: "/legal",
    changeFrequency: "monthly",
    priority: 0.5,
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return locales.flatMap((locale: Locale) =>
    routes.map(({ route, changeFrequency, priority, getImages }) => {
      // Build alternates for all supported locales + x-default pointing to default locale (fr)
      const alternateLanguages: Record<string, string> = {};
      for (const loc of locales) {
        alternateLanguages[loc] = `${baseUrl}/${loc}${route}`;
      }
      alternateLanguages["x-default"] = `${baseUrl}/${defaultLocale}${route}`;

      const images = getImages ? getImages() : undefined;

      return {
        url: `${baseUrl}/${locale}${route}`,
        lastModified,
        changeFrequency,
        priority,
        alternates: {
          languages: alternateLanguages,
        },
        ...(images && images.length > 0 ? { images } : {}),
      };
    })
  );
}
