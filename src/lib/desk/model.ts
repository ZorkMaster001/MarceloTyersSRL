// Modelul CRM. Un client = un număr de telefon (cheia documentului). Un client poate avea
// oricâte comenzi; livrările sunt comenzile aflate în etapele de livrare.
export const stages = [
  "Nou",
  "Ofertat",
  "Confirmat",
  "În livrare",
  "Livrat",
  "Anulat",
] as const;
export type Stage = (typeof stages)[number];
export const openStages: readonly Stage[] = [
  "Nou",
  "Ofertat",
  "Confirmat",
  "În livrare",
];

// Unde e omul în relația cu firma. Alegerea făcută în panou are mereu prioritate față de AI.
export const statuses = ["Nou", "Interesat", "Client", "Nu e interesat", "Altceva"] as const;
export type Status = (typeof statuses)[number];

export type Contact = {
  phone: string; // doar cifre, cu prefixul țării (ex. 40728290270)
  name: string; // numele ales în panou; rămâne la mesajele noi
  profile?: string; // numele de profil WhatsApp, declarat de expeditor
  company?: string;
  city?: string;
  address?: string;
  note: string;
  tags?: string[];
  source?: "whatsapp" | "manual";
  created?: number;
  updated: number;
  lastin: number; // ultimul mesaj primit de la client (0 = niciunul)
  last: string; // previzualizarea ultimului mesaj
  lastAt?: number;
  waiting: number; // 1 = ultimul mesaj e al clientului, fără răspuns
  deleted?: boolean;
  status?: Status;
  statusBy?: "om" | "ai" | "comanda";
  ai?: { summary: string; reply: string; at: number }; // at = mesajul citit
};

export type Order = {
  id: string;
  phone: string;
  title: string; // ex. „2 × 23.5R25 L3 second hand”
  size?: string;
  qty?: number;
  value?: number; // lei, opțional
  stage: Stage;
  address?: string;
  due?: string; // data estimată a livrării, AAAA-LL-ZZ
  note?: string;
  created: number;
  updated: number;
  history: { at: number; stage: Stage }[];
  deleted?: boolean;
};

export type Message = {
  id: string;
  phone: string;
  body: string;
  at: number;
  outgoing: number;
  state: string;
};

export type Traffic = { day: string; path: string; event: string; n: number };

// Cererea de ofertă completată pe site. Numărul e declarat de vizitator, nu verificat.
export type Lead = {
  id: string;
  phone: string;
  name: string;
  service: string;
  size: string;
  qty: number;
  note: string;
  at: number;
  updated: number;
  done: boolean;
  deleted?: boolean;
};

// Mesaje WhatsApp primite într-o zi și de la câți oameni diferiți.
export type InboxDay = { day: string; messages: number; people: number };

export type Sync = {
  contacts: Contact[];
  orders: Order[];
  leads: Lead[];
  at: number; // momentul serverului; clientul îl trimite înapoi ca „since”
  full: boolean;
  ai: boolean; // citirea automată a mesajelor e pornită
  wa: { ready: boolean; connected: boolean };
  today: string;
};

export type Device = {
  id: string;
  name: string;
  created: number;
  used?: number;
  current?: boolean;
};

// 0728 290 270, +40 728…, 0040…, 40728… → 40728290270. Numerele străine se scriu cu prefix.
export function normalizePhone(input: string) {
  let d = String(input || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (/^0\d{9}$/.test(d)) d = "4" + d;
  d = d.replace(/\D/g, "");
  return /^\d{8,15}$/.test(d) ? d : "";
}
export const formatPhone = (p: string) =>
  p.startsWith("40") && p.length === 11
    ? "0" + p.slice(2, 5) + " " + p.slice(5, 8) + " " + p.slice(8)
    : "+" + p;
