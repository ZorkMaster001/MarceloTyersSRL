import { HOME_SEO } from "@/lib/pages";
import { pageSeo } from "@/lib/metadata";
import Preloader from "@/components/Preloader";
import HeroIntro from "@/components/HeroIntro";
import Reels from "@/components/Reels";
import Offer from "@/components/Offer";
import Footer from "@/components/Footer";
import ContactFab from "@/components/ContactFab";
import Faq from "@/components/Faq";
import Trust from "@/components/Trust";
import { Zones } from "@/components/Gallery";
import { Locations, Marquee, Range, Retread, Services, Stock, Why } from "@/components/Sections";

export const metadata = pageSeo("/", HOME_SEO.title, HOME_SEO.description);

export default function Home() {
  return (
    <>
      <Preloader />
      <HeroIntro />
      <main id="continut">
        <Range />
        <Marquee />
        <Services />
        <Trust />
        <Retread />
        <Reels />
        <Stock />
        <Why />
        <Locations />
        <Zones />
        <Faq />
        <Offer />
      </main>
      <Footer />
      <ContactFab />
    </>
  );
}
