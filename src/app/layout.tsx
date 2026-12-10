import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import JsonLd from "@/components/JsonLd";
import Header from "@/components/Header";
import { LOCATIONS, PHONE, SITE_NAME, SITE_URL, abs } from "@/lib/site";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Anvelope și service auto",
  formatDetection: { telephone: true, address: true },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    siteName: SITE_NAME,
    title,
    description:
      "Vânzare anvelope OTR și agricole, reșapare camion în toate dimensiunile, service OTR, livrare și montaj.",
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Marcelo Tyres SRL, anvelope OTR, agricole și reșapare camion" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/img/og.jpg"] },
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
  "@type": "TireShop",
  "@id": `${abs("/")}#${id}`,
  name: `${SITE_NAME}, ${l.tag.toLowerCase()} ${l.city}`,
  parentOrganization: { "@id": ORG },
  url: abs("/contact"),
  telephone: PHONE,
  image: abs("/img/og.jpg"),
  address: { "@type": "PostalAddress", streetAddress: l.street, addressLocality: l.city, addressRegion: region, addressCountry: "RO" },
  hasMap: l.maps,
  areaServed: { "@type": "Country", name: "România" },
});
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "TireShop"],
      "@id": ORG,
      name: SITE_NAME,
      legalName: "MARCELO TYRES SRL",
      url: abs("/"),
      logo: abs("/img/logo-180.png"),
      image: abs("/img/og.jpg"),
      telephone: PHONE,
      description:
        "Firmă specializată în anvelope grele: anvelope OTR și agricole noi și second hand, reșapare anvelope camion în toate dimensiunile, reșapare și service anvelope OTR, reparații, livrare și montaj în toată țara.",
      address: { "@type": "PostalAddress", streetAddress: LOCATIONS[0].street, addressLocality: LOCATIONS[0].city, addressRegion: "Constanța", addressCountry: "RO" },
      areaServed: { "@type": "Country", name: "România" },
      knowsAbout: ["anvelope OTR", "anvelope agricole", "anvelope camion", "reșapare anvelope", "reparații anvelope", "service anvelope OTR"],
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
      name: SITE_NAME,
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
      </body>
    </html>
  );
}
