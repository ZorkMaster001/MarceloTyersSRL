import ServicePage, { pageMetadata } from "@/components/ServicePage";
import { Stock, Why } from "@/components/Sections";

export const metadata = pageMetadata("anvelope-otr-second-hand");

export default function Page() {
  return (
    <ServicePage slug="anvelope-otr-second-hand">
      <Stock />
      <Why />
    </ServicePage>
  );
}
