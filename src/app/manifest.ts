import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Marcelo Tyres",
    short_name: "Marcelo Tyres",
    description: "Anvelope OTR, agricole și reșapare camion, cu livrare și montaj în toată România.",
    start_url: "/",
    display: "browser",
    background_color: "#0f1113",
    theme_color: "#0f1113",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
