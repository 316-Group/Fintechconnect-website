"use client";

import React, { useState } from "react";
import Link from "next/link";

type CategoryKey = "neobank" | "card-programme" | "crypto-wallet" | "psp-platform" | "remittance";

interface MetricData {
  cost: string;
  costSub: string;
  time: string;
  timeSub: string;
  team: string;
  teamSub: string;
  compliance: string;
  complianceSub: string;
}

interface CategoryContent {
  label: string;
  inHouse: MetricData;
  fintechConnect: MetricData;
}

const comparisonData: Record<CategoryKey, CategoryContent> = {
  neobank: {
    label: "Neobank",
    inHouse: {
      cost: "$100K – $1.5M",
      costSub: "Core banking, KYC, cards, wallets, compliance",
      time: "6 – 18 months",
      timeSub: "From kick-off to first customer",
      team: "5 – 8 engineers",
      teamSub: "Backend, security, compliance, DevOps, mobile",
      compliance: "12+ months",
      complianceSub: "EMI/banking licence, PCI-DSS, AML, GDPR",
    },
    fintechConnect: {
      cost: "Less than $50,000",
      costSub: "Core banking, KYC, cards, wallets, compliance",
      time: "12 – 18 weeks",
      timeSub: "From kick-off to first customer",
      team: "2 – 3 engineers",
      teamSub: "Backend, security, compliance, DevOps, mobile",
      compliance: "Included",
      complianceSub: "EMI/banking licence, PCI-DSS, AML, GDPR",
    },
  },
  "card-programme": {
    label: "Card Programme",
    inHouse: {
      cost: "$350K – $900K",
      costSub: "Card issuer processor setup, BIN sponsorship, KYC",
      time: "6 – 12 months",
      timeSub: "From kick-off to first card print",
      team: "4 – 8 engineers",
      teamSub: "Payment specs, HSM keys, core integrations",
      compliance: "9 – 12 months",
      complianceSub: "PCI-DSS Level 1, tokenization compliance",
    },
    fintechConnect: {
      cost: "Less than $30,000",
      costSub: "Card issuer processor setup, BIN sponsorship, KYC",
      time: "4 – 6 weeks",
      timeSub: "From kick-off to first card print",
      team: "1 – 2 engineers",
      teamSub: "Payment specs, HSM keys, core integrations",
      compliance: "Included",
      complianceSub: "PCI-DSS Level 1, tokenization compliance",
    },
  },
  "crypto-wallet": {
    label: "Crypto Wallet",
    inHouse: {
      cost: "$400K – $1.2M",
      costSub: "MPC key custody, node infra, liquidity rails",
      time: "8 – 14 months",
      timeSub: "From kick-off to active transactions",
      team: "6 – 10 engineers",
      teamSub: "Blockchain protocols, smart contracts, security",
      compliance: "10 – 15 months",
      complianceSub: "VASP licensing, Travel Rule, AML screening",
    },
    fintechConnect: {
      cost: "Less than $40,000",
      costSub: "MPC key custody, node infra, liquidity rails",
      time: "4 – 8 weeks",
      timeSub: "From kick-off to active transactions",
      team: "2 engineers",
      teamSub: "Blockchain protocols, smart contracts, security",
      compliance: "Included",
      complianceSub: "VASP licensing, Travel Rule, AML screening",
    },
  },
  "psp-platform": {
    label: "PSP Platform",
    inHouse: {
      cost: "$600K – $2.0M",
      costSub: "Payment gateway, merchant acquiring, 3DS, ledger",
      time: "9 – 18 months",
      timeSub: "From kick-off to first processing client",
      team: "8 – 12 engineers",
      teamSub: "Gateway engine, risk engines, ISO 8583 specs",
      compliance: "12 – 18 months",
      complianceSub: "Acquiring rules, PCI-DSS, local clearing locks",
    },
    fintechConnect: {
      cost: "Less than $60,000",
      costSub: "Payment gateway, merchant acquiring, 3DS, ledger",
      time: "6 – 10 weeks",
      timeSub: "From kick-off to first processing client",
      team: "2 – 4 engineers",
      teamSub: "Gateway engine, risk engines, ISO 8583 specs",
      compliance: "Included",
      complianceSub: "Acquiring rules, PCI-DSS, local clearing locks",
    },
  },
  remittance: {
    label: "Remittance",
    inHouse: {
      cost: "$300K – $1.0M",
      costSub: "FX engine, global pay-in/pay-out clearing rails",
      time: "6 – 15 months",
      timeSub: "From kick-off to cross-border transfer",
      team: "5 – 8 engineers",
      teamSub: "FX integrations, ledger reconciliation, mobile",
      compliance: "12+ months",
      complianceSub: "MSB licenses, Sanctions, AML/CFT screening",
    },
    fintechConnect: {
      cost: "Less than $35,000",
      costSub: "FX engine, global pay-in/pay-out clearing rails",
      time: "4 – 8 weeks",
      timeSub: "From kick-off to cross-border transfer",
      team: "1 – 3 engineers",
      teamSub: "FX integrations, ledger reconciliation, mobile",
      compliance: "Included",
      complianceSub: "MSB licenses, Sanctions, AML/CFT screening",
    },
  },
};

const categoryKeys: { key: CategoryKey; label: string }[] = [
  { key: "neobank", label: "Neobank" },
  { key: "card-programme", label: "Card Programme" },
  { key: "crypto-wallet", label: "Crypto Wallet" },
  { key: "psp-platform", label: "PSP Platform" },
  { key: "remittance", label: "Remittance" },
];

