import type { Metadata } from "next";
import { SITE_NAME, abs } from "./site";

export const SHARE_IMAGE = {
  path: "/img/og-v2.jpg",
  width: 1200,
  height: 630,
  alt: "Marcelo Tyres: anvelope OTR, agricole și reșapare camion, livrare și montaj în toată țara",
};

export function pageSeo(path: string, title: string, description: string): Metadata {
  const url = abs(path);
  const { path: file, ...size } = SHARE_IMAGE;
  const image = { url: abs(file), ...size };
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "ro_RO", siteName: SITE_NAME, url, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
