import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const sans = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

const title = "Marcelo Tyres SRL | Anvelope OTR, agricole și reșapare camion";
const description =
  "Marcelo Tyres SRL: anvelope OTR și agricole (noi și second hand), reșapare anvelope camion în toate dimensiunile, reșapare și service anvelope OTR, reparații, livrare și montaj. Techirghiol (CT) și Abrud (AB). Tel. 0728 290 270.";

// domeniul public: NEXT_PUBLIC_SITE_URL (când avem host/domeniu propriu), altfel domeniul Vercel
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    type: "website",
    locale: "ro_RO",
    title,
    description:
      "Vânzare anvelope OTR și agricole, reșapare camion în toate dimensiunile, service OTR, livrare și montaj.",
    images: [{ url: "/img/og.jpg", width: 1200, height: 630 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f1113",
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TireShop",
  name: "Marcelo Tyres SRL",
  image: "/img/og.jpg",
  logo: "/img/logo.webp",
  telephone: "+40728290270",
  description:
    "Anvelope OTR și agricole, reșapare anvelope camion în toate dimensiunile, reșapare și service anvelope OTR, reparații anvelope, livrare și montaj.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Str. Alunului nr. 2",
    addressLocality: "Techirghiol",
    addressRegion: "Constanța",
    addressCountry: "RO",
  },
  department: {
    "@type": "TireShop",
    name: "Marcelo Tyres SRL, punct de lucru Abrud",
    telephone: "+40728290270",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Str. Decebal nr. 11",
      addressLocality: "Abrud",
      addressRegion: "Alba",
      addressCountry: "RO",
    },
  },
  areaServed: "RO",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ro"
      data-intro="run"
      suppressHydrationWarning
      className={sans.variable}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#continut"
          className="fixed -left-[999px] top-2 z-[300] rounded-lg bg-accent px-4 py-2.5 font-bold text-text focus:left-2"
        >
          Sari la conținut
        </a>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
