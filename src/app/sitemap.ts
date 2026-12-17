import type { MetadataRoute } from "next";
import { canonicalOrigin } from "@/lib/domain";
import { PAGES, SLUGS } from "@/lib/pages";
import { ZONE_PAGES, ZONE_SLUGS } from "@/lib/zone";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!canonicalOrigin) return [];
  return [
    { url: canonicalOrigin, lastModified: "2026-12-17" },
    ...SLUGS.map((slug) => ({
      url: canonicalOrigin + "/" + slug,
      lastModified: PAGES[slug].lastModified,
    })),
    ...ZONE_SLUGS.map((slug) => ({ url: canonicalOrigin + "/" + slug, lastModified: ZONE_PAGES[slug].lastModified })),
  ];
}
