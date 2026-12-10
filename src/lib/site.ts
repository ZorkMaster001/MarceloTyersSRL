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
    street: "Str. Alunului nr. 2",
    county: "jud. Constanța",
    maps: "https://www.google.com/maps/search/?api=1&query=Strada+Alunului+2+Techirghiol+Constanta",
  },
  {
    tag: "Punct de lucru",
    city: "Abrud",
    street: "Str. Decebal nr. 11",
    county: "jud. Alba",
    maps: "https://www.google.com/maps/search/?api=1&query=Strada+Decebal+11+Abrud+Alba",
  },
] as const;

export const NAV = [
  { href: "#gama", label: "Anvelope" },
  { href: "#servicii", label: "Servicii" },
  { href: "#resapare", label: "Reșapare" },
  { href: "#teren", label: "Pe teren" },
  { href: "#stoc", label: "Stoc OTR" },
  { href: "#locatii", label: "Locații" },
] as const;

export const SERVICE_OPTIONS = [
  "Anvelope OTR / agricole",
  "Anvelope OTR second hand",
  "Anvelope camion",
  "Reșapare camion",
  "Reșapare / service OTR",
  "Reparație anvelopă",
] as const;
