import ServicePage, { pageMetadata } from "@/components/ServicePage";
import { FieldMedia, Zones } from "@/components/Gallery";
import { Locations } from "@/components/Sections";

export const metadata = pageMetadata("livrare-anvelope-romania");

export default function Page() {
  return (
    <ServicePage slug="livrare-anvelope-romania">
      <Zones judete />
      <FieldMedia />
      <Locations />
    </ServicePage>
  );
}
