import type { MetadataRoute } from "next";
import { canonicalOrigin } from "@/lib/domain";
import { PAGES, SLUGS } from "@/lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!canonicalOrigin) return [];
  return [
    { url: canonicalOrigin + "/", lastModified: "2026-12-14" },
    ...SLUGS.map((slug) => ({
      url: canonicalOrigin + "/" + slug,
      lastModified: PAGES[slug].lastModified,
    })),
  ];
}
