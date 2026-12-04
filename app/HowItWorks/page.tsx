import Navbar from "@/app/navbar";
import FooterSection from "@/app/Footersection";
import Hero from "@/app/HowItWorks/Hero";
import Phases from "@/app/HowItWorks/Phases";
import TwoWays from "@/app/HowItWorks/TwoWays";
import Journey from "@/app/HowItWorks/Journey";
import NewPartnerSection from "@/app/products/aifraud/newpartnersection";

export default function HowItWorksPage() {
  return (
    <div className="bg-black">
      <Navbar />
      <Hero />
      {/* Phases has id="journey", so the hero's "Follow the journey" button scrolls to it. */}
      <Phases />
      <Journey />
      <TwoWays />
      <NewPartnerSection />
      <FooterSection />
    </div>
  );
}
