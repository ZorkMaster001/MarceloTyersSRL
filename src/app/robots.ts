import type { MetadataRoute } from "next";
import { canonicalOrigin } from "@/lib/domain";

export default function robots(): MetadataRoute.Robots {
  return canonicalOrigin
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: canonicalOrigin + "/sitemap.xml" }
    : { rules: { userAgent: "*", disallow: "/" } };
}
