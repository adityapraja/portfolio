import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/portfolio-data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://adityapraja.in",
      lastModified: "2026-12-14",
      changeFrequency: "monthly",
      priority: 1,
    },
    ...PROJECTS.map((project) => ({
      url: `https://adityapraja.in/projects/${project.id}`,
      lastModified: "2026-12-14",
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];
}
