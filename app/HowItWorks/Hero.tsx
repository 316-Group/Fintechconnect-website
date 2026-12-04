"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPath } from "@/utils/helper";

export default function Hero() {
  const [visible, setVisible] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const fadeIn = `transition-all duration-700 ease-out ${
    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
  }`;

  return (
    <section ref={heroRef} className="relative w-full overflow-hidden bg-black text-white">
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 pt-24 text-center md:pt-32">
        <p className={`text-lg font-semibold text-[#1a6dff] md:text-xl ${fadeIn}`}>
          How it works
        </p>

        <h1
          className={`mt-6 text-[34px] font-bold leading-[1.15] tracking-tight sm:text-[40px] ${fadeIn}`}
          style={{ transitionDelay: "100ms" }}
        >
          A clear path from idea
          <br className="hidden sm:block" />{" "}
          to operation
        </h1>

        <p
          className={`mt-8 max-w-[580px] text-[15px] leading-relaxed text-white/85 md:text-base ${fadeIn}`}
          style={{ transitionDelay: "200ms" }}
        >
          FintecConnect helps institutions move from a defined financial-product idea to a
          validated, operable service through one structured path.
        </p>

        <div
          className={`mt-10 flex flex-wrap items-center justify-center gap-3 ${fadeIn}`}
          style={{ transitionDelay: "300ms" }}
        >
          <a
            href="#journey"
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[4px] bg-[#0040DF] px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1a55f0] active:scale-[0.97] md:h-[30px]"
          >
            Follow the journey
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </a>
          <Link
            href="/book-demo"
            className="inline-flex h-[30px] items-center rounded-[4px] border border-white/25 bg-black px-4 text-[10px] font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/5 active:scale-[0.97]"
          >
            Book Consultation
          </Link>
        </div>
      </div>

      {/* Dotted world map along the bottom of the hero */}
      <div
        className={`relative mx-auto mt-14 w-full max-w-[1440px] transition-opacity duration-1000 ease-out md:mt-16 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        style={{ transitionDelay: "400ms" }}
      >
        <img
          src={getPath("/continents.png")}
          alt=""
          aria-hidden="true"
          width={1440}
          height={374}
          className="block h-auto w-full select-none"
          draggable={false}
        />
      </div>
    </section>
  );
}
