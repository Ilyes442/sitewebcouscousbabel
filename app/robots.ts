import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://couscous-babel.fr";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/_next/",
          "/sitewebcouscousbabel/api/",
          "/private/",
        ],
      },
      {
        userAgent: "Googlebot-Image",
        allow: [
          "/",
          "/sitewebcouscousbabel/images/",
          "/images/",
          "/*.jpg$",
          "/*.jpeg$",
          "/*.png$",
          "/*.webp$",
          "/*.svg$",
        ],
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "Applebot",
          "ClaudeBot",
          "GPTBot",
          "PerplexityBot",
        ],
        allow: "/",
        disallow: [
          "/api/",
          "/_next/",
          "/sitewebcouscousbabel/api/",
        ],
      },
    ],
    sitemap: [
      `${baseUrl}/sitemap.xml`,
      `${baseUrl}/sitewebcouscousbabel/sitemap.xml`,
    ],
    host: baseUrl,
  };
}
