import type { Metadata } from "next";
import Navbar from "@/app/navbar";
import FooterSection from "@/app/Footersection";
import GlossaryList from "@/app/Glossary/GlossaryList";
import { getPath } from "@/utils/helper";

export const metadata: Metadata = {
  title: "Glossary · FintecConnect",
  description:
    "Key payments, banking, cards, compliance and crypto terms explained: from 3DS and AML to settlement, tokenisation and webhooks.",
};

export default function GlossaryPage() {
  return (
    <div className="bg-white">
      <Navbar />

      <section className="relative overflow-hidden bg-blue-600 px-4 py-20 text-white sm:px-6 md:py-24 lg:px-20 lg:py-28">
        <img
          src={getPath("/continents.png")}
          alt=""
          aria-hidden="true"
          width={1440}
          height={374}
          draggable={false}
          className="pointer-events-none absolute right-0 top-1/2 w-[160%] max-w-none -translate-y-1/2 select-none opacity-40 sm:w-[110%] lg:w-[80%]"
        />
        <div className="relative max-w-[720px]">
          <h1 className="text-[40px] font-bold leading-tight tracking-tight md:text-5xl">Glossary</h1>
          <p className="mt-6 text-base leading-relaxed text-white/90 md:mt-8 md:text-lg">
            Discover the intricacies of payments with our comprehensive glossary. Delve into key terms
            and concepts prevalent in the payment sector. With just a click, unlock insightful
            information and broaden your understanding of the dynamics of the payments landscape.
          </p>
        </div>
      </section>

      <GlossaryList />

      <FooterSection />
    </div>
  );
}
