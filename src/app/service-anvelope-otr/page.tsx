import ServicePage, { pageMetadata } from "@/components/ServicePage";
import Reels from "@/components/Reels";
import { Why } from "@/components/Sections";

export const metadata = pageMetadata("service-anvelope-otr");

export default function Page() {
  return (
    <ServicePage slug="service-anvelope-otr">
      <Reels />
      <Why />
    </ServicePage>
  );
}
