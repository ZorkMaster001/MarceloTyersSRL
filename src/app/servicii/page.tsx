import ServicePage, { pageMetadata } from "@/components/ServicePage";
import { Marquee, Services, Why } from "@/components/Sections";

export const metadata = pageMetadata("servicii");

export default function Page() {
  return (
    <ServicePage slug="servicii">
      <Services />
      <Marquee />
      <Why />
    </ServicePage>
  );
}
