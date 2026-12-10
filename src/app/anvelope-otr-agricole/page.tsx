import ServicePage, { pageMetadata } from "@/components/ServicePage";
import { Range, Stock } from "@/components/Sections";

export const metadata = pageMetadata("anvelope-otr-agricole");

export default function Page() {
  return (
    <ServicePage slug="anvelope-otr-agricole">
      <Range />
      <Stock />
    </ServicePage>
  );
}
