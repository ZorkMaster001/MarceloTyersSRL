import { canonicalOrigin } from "./domain";

export const PHONE = "+40728290270";
export const PHONE_DISPLAY = "+40 728 290 270";
export const PHONE_SHORT = "0728 290 270";
export const WA = "40728290270";

export const waLink = (text?: string) =>
  `https://wa.me/${WA}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const LOCATIONS = [
  {
    tag: "Sediu",
    city: "Techirghiol",
    street: "Str. Avram Iancu nr. 4",
    county: "jud. Constanța",
    maps: "https://www.google.com/maps/search/?api=1&query=Strada+Avram+Iancu+4+Techirghiol+Constanta",
  },
  {
    tag: "Punct de lucru",
    city: "Abrud",
    street: "Str. Decebal nr. 11",
    county: "jud. Alba",
    maps: "https://www.google.com/maps/search/?api=1&query=Strada+Decebal+11+Abrud+Alba",
  },
] as const;

export const SITE_URL = canonicalOrigin ??
  (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000");
export const SITE_NAME = "Marcelo Tyres SRL";
/* Datele de identificare cerute de Legea 365/2002, art. 5 (din registrul public, confirmate cu firma). */
export const COMPANY = { legal: "MARCELO TYRES SRL", cui: "16697703", reg: "J13/7309/2004", seat: "Str. Alunului nr. 2, Techirghiol, jud. Constanța" };
export const abs = (path: string) => `${SITE_URL}${path}`;

// link-uri reale (fără #), bune pentru SEO
export const NAV = [
  { href: "/anvelope-otr-agricole", label: "Anvelope" },
  { href: "/servicii", label: "Servicii" },
  { href: "/resapare-anvelope-camion", label: "Reșapare" },
  { href: "/service-anvelope-otr", label: "Pe teren" },
  { href: "/anvelope-otr-second-hand", label: "Stoc OTR" },
  { href: "/contact", label: "Contact" },
] as const;

export const SERVICE_OPTIONS = [
  "Anvelope OTR / agricole",
  "Anvelope OTR second hand",
  "Anvelope camion",
  "Reșapare camion",
  "Reșapare / service OTR",
  "Reparație anvelopă",
] as const;
