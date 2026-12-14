import type { NextConfig } from "next";

import { canonicalOrigin } from "./src/lib/domain";

/* Cache pentru fișierele din public/: înainte veneau cu max-age=0, deci browserul le
   reverifica la fiecare vizită. Fișierele nu au hash în nume, așa că nu le marcăm
   „immutable”: sunt proaspete o perioadă, apoi se servesc din cache și se verifică în fundal. */
const CACHE_LONG = "public, max-age=2592000, stale-while-revalidate=604800"; // 30 zile (cadrele intro-ului)
const CACHE_MEDIUM = "public, max-age=604800, stale-while-revalidate=2592000"; // 7 zile (imagini, video)

const nextConfig: NextConfig = {
  // testare pe telefon în aceeași rețea WiFi (serverul de dev blochează altfel resursele)
  allowedDevOrigins: ["10.191.227.110"],
  serverExternalPackages: ["@google-cloud/firestore"],
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // imaginile optimizate de next/image rămân în cache 30 de zile
    minimumCacheTTL: 2592000,
  },
  trailingSlash: false,
  async redirects() {
    if (!canonicalOrigin) return [];
    const { hostname } = new URL(canonicalOrigin);
    const alias = "www." + hostname;
    return [alias.replaceAll(".", "\\."), ".+\\.vercel\\.app"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: canonicalOrigin + "/:path*",
      permanent: true,
    }));
  },
  async headers() {
    return [
      ...["/admin", "/api/:path*"].map(source => ({
        source, headers: [
          {key:"X-Robots-Tag", value:"noindex, nofollow"},
          {key:"X-Content-Type-Options", value:"nosniff"},
          {key:"Referrer-Policy", value:"no-referrer"},
          {key:"Content-Security-Policy", value:"frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'; connect-src 'self'"},
        ]
      })),
      { source: "/intro/:path*", headers: [{ key: "Cache-Control", value: CACHE_LONG }] },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: CACHE_MEDIUM }] },
      { source: "/video/:path*", headers: [{ key: "Cache-Control", value: CACHE_MEDIUM }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
