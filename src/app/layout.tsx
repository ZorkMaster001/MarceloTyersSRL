import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import JsonLd from "@/components/JsonLd";
import Header from "@/components/Header";
import CookieNote from "@/components/CookieNote";
import { COMPANY, LOCATIONS, PHONE, SITE_NAME, SITE_URL, abs } from "@/lib/site";
import { canonicalOrigin } from "@/lib/domain";
import "./globals.css";

const sans = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Anvelope și service auto",
  formatDetection: { telephone: true, address: true },
  // adrese fixe pentru iconițe: Google vrea un favicon stabil, pătrat, multiplu de 48 px
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: { index: Boolean(canonicalOrigin), follow: Boolean(canonicalOrigin) },
};

export const viewport: Viewport = {
  themeColor: "#0f1113",
  viewportFit: "cover",
};

/* Date structurate pentru Google și asistenții AI: firma, cele două locații, site-ul. */
const ORG = `${abs("/")}#firma`;
const SERVICES_OFFERED = [
  "Anvelope OTR noi și second hand",
  "Anvelope agricole",
  "Anvelope camion",
  "Reșapare anvelope camion în toate dimensiunile",
  "Reșapare anvelope OTR",
  "Service anvelope OTR pe teren",
  "Reparații anvelope",
  "Livrare și montaj anvelope",
];
const place = (l: (typeof LOCATIONS)[number], region: string, id: string) => ({
  "@type": "AutoRepair",
  "@id": `${abs("/")}#${id}`,
  name: `${SITE_NAME}, ${l.tag.toLowerCase()} ${l.city}`,
  parentOrganization: { "@id": ORG },
  url: abs("/contact"),
  telephone: PHONE,
  image: abs("/img/og-v2.jpg"),
  address: { "@type": "PostalAddress", streetAddress: l.street, addressLocality: l.city, addressRegion: region, addressCountry: "RO" },
  hasMap: l.maps,
  areaServed: { "@type": "Country", name: "România" },
});
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG,
      name: SITE_NAME,
      alternateName: "Marcelo Tyres",
      legalName: COMPANY.legal,
      taxID: COMPANY.cui,
      url: abs("/"),
      logo: abs("/img/logo-180.png"),
      image: abs("/img/og-v2.jpg"),
      telephone: PHONE,
      description:
        "Firmă specializată în anvelope grele: anvelope OTR și agricole noi și second hand, reșapare anvelope camion în toate dimensiunile, reșapare și service anvelope OTR, reparații, livrare și montaj în toată țara.",
      address: { "@type": "PostalAddress", streetAddress: LOCATIONS[0].street, addressLocality: LOCATIONS[0].city, addressRegion: "Constanța", addressCountry: "RO" },
      areaServed: { "@type": "Country", name: "România" },
      knowsAbout: ["anvelope OTR", "anvelope agricole", "anvelope camion", "reșapare anvelope", "reparații anvelope", "service anvelope OTR", "anvelope OTR second hand", "anvelope industriale reșapate", "reșapare profil de șosea", "reșapare profil on/off"],
      contactPoint: { "@type": "ContactPoint", telephone: PHONE, contactType: "customer service", availableLanguage: ["ro"], areaServed: "RO" },
      department: [{ "@id": `${abs("/")}#techirghiol` }, { "@id": `${abs("/")}#abrud` }],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Produse și servicii",
        itemListElement: SERVICES_OFFERED.map((n) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: n } })),
      },
    },
    place(LOCATIONS[0], "Constanța", "techirghiol"),
    place(LOCATIONS[1], "Alba", "abrud"),
    {
      "@type": "WebSite",
      "@id": `${abs("/")}#website`,
      url: abs("/"),
      name: "Marcelo Tyres",
      alternateName: [SITE_NAME, "marcelo-tyres.eu"],
      inLanguage: "ro-RO",
      publisher: { "@id": ORG },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ro"
      data-intro="run"
      suppressHydrationWarning
      className={sans.variable}
    >
      <body id="sus">
        <JsonLd data={jsonLd} />
        <a
          href="#continut"
          className="fixed -left-[999px] top-2 z-[300] rounded-lg bg-accent px-4 py-2.5 font-bold text-text focus:left-2"
        >
          Sari la conținut
        </a>
        <SmoothScroll>
          <Header />
          {children}
        </SmoothScroll>
        <CookieNote />
      </body>
    </html>
  );
}
