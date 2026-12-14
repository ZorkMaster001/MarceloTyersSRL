export const stages = ["Nou", "Ofertat", "Confirmat", "În livrare", "Livrat"];
export type Contact = {
  phone: string;
  name: string;
  lastin: number;
  stage: string;
  note: string;
  updated: number;
  last: string;
  waiting: number;
};
export type Message = {
  id: string;
  phone: string;
  body: string;
  at: number;
  outgoing: number;
  state: string;
};
export type Snapshot = {
  contacts: Contact[];
  traffic: { day: string; path: string; event: string; n: number }[];
  ready: boolean;
  connected: boolean;
  received: number;
  today: string;
  origin: string;
};
