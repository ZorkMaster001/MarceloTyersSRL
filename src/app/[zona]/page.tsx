import { notFound } from "next/navigation";
import ServicePage from "@/components/ServicePage";
import { Stock } from "@/components/Sections";
import { FieldMedia, Zones } from "@/components/Gallery";
import { pageSeo } from "@/lib/metadata";
import { ZONE_PAGES, ZONE_SLUGS } from "@/lib/zone";

/* Paginile pe orașe: /anvelope-otr-bucuresti, /anvelope-otr-targu-mures … (lista e în src/lib/zone.ts). */
export const generateStaticParams = () => ZONE_SLUGS.map((zona) => ({ zona }));

export async function generateMetadata({ params }: PageProps<"/[zona]">) {
  const p = ZONE_PAGES[(await params).zona];
  return p ? pageSeo("/" + p.slug, p.title, p.description) : {};
}

export default async function Page({ params }: PageProps<"/[zona]">) {
  const p = ZONE_PAGES[(await params).zona];
  if (!p) notFound();
  return (
    <ServicePage data={p}>
      <Stock />
      <FieldMedia />
      <Zones />
    </ServicePage>
  );
}
