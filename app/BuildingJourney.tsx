"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getPath } from "@/utils/helper";

/*
 * Home page "How it works": the three stages of building on FintecConnect. Laid out like the
 * How It Works page's "Connect the product to its ecosystem" section: stages on the left,
 * the selected stage's picture, summary and topics on the right.
 */

type Step = {
  id: string;
  title: string;
  description: string;
  chips: string[];
  image: string;
  imageAlt: string;
};

const STEPS: Step[] = [
  {
    id: "design",
    title: "Design your financial product",
    description:
      "Define what you want to offer, who it serves and where it will operate. Then select the FintecConnect modules that support your product.",
    chips: ["Module selection", "Target markets", "Provider dependencies"],
    image: getPath("/frontend.png"),
    imageAlt: "A branded banking dashboard and mobile app showing account balances and recent transactions",
  },
  {
    id: "build",
    title: "Build and connect your experience",
    description:
      "Build the branded web or mobile experience your customers will use. Connect your selected modules and providers, configure product rules and bring financial workflows together using a code-first or low-code approach.",
    chips: ["White-label channels", "Code-first", "Low code", "APIs & connectors"],
    image: getPath("/frontend.png"),
    imageAlt: "A branded banking dashboard and mobile app showing account balances and recent transactions",
  },
  {
    id: "operate",
    title: "Secure, launch and operate",
    description:
      "Build security, AI Fraud Monitoring and AML Compliance workflows into your product. Validate customer journeys, financial activity and operational controls before preparing for launch, then monitor, reconcile and improve the service as it evolves.",
    chips: ["Reconciliation", "AML Compliance", "AI Fraud Monitoring"],
    image: getPath("/frontend.png"),
    imageAlt: "A branded banking dashboard and mobile app showing account balances and recent transactions",
  },
];

export default function BuildingJourney() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const step = STEPS[active];

  // Fade the section in the first time it scrolls into view.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Arrow keys move between the stages, as in a standard tab list.
  const onTabKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const delta = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = (active + delta + STEPS.length) % STEPS.length;
    setActive(next);
    document.getElementById(`journey-tab-${STEPS[next].id}`)?.focus();
  };

  const fadeIn = `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 motion-reduce:opacity-100 motion-reduce:translate-y-0"
  }`;

  return (
    <section ref={sectionRef} className="w-full bg-white px-6 py-20 text-slate-900 md:py-28 lg:px-20">
      <div className="mx-auto w-full max-w-[1640px]">
        <div className={`grid gap-6 lg:grid-cols-2 lg:gap-16 ${fadeIn}`}>
          <div>
            <p className="text-sm font-medium text-slate-700">How it works</p>
            <h2 className="mt-4 max-w-xl text-[30px] font-bold leading-[1.15] tracking-tight sm:text-[40px]">
              A clear path to building your <span className="text-[#0040DF]">financial product</span>
            </h2>
          </div>
          <p className="max-w-lg text-[15px] leading-relaxed text-slate-800 md:text-lg lg:self-end lg:justify-self-end">
            Turn your product idea into a connected financial experience with FintecConnect. Choose your modules, build
            your customer channels and prepare for controlled operation through one structured journey.
          </p>
        </div>

        <div
          className={`mt-12 grid overflow-hidden rounded-2xl lg:mt-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] ${fadeIn}`}
          style={{ transitionDelay: "150ms" }}
        >
          {/* Left: the stages */}
          <div className="flex flex-col bg-[#F3F7FD] px-6 py-8 sm:px-10 lg:py-10">
            <h3 className="text-xl font-semibold md:text-[22px]">Your building journey</h3>
            <p className="mt-2 max-w-md text-sm text-slate-600">
              Explore how to build on FintecConnect, from product design to launch readiness.
            </p>

            <div role="tablist" aria-label="Building journey stages" aria-orientation="vertical" className="mt-8 space-y-2 lg:mt-16">
              {STEPS.map((item, index) => {
                const selected = index === active;
                return (
                  <button
                    key={item.id}
                    id={`journey-tab-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="journey-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(index)}
                    onKeyDown={onTabKey}
                    className={`relative block w-full rounded-lg px-5 py-4 text-left text-[15px] font-medium transition-colors md:text-base ${
                      selected ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.06)]" : "text-slate-800 hover:bg-white/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-3 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-[#0040DF] transition-opacity sm:-left-4 ${
                        selected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {item.title}
                  </button>
                );
              })}
            </div>

            <div className="mt-10 flex flex-wrap gap-3 lg:mt-auto lg:pt-16">
              <Link
                href="/HowItWorks/"
                className="rounded-md bg-[#0040DF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0034B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0040DF]"
              >
                See how it works
              </Link>
              <Link
                href="/book-demo/"
                className="rounded-md border border-[#9DB8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0040DF] transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0040DF]"
              >
                Book demo
              </Link>
            </div>
          </div>

          {/* Right: the selected stage */}
          <div
            id="journey-panel"
            role="tabpanel"
            aria-labelledby={`journey-tab-${step.id}`}
            className="flex flex-col bg-[#F5F1EA] px-6 py-8 sm:px-10 lg:py-10"
          >
            <div key={step.id} className="bj-fade flex flex-1 flex-col">
              <img
                src={step.image}
                alt={step.imageAlt}
                loading="lazy"
                decoding="async"
                className="mx-auto w-full max-w-[460px] lg:max-w-[min(460px,75%)]"
              />
              <div className="mt-8 lg:mt-auto lg:pt-10">
                <p className="text-[15px] leading-relaxed text-slate-900 md:text-[17px]">{step.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {step.chips.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-full border border-[#9DB8F0] bg-white/50 px-3.5 py-1.5 text-xs font-medium text-[#0040DF]"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .bj-fade { animation: bj-fade 0.5s ease-out both; }
        @keyframes bj-fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .bj-fade { animation: none; } }
      `}</style>
    </section>
  );
}
