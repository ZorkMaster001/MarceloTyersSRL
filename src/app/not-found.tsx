import Link from "next/link";
import IntroDone from "@/components/IntroDone";

export const metadata = { title: "Pagina nu a fost găsită | Marcelo Tyres", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main id="continut" className="wrap min-h-svh pt-40 pb-20">
      <IntroDone />
      <p className="label">Eroare 404</p>
      <h1 className="heading mt-4 text-4xl">Pagina nu a fost găsită</h1>
      <p className="lead my-6">Poți continua cu unul dintre serviciile noastre sau poți reveni la prima pagină.</p>
      <nav aria-label="Pagini disponibile" className="grid gap-3 underline">
        <Link href="/servicii">Toate serviciile pentru anvelope</Link>
        <Link href="/service-anvelope-otr">Service anvelope OTR pe teren</Link>
        <Link href="/resapare-anvelope-camion">Reșapare anvelope camion</Link>
        <Link href="/">Prima pagină Marcelo Tyres</Link>
      </nav>
    </main>
  );
}
