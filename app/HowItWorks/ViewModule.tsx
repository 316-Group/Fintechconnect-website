"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AppWindow,
  ArrowLeftRight,
  ArrowUpRight,
  Bitcoin,
  Blocks,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coins,
  CreditCard,
  Database,
  Globe,
  IdCard,
  Landmark,
  Layers,
  Paintbrush,
  Palette,
  Rocket,
  ScanFace,
  Send,
  ShieldCheck,
  Smartphone,
  Store,
  SunMoon,
  Umbrella,
  Users,
  Wallet,
  WalletCards,
  Zap,
  type LucideIcon,
} from "lucide-react";

type Module = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

type Category = {
  /** Tab name: the same groups as the navbar's Products and Solutions menus. */
  name: string;
  /** Small label on each card: the role the module plays in the product. */
  role: string;
  menu: "Products" | "Solutions";
  modules: Module[];
};

const CATEGORIES: Category[] = [
  {
    name: "Core Infrastructure",
    role: "Financial foundation",
    menu: "Products",
    modules: [
      { title: "Core Banking Engine", icon: Blocks, href: "/products/corebanking", description: "Core account and institutional banking capabilities for the product foundation." },
      { title: "Real-Time Ledger", icon: Database, href: "/products/realtimeledger", description: "Represent balances, postings and financial effects with traceability." },
      { title: "Treasury Management", icon: Landmark, href: "/products/treasury", description: "Bring treasury activities and controls into the product operating model." },
    ],
  },
  {
    name: "Payments & Cards",
    role: "Money & Assets",
    menu: "Products",
    modules: [
      { title: "Wallet-as-a-Service", icon: Layers, href: "/products/wallet", description: "Support wallet propositions and related customer and operational journeys." },
      { title: "Card Issuing", icon: CreditCard, href: "/products/cards", description: "Include card products and the operational flows around them." },
      { title: "Crypto Payments", icon: Bitcoin, href: "/products/cryptopayments", description: "Include crypto payment flows where they fit the institution's proposition." },
    ],
  },
  {
    name: "Compliance & Security",
    role: "Compliance & Security",
    menu: "Products",
    modules: [
      { title: "KYC / KYB Tools", icon: IdCard, href: "/products/kyc", description: "Support identity, business verification and readiness workflows within the institution build." },
      { title: "AML Compliance", icon: ShieldCheck, href: "/products/aml", description: "Support jurisdiction-aware AML workflows, evidence, monitoring and accountable review." },
      { title: "AI Fraud Monitoring", icon: ScanFace, href: "/products/aifraud", description: "Configure AI-assisted signals, rules, alerts and cases as part of product security." },
    ],
  },
  {
    name: "Client-Facing Products",
    role: "Channels & Experience",
    menu: "Products",
    modules: [
      { title: "White-Label Bank Portal", icon: AppWindow, href: "/white-label", description: "Shape a branded web channel for the institution's customer journeys." },
      { title: "Mobile Applications", icon: Smartphone, href: "/products/mobile-app", description: "Extend selected product journeys into mobile customer experiences." },
      { title: "Crypto Wallets", icon: Coins, href: "/products/crypto-wallets", description: "Consider crypto wallet capabilities with appropriate control boundaries." },
    ],
  },
  {
    name: "Pre-Built UI Library",
    role: "Design system",
    menu: "Products",
    modules: [
      { title: "Design Tokens", icon: Palette, href: "/products/design-tokens", description: "Keep colour, type and spacing consistent across every channel from one set of tokens." },
      { title: "Theme Builder", icon: Paintbrush, href: "/products/theme-builder", description: "Create and preview branded themes before applying them to your apps and portals." },
      { title: "Dark & Light Modes", icon: SunMoon, href: "/products/dark-light-modes", description: "Offer dark and light appearances that follow each user's preference." },
    ],
  },
  {
    name: "Traditional Finance",
    role: "Traditional Finance",
    menu: "Solutions",
    modules: [
      { title: "For Banks", icon: Building2, href: "/solutions/for-banks", description: "Modernise or launch retail and business banking on a configurable core." },
      { title: "For Credit Unions", icon: Users, href: "/solutions/credit-unions", description: "Give members modern digital banking while keeping cooperative values and controls." },
      { title: "For Insurance Companies", icon: Umbrella, href: "/solutions/insurance-companies", description: "Add payments, wallets and payouts to policy and claims journeys." },
    ],
  },
  {
    name: "Digital Finance",
    role: "Digital Finance",
    menu: "Solutions",
    modules: [
      { title: "Fintech Startups", icon: Rocket, href: "/solutions/fintech-startups/", description: "Launch a financial product quickly on ready-made, configurable building blocks." },
      { title: "Neobanks & Challenger Banks", icon: Zap, href: "/solutions/neobanks", description: "Build a mobile-first bank with accounts, cards and payments from one platform." },
    ],
  },
  {
    name: "Payments",
    role: "Payments",
    menu: "Solutions",
    modules: [
      { title: "Payment Service Providers (PSPs)", icon: Store, href: "/solutions/payment-service-providers", description: "Orchestrate acceptance, payouts and settlement across rails and currencies." },
      { title: "Money Transfer", icon: Send, href: "/solutions/money-transfer", description: "Move money across borders with FX, compliance checks and real-time tracking." },
      { title: "Digital Wallets", icon: Wallet, href: "/solutions/digital-wallets", description: "Offer stored value, transfers and payments in a branded wallet experience." },
    ],
  },
  {
    name: "Crypto & Web3",
    role: "Crypto & Web3",
    menu: "Solutions",
    modules: [
      { title: "For Crypto & Web3 Banks", icon: Globe, href: "/solutions/crypto-web3", description: "Combine fiat accounts and digital assets with the controls regulators expect." },
      { title: "Crypto Cards & Wallets", icon: WalletCards, href: "/solutions/crypto-cards-wallets", description: "Let customers spend and manage digital assets through cards and wallets." },
      { title: "Crypto Exchanges", icon: ArrowLeftRight, href: "/solutions/crypto-exchanges", description: "Connect fiat on- and off-ramps, custody and compliance around trading." },
    ],
  },
];

