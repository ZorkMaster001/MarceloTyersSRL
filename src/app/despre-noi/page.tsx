import ServicePage, { pageMetadata } from "@/components/ServicePage";
import Trust from "@/components/Trust";
import { Locations, Why } from "@/components/Sections";

export const metadata = pageMetadata("despre-noi");

export default function Page() {
  return (
    <ServicePage slug="despre-noi">
      <Trust />
      <Why />
      <Locations />
    </ServicePage>
  );
}
