"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getPath } from "@/utils/helper";

type Stage = {
  number: string;
  label: string;
  title: string;
  description: string;
  next: string;
  output: string;
  modules: string[];
  /**
   * Screenshot for the white "Output" side, e.g. "/howitworks/journey-01.png" in public/.
   * Leave it empty to keep the space blank.
   */
  image: string;
  imageAlt: string;
};

const STAGES: Stage[] = [
  {
    number: "01",
    label: "Define the product scope",
    title: "Start with the product you want to build.",
    description:
      "Define the institution, legal entity, customer journey, financial activities, funds or asset flows, target jurisdictions and the outcomes the product must deliver.",
    next: "Assemble the foundation",
    output: "A scoped product and operating brief",
    modules: ["Compliance", "Core Banking", "Ledger"],
    image: "/howitworks/journey1.png",
    imageAlt: "Project identity setup screen",
  },
  {
    number: "02",
    label: "Assemble the foundation",
    title: "Assemble the financial capabilities behind the product.",
    description:
      "Choose the modules that fit the blueprint: Core Banking, Real-Time Ledger, Payments, Card Issuing, Wallets-as-a-Service, Treasury, Crypto Payments, Crypto Wallets, Compliance and Key Fraud Monitoring.",
    next: "Design the customer experience",
    output: "A reference configuration and partner map",
    modules: ["Core Banking", "Ledger", "Payments", "Cards", "Wallets", "Treasury", "Compliance"],
    image: "/howitworks/journey2.png", // e.g. "/howitworks/journey-02.png"
    imageAlt: "“What are you building?” product type selection screen",
  },
  {
    number: "03",
    label: "Design the customer experience",
    title: "Build the branded front end your customers will use.",
    description:
      "Shape the white-label web portal, mobile application and reusable UI library around the product journey. Define branding, screens, customer actions, accessibility, notifications and support experiences.",
    next: "Configure the institution and controls",
    output: "A branded customer-channel and UX specification",
    modules: ["White-Label Bank Portal", "Mobile Applications", "UI Library"],
    image: "/howitworks/journey3.png", // e.g. "/howitworks/journey-03.png"
    imageAlt: "Brand colours and typography setup screen",
  },
  {
    number: "04",
    label: "Configure and prepare the institution",
    title: "Turn the design into a controlled platform setup.",
    description:
      "Configure tenant, program, environment, roles, limits, workflows, approvals, provider routing and operational responsibilities. Account onboarding, the post-onboarding survey and the six-step KYB process are readiness gates within this stage—not the product journey itself.",
    next: "Connect the product workflows",
    output: "A configured institution and readiness worklist",
    modules: ["Control Plane", "Compliance", "Connector Hub", "White-Label Portal"],
    image: "", // e.g. "/howitworks/journey-04.png"
    imageAlt: "Workflow builder with KYC and risk assessment steps",
  },
  {
    number: "05",
    label: "Build and integrate the workflows",
    title: "Connect the modules into a working financial product.",
    description:
      "Build the end-to-end journeys across customer channels, accounts, ledger, payments, cards, wallets, treasury and Compliance. Connect approved providers through APIs, events and the Connector Hub, then test the product in a representative sandbox.",
    next: "Validate the complete product",
    output: "A connected product workflow in sandbox",
    modules: ["All selected modules", "APIs", "Events", "Connector Hub"],
    image: "/howitworks/journey5.png",
    imageAlt: "Code editor next to a live mobile app preview",
  },
  {
    number: "06",
    label: "Validate and prepare for launch",
    title: "Prove the product works safely before it carries live responsibility.",
    description:
      "Test customer journeys, permissions, payments, Compliance decisions, fraud signals, ledger postings, reconciliation, provider outages, reversals, security, recovery and the white-label experience. Capture the evidence required for a launch decision.",
    next: "Secure the complete product",
    output: "A launch evidence pack and decision",
    modules: ["Ledger", "Compliance", "Key Payments", "Operations"],
    image: "", // e.g. "/howitworks/journey-06.png"
    imageAlt: "Banking dashboard with multi-currency balances",
  },
  {
    number: "07",
    label: "Secure the product",
    title: "Build security, fraud and control intelligence into every journey.",
    description:
      "Protect identities, roles, data, APIs and financial actions. Configure Key Fraud Monitoring, transaction monitoring, risk rules, behavioural signals, alerts, case workflows, limits, step-up controls, auditability, resilience and recovery. Test the security and fraud controls against realistic failure and abuse scenarios before launch.",
    next: "Launch, operate and improve",
    output: "A security, fraud and control evidence baseline",
    modules: ["Key Fraud Monitoring", "Compliance", "Identity", "Ledger", "Operations"],
    image: "", // e.g. "/howitworks/journey-07.png"
    imageAlt: "Banking dashboard with multi-currency balances",
  },
  {
    number: "08",
    label: "Launch, operate and evolve",
    title: "Move forward with evidence, then keep improving.",
    description:
      "Use the completed product, security and control evidence to prepare the launch decision. After launch, monitor customer and financial activity, investigate cases, reconcile balances, manage provider health, report, review access, maintain Compliance readiness and release controlled improvements.",
    next: "Launch, operate and improve",
    output: "A visible, reviewable and evolving financial product",
    modules: ["Operations", "Compliance", "Ledger", "Treasury", "Key", "Channels"],
    image: "", // e.g. "/howitworks/journey-08.png"
    imageAlt: "Banking dashboard with multi-currency balances",
  },
];

