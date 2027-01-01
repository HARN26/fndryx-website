import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/lib/blog";
import { readSummitSettings } from "@/lib/summit";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const slugs = await getAllSlugs();

  return [
    {
      url: "https://fndryx.io/",
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: "https://fndryx.io/programs",
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // Only while the page is published.
    ...(readSummitSettings(process.env).ticketLink
      ? [
          {
            url: "https://fndryx.io/summit",
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.8,
          },
        ]
      : []),
    ...slugs.map((slug) => ({
      url: `https://fndryx.io/blog/${slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: "https://fndryx.io/privacy",
      lastModified: new Date("2026-10-20"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