const ALL = "All";
const TABS = [ALL, ...CATEGORIES.map((c) => c.name)];
/** Cards shown before "View more" (6 on phones, where the grid is one column). */
const COLLAPSED = 12;
const COLLAPSED_PHONE = 6;

type Card = Module & { role: string };

function cardsFor(tab: string): Card[] {
  return CATEGORIES.filter((c) => tab === ALL || c.name === tab).flatMap((c) =>
    c.modules.map((m) => ({ ...m, role: c.role }))
  );
}

export default function ViewModule() {
  const [tab, setTab] = useState(ALL);
  const [expanded, setExpanded] = useState(false);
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

  // The tab row scrolls sideways when it doesn't fit; arrows appear on whichever side has more.
  const tabsRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const strip = tabsRef.current;
    if (!strip) return;
    const update = () => {
      const left = strip.scrollLeft > 1;
      const right = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
      setEdges((current) => (current.left === left && current.right === right ? current : { left, right }));
    };
    update();
    strip.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    return () => {
      strip.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);
  const pageTabs = (side: "left" | "right") => {
    const strip = tabsRef.current;
    if (strip) strip.scrollBy({ left: (side === "left" ? -1 : 1) * strip.clientWidth * 0.6, behavior: "smooth" });
  };

  const cards = cardsFor(tab);
  const shown = expanded ? cards : cards.slice(0, COLLAPSED);
  const hasMore = cards.length > COLLAPSED_PHONE;

  const fadeIn = `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 motion-reduce:opacity-100 motion-reduce:translate-y-0"
  }`;

  return (
    <section ref={sectionRef} className="w-full bg-[#EEF3FC] px-4 py-20 text-slate-900 sm:px-6 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <div className={`mx-auto max-w-3xl text-center ${fadeIn}`}>
          <h2 className="text-[30px] font-bold leading-[1.15] tracking-tight sm:text-[40px]">
            Explore the FintecConnect module stack.
          </h2>
          <p className="mx-auto mt-5 max-w-[640px] text-[15px] leading-relaxed text-slate-800 md:text-lg">
            Filter the building blocks by the role they play in the product. Select the capabilities that fit your
            blueprint, then connect them into a complete operating model.
          </p>
        </div>

        {/* Filter tabs: the navbar's Products groups, then its Solutions groups */}
        <div className={`relative mt-12 md:mt-16 ${fadeIn}`} style={{ transitionDelay: "100ms" }}>
          {(["left", "right"] as const).map((side) =>
            (side === "left" ? edges.left : edges.right) ? (
              <button
                key={side}
                type="button"
                onClick={() => pageTabs(side)}
                aria-label={side === "left" ? "Show previous filters" : "Show more filters"}
                className={`absolute top-0 z-10 flex h-[calc(100%-1px)] w-14 items-center from-[#EEF3FC] from-40% to-transparent text-slate-700 hover:text-[#0040DF] ${
                  side === "left" ? "left-0 justify-start bg-gradient-to-r" : "right-0 justify-end bg-gradient-to-l"
                }`}
              >
                {side === "left" ? <ChevronLeft className="h-5 w-5" aria-hidden="true" /> : <ChevronRight className="h-5 w-5" aria-hidden="true" />}
              </button>
            ) : null
          )}
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Filter modules"
            className="flex overflow-x-auto border-b border-slate-300/70 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {TABS.map((name, index) => {
              const selected = name === tab;
              const startsSolutions = CATEGORIES[index - 1]?.menu === "Solutions" && CATEGORIES[index - 2]?.menu === "Products";
              return (
                <React.Fragment key={name}>
                  {startsSolutions && <span aria-hidden="true" className="mx-2 my-3 w-px shrink-0 bg-slate-300" />}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="module-grid"
                    onClick={() => {
                      setTab(name);
                      setExpanded(false);
                    }}
                    className={`relative shrink-0 whitespace-nowrap px-4 py-3 text-[15px] transition-colors ${
                      selected ? "font-semibold text-slate-900" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {name}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[#0040DF] transition-opacity ${
                        selected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div
          id="module-grid"
          role="tabpanel"
          className={`mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${fadeIn}`}
          style={{ transitionDelay: "200ms" }}
        >
          {shown.map((card, index) => {
            const Icon = card.icon;
            return (
              <Link
                key={`${tab}-${card.title}`}
                href={card.href}
                className={`vm-card group flex min-h-[190px] flex-col rounded-[4px] border border-[#A8C0F2] bg-white p-5 transition-[border-color,box-shadow] hover:border-[#0040DF] hover:shadow-[0_8px_24px_rgba(0,64,223,0.10)] ${
                  !expanded && index >= COLLAPSED_PHONE ? "max-sm:hidden" : ""
                }`}
                style={{ animationDelay: `${Math.min(index, 11) * 35}ms` }}
              >
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[4px] bg-[#0040DF] text-white">
                    <Icon className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-medium text-[#0040DF]">{card.role}</span>
                    <span className="mt-0.5 block text-[17px] font-semibold leading-snug">{card.title}</span>
                  </span>
                </div>
                <p className="mt-4 text-[13px] leading-relaxed text-slate-700">{card.description}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-xs font-semibold text-slate-900">
                  Explore
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>

        {hasMore && (
          <div className={`mt-10 flex justify-center ${cards.length <= COLLAPSED ? "sm:hidden" : ""}`}>
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls="module-grid"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-base font-medium text-slate-900 transition-colors hover:bg-white/70"
            >
              {expanded ? "View less" : "View more"}
              <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <style>{`
        .vm-card { animation: vm-card-in 0.45s ease-out both; }
        @keyframes vm-card-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .vm-card { animation: none; } }
      `}</style>
    </section>
  );
}
