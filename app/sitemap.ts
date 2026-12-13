import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://adityapraja.in",
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