// Shared by every animated part; people who prefer reduced motion see the final state.
const ANIMATED = "transition-all duration-700 ease-out motion-reduce:transition-none";

export default function Journey() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  // Cards that have come into view (each animates once).
  const [shown, setShown] = useState<boolean[]>(() => STAGES.map(() => false));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => Number((entry.target as HTMLElement).dataset.index));
        if (seen.length === 0) return;
        setShown((current) => current.map((value, index) => value || seen.includes(index)));
        seen.forEach((index) => {
          const card = cardRefs.current[index];
          if (card) observer.unobserve(card);
        });
      },
      { threshold: 0.35 }
    );
    cardRefs.current.forEach((card) => card && observer.observe(card));
    return () => observer.disconnect();
  }, []);

  // The card currently lined up at the start. Cards before it fade out, so the previous
  // card doesn't peek in from the left once you've moved on.
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const update = () => {
      const [first, second] = cardRefs.current;
      if (!first || !second) return;
      const step = second.offsetLeft - first.offsetLeft;
      if (step > 0) setCurrent(Math.round(scroller.scrollLeft / step));
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Slides the carousel so the given card lines up where the first one starts.
  const scrollToCard = (index: number) => {
    const scroller = scrollerRef.current;
    const card = cardRefs.current[index];
    if (!scroller || !card) return;
    const padding = parseFloat(getComputedStyle(scroller).paddingLeft) || 0;
    const offset = card.getBoundingClientRect().left - scroller.getBoundingClientRect().left - padding;
    scroller.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="w-full overflow-hidden bg-[#F4F5F9] py-20 text-black md:py-28">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-[30px] font-bold leading-[1.15] tracking-tight sm:text-[40px]">
          Your FintecConnect Journey
        </h2>
        <p className="mt-4 text-[15px] font-medium text-slate-900 md:text-lg">
          Each stage creates an outcome that becomes the starting point for the next.
        </p>
      </div>

      {/* Horizontal carousel: the first card lines up with the page content and the next one peeks in. */}
      <div
        ref={scrollerRef}
        className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto px-[max(16px,calc((100%-1180px)/2))] pb-6 [scroll-padding-inline:max(16px,calc((100%-1180px)/2))] [scrollbar-width:none] md:mt-20 [&::-webkit-scrollbar]:hidden"
        aria-label="Journey stages"
      >
        {STAGES.map((stage, index) => {
          const visible = shown[index];
          const isLast = index === STAGES.length - 1;
          return (
            <article
              key={stage.number}
              ref={(node) => {
                cardRefs.current[index] = node;
              }}
              data-index={index}
              aria-label={`Stage ${stage.number}: ${stage.label}`}
              className={`w-[calc(100vw-64px)] max-w-[1180px] shrink-0 snap-start transition-opacity duration-300 motion-reduce:transition-none ${
                index < current ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <p className="mb-3 text-[44px] font-bold leading-none tracking-tight text-[#4D8DFF] md:text-[52px]">
                {stage.number}
              </p>

              <div className="flex flex-col overflow-hidden rounded-[24px] shadow-[0_10px_40px_rgba(15,23,42,0.06)] lg:min-h-[480px] lg:flex-row">
                {/* 1 · Blue side */}
                <div
                  className={`relative flex flex-col overflow-hidden bg-[#0040DF] px-6 pb-10 pt-9 text-white sm:px-10 sm:pb-9 lg:w-[42%] lg:py-12 ${ANIMATED} ${
                    visible ? "translate-x-0 opacity-100" : "-translate-x-10 opacity-0 motion-reduce:translate-x-0 motion-reduce:opacity-100"
                  }`}
                >
                  <img
                    src={getPath("/continents.png")}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[30%_center] opacity-30"
                  />
                  <div className="relative flex flex-1 flex-col">
                    <p className="text-[13px] font-semibold text-white/90 sm:text-lg md:text-xl">{stage.label}</p>
                    <h3 className="mt-5 text-[22px] font-bold leading-[1.2] tracking-tight sm:mt-8 sm:text-[26px] md:text-[30px] lg:mt-12">
                      {stage.title}
                    </h3>
                    <p className="mt-4 text-[12px] leading-snug text-white/85 sm:mt-6 sm:text-[15px] md:text-base">
                      {stage.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToCard(isLast ? 0 : index + 1)}
                      className="group mt-7 inline-flex items-center gap-3 self-end text-left text-[12px] text-white/90 transition-colors hover:text-white sm:mt-10 sm:gap-4 sm:self-start sm:text-[15px] md:text-[17px] lg:mt-auto lg:pt-10"
                    >
                      Next : {stage.next}
                      <ArrowRight className="h-4 w-6 shrink-0 stroke-[1.5] transition-transform group-hover:translate-x-1 sm:h-5 sm:w-8" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* 2 · Circle arrow, on the seam between the two sides */}
                <div className="relative z-10 h-0 lg:h-auto lg:w-0" aria-hidden="true">
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 lg:left-0 lg:top-1/2">
                    <div
                      className={`grid h-11 w-11 place-items-center rounded-full bg-[#A9CCFF] text-[#0B4BE5] shadow-sm sm:h-14 sm:w-14 md:h-[60px] md:w-[60px] ${ANIMATED} ${
                        visible ? "scale-100 opacity-100 delay-[450ms]" : "scale-50 opacity-0 motion-reduce:scale-100 motion-reduce:opacity-100"
                      }`}
                    >
                      <ArrowRight className="h-5 w-5 rotate-90 stroke-[1.75] sm:h-6 sm:w-6 lg:rotate-0" />
                    </div>
                  </div>
                </div>

                {/* 3 · White "Output" side */}
                <div
                  className={`flex flex-1 flex-col bg-white lg:flex-row ${ANIMATED} ${
                    visible ? "translate-x-0 opacity-100 delay-[800ms]" : "translate-x-10 opacity-0 motion-reduce:translate-x-0 motion-reduce:opacity-100"
                  }`}
                >
                  <div className="flex flex-col px-6 pb-10 pt-10 sm:px-10 sm:pb-8 sm:pt-12 lg:w-[52%] lg:shrink-0 lg:py-12">
                    <p className="text-[20px] font-bold text-[#0040DF] sm:text-2xl md:text-[28px]">Output</p>
                    <p className="mt-5 text-[20px] font-bold leading-[1.2] tracking-tight sm:mt-6 sm:text-[24px] md:text-[28px] lg:mt-10">
                      {stage.output}
                    </p>
                    <p className="mt-8 text-[12px] font-semibold text-[#B5D0FF] sm:mt-10 sm:text-base md:text-lg lg:mt-auto">
                      Relevant Modules
                    </p>
                    <p className="mt-2 text-[13px] font-semibold leading-relaxed text-[#1460F5] sm:mt-3 sm:text-[15px] md:text-base">
                      {stage.modules.map((module, i) => (
                        <React.Fragment key={module}>
                          {/* The spaces around the dot are where the list wraps onto the next line. */}
                          {i > 0 && (
                            <>
                              {" "}
                              <span aria-hidden="true" className="mx-1 text-[#B5D0FF] sm:mx-0 sm:text-current">
                                ·
                              </span>{" "}
                            </>
                          )}
                          <span className="whitespace-nowrap">{module}</span>
                        </React.Fragment>
                      ))}
                    </p>
                  </div>

                  {/* Screenshot slot: set `image` on the stage above. It sits on the right and runs off the card's edge. Hidden on phones. */}
                  <div className="relative hidden min-h-[300px] flex-1 overflow-hidden sm:block lg:min-h-0">
                    {stage.image && (
                      <img
                        src={getPath(stage.image)}
                        alt={stage.imageAlt}
                        loading="lazy"
                        draggable={false}
                        className="absolute left-0 top-1/2 h-auto w-[115%] max-w-none -translate-y-1/2 select-none"
                      />
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
