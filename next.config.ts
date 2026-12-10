import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // testare pe telefon în aceeași rețea WiFi (serverul de dev blochează altfel resursele)
  allowedDevOrigins: ["10.191.227.110"],
  cacheComponents: true,
  partialPrefetching: true,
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
