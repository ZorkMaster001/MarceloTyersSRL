import type { Metadata } from "next";
import { SITE_NAME, abs } from "./site";

export function pageSeo(path: string, title: string, description: string): Metadata {
  const url = abs(path);
  const image = { url: abs("/img/og.jpg"), width: 1200, height: 630, alt: "Anvelope grele Marcelo Tyres" };
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "ro_RO", siteName: SITE_NAME, url, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
