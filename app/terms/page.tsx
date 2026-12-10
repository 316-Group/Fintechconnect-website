// app/terms/page.tsx
import type { Metadata } from "next";

import Navbar from "@/app/navbar";
import FooterSection from "@/app/Footersection";
import AnimatedContinents from "@/app/AnimatedContinents";
import TermsNav from "@/app/terms/TermsNav";
import { EFFECTIVE_DATE, TERMS_SECTIONS, TERMS_VERSION } from "@/app/terms/sections";

export const metadata: Metadata = {
  title: "Terms of Service · FintecConnect",
  description:
    "The terms that govern access to and use of FintecConnect, the modular financial-technology platform by 316 Group.",
};

export default function TermsOfServicePage() {
  return (
    <div className="bg-white">
      <Navbar />

      <header className="relative overflow-hidden bg-blue-600 px-4 py-20 text-center text-white sm:px-6 md:py-24">
        <AnimatedContinents className="absolute left-1/2 top-1/2 w-[220%] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-30 sm:w-[140%] lg:w-full" />
        <div className="relative mx-auto max-w-4xl">
          <p className="text-xl font-medium text-white/75 md:text-2xl">Terms of Service</p>
          <h1 className="mt-4 text-3xl font-bold uppercase tracking-tight sm:text-4xl md:text-5xl">
            FintecConnect Terms of Service
          </h1>
          <p className="mt-6 text-base font-medium text-white/75 md:text-xl">
            Effective Date: <time>{EFFECTIVE_DATE}</time>
          </p>
        </div>
      </header>

      {/* Left edge lines up with the navbar logo (pl-6 / lg:pl-20); a wider margin on the right. */}
      <div className="px-6 py-12 md:py-16 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16 lg:pl-20 lg:pr-40">
        <aside className="mb-10 lg:sticky lg:top-24 lg:mb-0 lg:self-start">
          <TermsNav items={TERMS_SECTIONS.map(({ id, nav }) => ({ id, label: nav }))} />
        </aside>

        <article
          className="max-w-[820px] text-base leading-7 text-slate-800 md:text-[17px] md:leading-8
            [&_a]:text-blue-600 [&_a]:underline-offset-2 [&_a:hover]:underline
            [&_p+ol]:mt-4 [&_p+p]:mt-4 [&_p+ul]:mt-2 [&_ul+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul_li]:mt-2"
        >
          {TERMS_SECTIONS.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              tabIndex={-1}
              aria-labelledby={`${section.id}-title`}
              className={`scroll-mt-24 outline-none ${index ? "mt-12" : ""}`}
            >
              <h2 id={`${section.id}-title`} className="mb-5 text-lg font-bold text-slate-900 md:text-xl">
                {section.title}
              </h2>
              {section.body}
            </section>
          ))}
          <p className="mt-12 border-t border-slate-200 pt-6 text-sm text-slate-500">Version {TERMS_VERSION}</p>
        </article>
      </div>

      <FooterSection />
    </div>
  );
}
