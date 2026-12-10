import ServicePage, { pageMetadata } from "@/components/ServicePage";
import Reels from "@/components/Reels";
import { Why } from "@/components/Sections";

export const metadata = pageMetadata("reparatii-anvelope");

export default function Page() {
  return (
    <ServicePage slug="reparatii-anvelope">
      <Why />
      <Reels />
    </ServicePage>
  );
}
