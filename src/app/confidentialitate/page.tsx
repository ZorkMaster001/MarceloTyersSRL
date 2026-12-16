import type { Metadata } from "next";
import Footer from "@/components/Footer";
import IntroDone from "@/components/IntroDone";
import { LOCATIONS, PHONE, PHONE_DISPLAY, SITE_NAME, abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Confidențialitate | Marcelo Tyres",
  description: "Ce date primește Marcelo Tyres prin site, la ce le folosește și cum ceri ștergerea lor.",
  alternates: { canonical: abs("/confidentialitate") },
  robots: { index: false, follow: true },
};

const SECTIONS: [string, string][] = [
  ["Ce date primim", "Când trimiți cererea de ofertă: numele, telefonul și detaliile despre anvelope pe care le completezi. Când ne scrii pe WhatsApp: numărul, numele de profil și mesajele trimise."],
  ["La ce le folosim", "Ca să îți răspundem la cerere, să pregătim oferta și să ducem la capăt comanda. Nu le vindem și nu le folosim pentru alte reclame."],
  ["Unde sunt păstrate", "Într-o bază de date Google Cloud din Frankfurt, la care are acces doar firma. Site-ul este găzduit de Vercel, iar mesajele WhatsApp trec prin serviciile Meta."],
  ["Cât timp", "Cererile trimise prin formular se șterg automat după 12 luni. Datele clienților se păstrează cât e nevoie pentru comenzi și obligațiile legale."],
  ["Statistici", "Numărăm afișările paginilor și clickurile pe WhatsApp și telefon, fără cookie-uri și fără să salvăm adrese IP."],
  ["Drepturile tale", "Poți cere oricând să vezi, să corectezi sau să ștergi datele tale, ori să nu te mai contactăm. Poți depune și o plângere la ANSPDCP (dataprotection.ro)."],
];

export default function Page() {
  return (
    <>
      <IntroDone />
      <main id="continut" className="bg-ink pt-36 pb-24 text-white">
        <div className="wrap max-w-[820px]">
          <h1 className="h2-display">Confidențialitate</h1>
          <p className="lead mt-5 text-mute">
            {SITE_NAME}, {LOCATIONS[0].street}, {LOCATIONS[0].city}, {LOCATIONS[0].county}. Telefon:{" "}
            <a className="text-white underline underline-offset-4" href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a>
          </p>
          {SECTIONS.map(([t, p]) => (
            <section key={t} className="mt-10">
              <h2 className="text-[21px] font-semibold">{t}</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-white/70">{p}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
