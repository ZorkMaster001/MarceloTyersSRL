import type { Metadata } from "next";
import Image from "next/image";
import Footer from "@/components/Footer";
import IntroDone from "@/components/IntroDone";
import { COMPANY, PHONE, PHONE_DISPLAY, abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Confidențialitate și cookie-uri | Marcelo Tyres",
  description: "Ce date primește Marcelo Tyres prin site și WhatsApp, în ce scop, cât timp le păstrează și cum ceri ștergerea lor.",
  alternates: { canonical: abs("/confidentialitate") },
  robots: { index: false, follow: true },
};

// Paragraful despre AI apare doar cât funcția e pornită în panou (aceeași variabilă, citită la build).
const AI = !!process.env.ANTHROPIC_API_KEY;

const SECTIONS: { t: string; p: string[]; list?: string[]; cookie?: true }[] = [
  {
    t: "Ce date primim",
    p: ["Doar ce ne dai tu:"],
    list: [
      "Din cererea de ofertă: numele, telefonul și detaliile despre anvelope.",
      "De pe WhatsApp: numărul, numele de profil și mesajele trimise.",
      "La telefon sau pentru o comandă: adresa de livrare și detaliile comenzii.",
    ],
  },
  {
    t: "De ce le folosim și în ce temei",
    p: [],
    list: [
      "Ca să îți răspundem și să pregătim oferta cerută de tine, apoi să livrăm comanda: pași înainte de contract și executarea lui (art. 6 alin. 1 lit. b GDPR).",
      "Pentru facturi și contabilitate: obligație legală (lit. c).",
      "Ca să ținem evidența discuțiilor și să protejăm site-ul de abuzuri: interesul legitim al firmei (lit. f).",
    ],
  },
  {
    t: "Ce nu facem",
    p: ["Nu vindem datele și nu trimitem reclame fără acordul tău separat. Dacă ai cerut o ofertă, te putem contacta despre acea cerere. Ne poți spune oricând să ne oprim."],
  },
  {
    t: "Cine le mai prelucrează pentru noi",
    p: [
      "Google Cloud păstrează baza de date, în Frankfurt. Vercel găzduiește site-ul. Meta transportă mesajele WhatsApp, după propriile reguli. Unele dintre aceste firme pot prelucra date și în SUA, cu garanțiile prevăzute de GDPR.",
      ...(AI
        ? ["Mesajele primite pe WhatsApp pot fi citite automat de un serviciu de inteligență artificială (Anthropic, SUA), care le sortează și propune un răspuns. Nu îi trimitem numele, iar numerele de telefon și adresele de e-mail din text sunt mascate. Un om verifică și trimite răspunsul. Nicio decizie care te afectează nu se ia automat."]
        : []),
    ],
  },
  {
    t: "Cât timp le păstrăm",
    p: ["Cererile trimise prin formular se șterg automat după 12 luni. Conversațiile și fișa de client se păstrează cât avem o relație cu tine sau până ceri ștergerea. Documentele contabile se păstrează cât cere legea."],
  },
  {
    t: "Cookie-uri și statistici",
    cookie: true,
    p: ["Site-ul public nu salvează cookie-uri și nu te urmărește. De aceea nota de la prima vizită este doar o informare, nu o cerere de acord. Browserul tău reține doar că ai închis nota sau mesajul de întâmpinare, ca să nu le mai vezi. Hărțile de pe site sunt imagini proprii, deci nu contactează niciun serviciu de hărți. Google Maps se deschide doar dacă apeși pe hartă sau pe „Indicații rutiere”, într-o pagină separată, cu regulile Google. Numărăm doar totaluri: câte afișări are o pagină și câte apăsări au butoanele de telefon și WhatsApp, fără să salvăm adresa IP. Dacă ai pornit „Do Not Track” sau „Global Privacy Control” în browser, nu te numărăm deloc."],
  },
  {
    t: "Drepturile tale",
    p: [
      "Poți cere acces la date, corectarea, ștergerea sau restricționarea lor, o copie a lor, și te poți opune folosirii lor. Sună-ne sau scrie-ne pe WhatsApp. Răspundem în cel mult o lună.",
      "Poți depune plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal, pe dataprotection.ro. Datele din cerere sunt necesare doar ca să îți putem răspunde: fără telefon nu te putem contacta.",
    ],
  },
];

export default function Page() {
  return (
    <>
      <IntroDone />
      <main id="continut" className="bg-ink pt-32 pb-20 text-white sm:pt-36">
        <div className="wrap max-w-[820px]">
          <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
            <h1 className="heading text-[clamp(32px,6vw,56px)]">Confidențialitate și <span className="whitespace-nowrap">cookie-uri</span></h1>
            <Image src="/img/brand/scut-date.webp" alt="" priority sizes="(min-width: 640px) 132px, 92px" width={563} height={640} className="h-auto w-[92px] shrink-0 drop-shadow-[0_14px_28px_rgba(0,0,0,.55)] sm:w-[132px]" />
          </div>
          <p className="mt-6 text-[16px] leading-relaxed text-white/70">
            Operatorul datelor: {COMPANY.legal}, CUI {COMPANY.cui}, Reg. Com. {COMPANY.reg}, sediu social {COMPANY.seat}. Telefon și WhatsApp:{" "}
            <a className="whitespace-nowrap text-white underline underline-offset-4" href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a>.
          </p>
          {SECTIONS.map(({ t, p, list, cookie }) => cookie ? (
            <section key={t} className="relative mt-12 overflow-hidden rounded-2xl bg-white/[.04] p-5 ring-1 ring-white/[.08] sm:flex sm:items-center sm:gap-8 sm:p-8">
              <div aria-hidden="true" className="absolute -top-16 -left-10 -z-10 size-64 rounded-full bg-accent/15 blur-3xl" />
              <Image src="/img/brand/cookie.webp" alt="" sizes="(min-width: 640px) 168px, 104px" width={599} height={640} className="h-auto w-[104px] shrink-0 drop-shadow-[0_16px_30px_rgba(0,0,0,.6)] sm:w-[168px]" />
              <div className="mt-4 sm:mt-0">
                <p className="label text-[11px] text-accent">Zero cookie-uri</p>
                <h2 className="mt-2 text-[21px] font-semibold">{t}</h2>
                {p.map((x) => (
                  <p key={x} className="mt-2.5 text-[16px] leading-relaxed text-white/70">{x}</p>
                ))}
              </div>
            </section>
          ) : (
            <section key={t} className="mt-10">
              <h2 className="text-[21px] font-semibold">{t}</h2>
              {p.map((x) => (
                <p key={x} className="mt-2.5 text-[16px] leading-relaxed text-white/70">{x}</p>
              ))}
              {list && (
                <ul className="mt-2.5 grid list-disc gap-2 pl-5 text-[16px] leading-relaxed text-white/70 marker:text-accent">
                  {list.map((x) => <li key={x}>{x}</li>)}
                </ul>
              )}
            </section>
          ))}
          <p className="mt-12 text-[13.5px] text-white/50">Actualizat la 17 decembrie 2026.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
