"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getPath } from "@/utils/helper";

const METHODS = [
  {
    eyebrow: "Build method 01",
    title: "Code-first",
    description:
      "Use APIs, events, SDKs and the developer ecosystem to build a tailored product experience and connect the modules into your own technology stack.",
    image: "/howitworks/codefirst.png",
    alt: "SwiftUI source for a balance card component, with its framework and dependencies",
    width: 1128,
    height: 1028,
  },
  {
    eyebrow: "Build method 02",
    title: "Low-code",
    description:
      "Use guided configuration, reusable workflows and platform controls to assemble and iterate the product with less custom code where the use case allows.",
    image: "/howitworks/lowcode.png",
    alt: "Workflow builder: KYC trigger, risk assessment branch, account provisioning, card issuance and compliance escalation",
    width: 1164,
    height: 1042,
  },
];

export default function TwoWays() {
  const [visible, setVisible] = useState(false);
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

  const fadeIn = `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible
      ? "opacity-100 translate-y-0"
      : "opacity-0 translate-y-6 motion-reduce:opacity-100 motion-reduce:translate-y-0"
  }`;

  return (
    <section ref={sectionRef} className="w-full bg-white px-6 pb-20 pt-8 text-black md:pb-28 md:pt-12 lg:px-20">
      <div className="w-full">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className={`text-[30px] font-bold leading-[1.15] tracking-tight sm:text-[40px] ${fadeIn}`}>
            Two ways to build on FintecConnect.
          </h2>
          <p
            className={`mx-auto mt-6 max-w-[640px] text-[15px] leading-relaxed text-slate-800 md:mt-8 md:text-lg ${fadeIn}`}
            style={{ transitionDelay: "100ms" }}
          >
            Choose the delivery approach that fits your team, product complexity and preferred
            balance between custom code and guided configuration.
          </p>
          <div
            className={`mt-8 flex flex-wrap items-center justify-center gap-3 md:mt-10 ${fadeIn}`}
            style={{ transitionDelay: "200ms" }}
          >
            <Link
              href="/signup"
              className="inline-flex h-12 items-center rounded-full bg-[#0040DF] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#1a55f0] active:scale-[0.97]"
            >
              Get Started
            </Link>
            <Link
              href="/book-demo"
              className="inline-flex h-12 items-center rounded-full border border-[#0040DF]/40 bg-white px-7 text-[15px] font-semibold text-[#0040DF] transition-colors hover:border-[#0040DF] hover:bg-[#F3F6FF] active:scale-[0.97]"
            >
              Book Demo
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-14 grid grid-cols-1 gap-4 md:mt-20 lg:max-w-6xl lg:grid-cols-2 lg:gap-5">
          {METHODS.map((method, index) => (
            <article
              key={method.title}
              className={`flex flex-col rounded-2xl bg-[#F4F4F6] p-5 sm:p-6 lg:p-8 ${fadeIn}`}
              style={{ transitionDelay: `${300 + index * 150}ms` }}
            >
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-800">
                {method.eyebrow}
              </p>
              <h3 className="mt-6 text-[36px] font-bold leading-none tracking-tight text-[#0040DF] md:mt-8 md:text-[48px]">
                {method.title}
              </h3>
              <p className="mt-8 max-w-xl text-[15px] leading-relaxed text-slate-800 md:mt-10 md:text-lg">
                {method.description}
              </p>

              <div className="mt-8 overflow-hidden rounded-xl bg-white md:mt-10">
                <img
                  src={getPath(method.image)}
                  alt={method.alt}
                  width={method.width}
                  height={method.height}
                  loading="lazy"
                  draggable={false}
                  className="block h-auto w-full select-none"
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
