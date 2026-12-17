import ServicePage, { pageMetadata } from "@/components/ServicePage";
import { Locations } from "@/components/Sections";
import { Zones } from "@/components/Gallery";

export const metadata = pageMetadata("contact");

export default function Page() {
  return (
    <ServicePage slug="contact">
      <Locations />
      <Zones />
    </ServicePage>
  );
}
