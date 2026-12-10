import type { Metadata } from "next";
import Header from "@/components/Header";
import Preloader from "@/components/Preloader";
import HeroIntro from "@/components/HeroIntro";
import Reels from "@/components/Reels";
import Offer from "@/components/Offer";
import Footer from "@/components/Footer";
import ContactFab from "@/components/ContactFab";
import Faq from "@/components/Faq";
import Trust from "@/components/Trust";
import { Locations, Marquee, Range, Retread, Services, Stock, Why } from "@/components/Sections";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Preloader />
      <Header />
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
        <Faq />
        <Offer />
      </main>
      <Footer />
      <ContactFab />
    </>
  );
}
