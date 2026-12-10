import type { MetadataRoute } from "next";
import { SLUGS } from "@/lib/pages";
import { abs } from "@/lib/site";

const PRIORITY: Record<string, number> = {
  "anvelope-otr-agricole": 0.9,
  "resapare-anvelope-camion": 0.9,
  "anvelope-otr-second-hand": 0.9,
  "service-anvelope-otr": 0.8,
  "reparatii-anvelope": 0.8,
  servicii: 0.7,
  contact: 0.7,
  "despre-noi": 0.5,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: abs("/"), lastModified, changeFrequency: "monthly", priority: 1 },
    ...SLUGS.map((s) => ({ url: abs(`/${s}`), lastModified, changeFrequency: "monthly" as const, priority: PRIORITY[s] ?? 0.6 })),
  ];
}