/** The rows shown in both cards, in order. */
const metrics: { label: string; value: keyof MetricData; sub: keyof MetricData }[] = [
  { label: "Estimated Cost", value: "cost", sub: "costSub" },
  { label: "Time to Market", value: "time", sub: "timeSub" },
  { label: "Engineering Team Required", value: "team", sub: "teamSub" },
  { label: "Compliance Setup", value: "compliance", sub: "complianceSub" },
];

/** The longer end of a range such as "6 – 18 months", in weeks. */
function upperWeeks(time: string) {
  const upper = Number(time.match(/\d+/g)?.at(-1) ?? 0);
  return /month/i.test(time) ? (upper * 52) / 12 : upper;
}

/** Every time bar is measured against the slowest in-house build, so both cards (and all tabs) share one scale. */
const LONGEST_WEEKS = Math.max(...Object.values(comparisonData).map((c) => upperWeeks(c.inHouse.time)));

const barWidth = (time: string) => `${Math.max(4, Math.round((upperWeeks(time) / LONGEST_WEEKS) * 100))}%`;

export default function ComparisonSection() {
  const [activeTab, setActiveTab] = useState<CategoryKey>("neobank");

  const currentData = comparisonData[activeTab];

  return (
    <section className="bg-white text-slate-900 py-10 md:py-24 px-6 sm:px-6 lg:px-8 overflow-hidden font-sans">
      <div className="max-w-full mx-auto">

        {/* HEADER SECTION */}
        <div className="md:text-center max-w-6xl mx-auto mb-10">
          <p className="text-sm font-semibold text-slate-600 mb-2 tracking-wide">
            Save time &amp; money
          </p>
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-slate-900 mb-6">
            Why spend months building <><br /></> what you can launch{" "}
            <span className="text-blue-600">in 6 weeks?</span>
          </h2>
          <p className="text-slate-600 text-base md:text-lg leading-relaxed font-normal max-w-6xl mx-auto">
            Every month you spend building from scratch is a month your competitors are already live. FintecConnect
            ships with pre-built connectors to the world’s leading banking, payments, compliance,
            and crypto infrastructure providers at in record time and at unbeatable prices
          </p>
        </div>

        {/* INTERACTIVE CATEGORY TABS */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12 md:mb-16">
          {categoryKeys.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                aria-pressed={isActive}
                className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 scale-105"
                    : "bg-slate-200/80 hover:bg-slate-300/80 text-slate-600"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 2 COMPARISON CARDS: the FintecConnect card sits raised over the in-house one on large screens */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-0 items-center max-w-6xl mx-auto">

          {/* CARD 1: BUILDING IN-HOUSE */}
          <div className="bg-white overflow-hidden shadow-[0_12px_40px_-12px_rgba(15,23,42,0.22)]">
            <div className="bg-[#A6FFFA] px-6 py-4 md:px-8">
              <h3 className="text-slate-900 font-bold text-base md:text-lg">Building In-House</h3>
            </div>

            <dl className="divide-y divide-slate-200/80 px-6 pb-4 md:px-8">
              {metrics.map((metric) => (
                <div key={metric.value} className="py-6">
                  <dt className="text-xs text-slate-400">{metric.label}</dt>
                  <dd className="mt-1 text-2xl md:text-[28px] font-semibold tracking-tight text-slate-900">
                    {currentData.inHouse[metric.value]}
                  </dd>
                  <dd className="mt-1 text-xs text-slate-400">{currentData.inHouse[metric.sub]}</dd>
                  {metric.value === "time" && (
                    <dd aria-hidden className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-slate-400 transition-[width] duration-500 ease-out"
                        style={{ width: barWidth(currentData.inHouse.time) }}
                      />
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </div>

          {/* CARD 2: BUILDING WITH FINTECCONNECT (RAISED HERO CARD) */}
          <div className="bg-[#0043E0] text-white overflow-hidden shadow-2xl shadow-blue-900/25 z-10">
            <div className="bg-[#A9CDFB] px-6 py-4 md:px-12 flex items-center gap-2">
              <svg className="w-5 h-5 shrink-0 text-[#0043E0]" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
              <h3 className="text-slate-900 font-bold text-base md:text-lg">Building with FintecConnect</h3>
            </div>

            <div className="px-6 py-6 md:px-12 md:py-10">
              <dl>
                {metrics.map((metric) => (
                  <div key={metric.value} className="py-5">
                    <dt className="text-xs text-white/75">{metric.label}</dt>
                    <dd className="mt-1 text-2xl md:text-[28px] font-semibold tracking-tight text-white">
                      {currentData.fintechConnect[metric.value]}
                    </dd>
                    <dd className="mt-1 text-xs text-white/75">{currentData.fintechConnect[metric.sub]}</dd>
                    {metric.value === "time" && (
                      <dd aria-hidden className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-[#00E599] transition-[width] duration-500 ease-out"
                          style={{ width: barWidth(currentData.fintechConnect.time) }}
                        />
                      </dd>
                    )}
                  </div>
                ))}
              </dl>

              <Link
                href="/contact/"
                className="mt-5 inline-block rounded-md bg-white px-6 py-2.5 text-sm font-semibold text-[#0043E0] transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Speak to our team
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
