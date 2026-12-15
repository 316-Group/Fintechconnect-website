"use client";

import React, { useState } from 'react';
import { getPath } from "@/utils/helper";

/*
 * "Customer Stories": the testimonial cards shown on the home page and on every product and solutions
 * page. Those pages' own hoversection.tsx files point here, so this is the one place to change them.
 */

interface CardData {
  company: string;
  logo: string;
  /** Tailwind height for the logo, so wide and compact logos look a similar size. */
  logoClass: string;
  title: string;
  description: string;
  author: string;
  role: string;
  bgImage: string;
}

const cards: CardData[] = [
  {
    company: "Sprive",
    logo: getPath("/testimonials/sprive.png"),
    logoClass: "h-9 md:h-11",
    title: "We connected new providers without disrupting the product roadmap",
    description:
      "The connector approach helped us add provider capabilities without redesigning the entire customer journey each time. Our teams had better visibility into provider requirements, statuses and exceptions, which made new integrations easier to plan and manage.",
    author: "Lucas Ferreira",
    role: "Head of Engineering",
    bgImage: getPath("/cards/insurancecompanies.png"),
  },
  {
    company: "Lemonade",
    logo: getPath("/testimonials/lemonade.png"),
    logoClass: "h-8 md:h-10",
    title: "We expanded our insurance proposition at a faster pace",
    description:
      "FintecConnect provided reusable building blocks for payments, wallets, onboarding, compliance and fraud monitoring. This allowed us to introduce new policyholder features more quickly without rebuilding the underlying financial workflows each time.",
    author: "Priyanka Rao",
    role: "Head of Product",
    bgImage: getPath("/cards/crypto.png"),
  },
  {
    company: "316 money",
    logo: getPath("/testimonials/316-money.png"),
    logoClass: "h-8 md:h-10",
    title: "FintecConnect’s modules has helped us increase our release cycles.",
    description:
      "Our product team can now move from an approved idea to a structured implementation path much more quickly. The combination of configurable templates, modular services and pre-integrated connectors has reduced the amount of repetitive engineering required for each new feature.",
    author: "Vianney C.M",
    role: "Head of Product",
    bgImage: getPath("/cards/digitalwallet.png"),
  },
  {
    company: "Ecology Building Society",
    logo: getPath("/testimonials/ecology-building-society.png"),
    logoClass: "h-8 md:h-10",
    title: "We kept fraud controls aligned with new features",
    description:
      "As our product evolved, we needed fraud reviews to evolve with it. FintecConnect helped us bring monitoring rules, investigation queues and approval steps into feature planning, so our risk team could assess new customer journeys alongside engineering rather than after development was complete.",
    author: "Oliver Bennett",
    role: "Head of Risk and Compliance",
    bgImage: getPath("/cards/web3.png"),
  },
  {
    company: "Tandem",
    logo: getPath("/testimonials/tandem.png"),
    logoClass: "h-7 md:h-9",
    title: "We scaled global operations seamlessly",
    description:
      "FintecConnect gave us a clearer way to coordinate multi-currency payouts, connect domestic payment rails and manage cross-border workflows without creating a separate operational process for every market. Our team can now see the movement of funds, provider statuses and exceptions in one structured environment.",
    author: "Aisha Kamara",
    role: "Chief Operating Officer",
    bgImage: getPath("/cards/digitalwallet.png"),
  },
];

export default function HoverSection() {
  // The open card: hovering, tapping or tabbing to a card opens it. Starts on the first.
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <section className="w-full bg-[#fcfcfd] py-20 px-6 md:px-12 flex flex-col md:items-center overflow-hidden">

      {/* HEADER BLOCK */}
      <div className="md:text-center mb-16 max-w-3xl">
        <span className="text-sm font-bold text-blue-600 uppercase tracking-wider block mb-3">
          Customer Stories
        </span>
        <h2 className="text-3xl pl-0 md:text-4.5xl font-bold text-slate-900 tracking-tight leading-[1.2]">
          Hear from Founders <><br /></> Who’ve Launched with FintecConnect
        </h2>
      </div>

      {/* ACCORDION CARDS CONTAINER */}
      <div className="w-full max-w-full pl-0 md:pl-8 h-[900px] md:h-[540px] flex flex-col md:flex-row gap-3 md:gap-4">
        {cards.map((card, idx) => {
          const isActive = activeIndex === idx;

          return (
            <div
              key={card.company}
              tabIndex={0}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              className={`relative h-full min-h-0 min-w-0 rounded-2xl overflow-hidden bg-black cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]
                ${isActive ? 'flex-[7] md:flex-[5.5]' : 'flex-[1]'}`}
            >

              {/* Card background artwork, dimmed so the text stays readable */}
              <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                <img
                  src={card.bgImage}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-60 mix-blend-screen scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/30 z-10" />
              </div>

              {/* CARD CONTENT: logo at the top, headline in the middle, quote and name at the bottom */}
              <div
                className={`absolute inset-0 z-20 p-7 md:p-12 flex flex-col justify-between gap-5 transition-all duration-500 ${
                  isActive ? 'opacity-100 translate-x-0 delay-200' : 'opacity-0 -translate-x-4 pointer-events-none'
                }`}
              >
                <img
                  src={card.logo}
                  alt={card.company}
                  className={`${card.logoClass} w-auto max-w-[70%] self-start object-contain object-left`}
                />

                <h3 className="text-[#B4B6BC] text-2xl md:text-[34px] font-bold tracking-tight leading-tight max-w-2xl">
                  {card.title}
                </h3>

                <div>
                  <p className="text-white text-sm md:text-base font-light max-w-2xl leading-relaxed mb-6 md:mb-8">
                    {card.description}
                  </p>
                  <p className="text-white text-sm md:text-lg">
                    <span className="font-bold">{card.author},</span>{" "}
                    <span className="font-light">{card.role}</span>
                  </p>
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </section>
  );
}
