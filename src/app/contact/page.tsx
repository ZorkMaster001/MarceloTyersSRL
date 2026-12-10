import ServicePage, { pageMetadata } from "@/components/ServicePage";
import { Locations } from "@/components/Sections";

export const metadata = pageMetadata("contact");

export default function Page() {
  return (
    <ServicePage slug="contact">
      <Locations />
    </ServicePage>
  );
}
