import ServicePage, { pageMetadata } from "@/components/ServicePage";
import { Retread } from "@/components/Sections";

export const metadata = pageMetadata("resapare-anvelope-camion");

export default function Page() {
  return (
    <ServicePage slug="resapare-anvelope-camion">
      <Retread />
    </ServicePage>
  );
}
