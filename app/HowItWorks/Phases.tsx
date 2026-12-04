"use client";

import React, { useEffect, useRef, useState } from "react";
import { getPath } from "@/utils/helper";

const PHASES = [
  {
    number: "01",
    title: "Design the product",
    description:
      "Define the product, build the experience and operating model, then secure, launch and run it with control.",
    image: "/howitworks/phase1img.png",
    alt: "Brand & Style settings next to a live preview of the branded banking app",
    width: 757,
    height: 679,
  },
  {
    number: "02",
    title: "Build the product",
    description:
      "Configure the institution, complete readiness gates and connect financial workflows.",
    image: "/howitworks/phase2img.png",
    alt: "Institution Config panel with readiness gates and payment, risk and settlement workflows",
    width: 868,
    height: 607,
  },
  {
    number: "03",
    title: "Secure, launch & operate",
    description:
      "Secure the complete product, prepare the launch decision and improve it in operation.",
    image: "/howitworks/phase3img.png",
    alt: "Security and launch gate status with live operations uptime and multi-currency balances",
    width: 852,
    height: 578,
  },
];

export default function Phases() {
  const [visible, setVisible] = useState(false);
  // The highlighted card follows the pointer (or keyboard focus); Phase 01 starts highlighted.
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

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

  const fadeIn = `transition-all duration-700 ease-out ${
    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
  }`;

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="w-full scroll-mt-20 bg-white px-4 py-20 text-black sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className={`text-[32px] font-bold leading-[1.15] tracking-tight sm:text-[40px] ${fadeIn}`}>
            Three phases. One clear path.
          </h2>
          <p
            className={`mx-auto mt-5 max-w-[620px] text-[15px] leading-relaxed text-slate-800 md:text-lg ${fadeIn}`}
            style={{ transitionDelay: "100ms" }}
          >
            Define the product, build the experience and operating model, then secure, launch and
            run it with control.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 md:mt-20 lg:grid-cols-3 lg:gap-3">
          {PHASES.map((phase, index) => {
            const isActive = index === active;
            return (
              // The wrapper fades in (staggered); the card's own colours change instantly on hover.
              <div
                key={phase.number}
                className={`flex ${fadeIn}`}
                style={{ transitionDelay: `${200 + index * 120}ms` }}
              >
                <article
                  tabIndex={0}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  className={`flex w-full flex-col overflow-hidden rounded-2xl border p-6 outline-none transition-colors duration-300 md:p-7 ${
                    isActive
                      ? "border-[#2F5BFF] bg-[#F3F5FB]"
                      : "border-transparent bg-[#F4F4F4]"
                  }`}
                >
                  <h3 className="text-lg font-semibold text-black md:text-xl">
                    Phase {phase.number} <span className="font-semibold">|</span> {phase.title}
                  </h3>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed text-slate-800 md:text-base">
                    {phase.description}
                  </p>

                  <div className="mt-8 flex flex-1 items-center justify-center pb-2">
                    <img
                      src={getPath(phase.image)}
                      alt={phase.alt}
                      width={phase.width}
                      height={phase.height}
                      loading="lazy"
                      draggable={false}
                      className="block h-auto w-full max-w-[420px] select-none lg:max-w-none"
                    />
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
