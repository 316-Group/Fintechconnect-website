"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  Landmark,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

type ModuleStatus = "Active" | "Core Foundation" | "Available" | "Update available" | "Setup required";
type ModuleCategory = "Core Banking" | "Payments & Rails" | "Treasury & FX" | "Risk & Compliance" | "Credit & Savings";

type MarketplaceModule = {
  id: string;
  category: ModuleCategory;
  family: string;
  version: string;
  status: ModuleStatus;
  name: string;
  description: string;
  icon: LucideIcon;
  action: "Manage" | "Add module" | "Update" | "Complete Setup";
  capabilities: string[];
};

const MODULES: MarketplaceModule[] = [
  {
    id: "multi-currency-accounts",
    category: "Core Banking",
    family: "Accounts",
    version: "v3.2.0",
    status: "Active",
    name: "Multi-Currency Accounts & vIBANs",
    description: "Provision virtual IBANs, multi-jurisdiction deposit accounts, and real-time ledger sub-accounts.",
    icon: Building2,
    action: "Manage",
    capabilities: ["Multi-currency account structures", "Virtual IBAN issuance", "Real-time ledger sub-accounts"],
  },
  {
    id: "treasury-liquidity",
    category: "Treasury & FX",
    family: "Treasury",
    version: "v2.1.4",
    status: "Active",
    name: "Treasury & Liquidity Management",
    description: "Automated liquidity sweeps, cash pooling, multi-bank balance monitoring, and yield concentration.",
    icon: Landmark,
    action: "Manage",
    capabilities: ["Automated liquidity sweeps", "Multi-bank cash visibility", "Yield and reserve monitoring"],
  },
  {
    id: "double-entry-ledger",
    category: "Core Banking",
    family: "Ledger",
    version: "v4.8.0",
    status: "Core Foundation",
    name: "Double-Entry Ledger Core",
    description: "High-throughput immutable double-entry accounting engine with millisecond transaction durability.",
    icon: BookOpen,
    action: "Manage",
    capabilities: ["Immutable double-entry accounting", "Real-time balance calculations", "Auditable transaction history"],
  },
  {
    id: "card-issuing",
    category: "Core Banking",
    family: "Cards",
    version: "v2.9.1",
    status: "Available",
    name: "Card Issuing",
    description: "Instant virtual and physical debit card issuance, spend rules, and tokenized mobile wallet provisioning.",
    icon: CreditCard,
    action: "Add module",
    capabilities: ["Virtual and physical cards", "Configurable spend controls", "Mobile wallet provisioning"],
  },
  {
    id: "fx-settlement",
    category: "Treasury & FX",
    family: "Multi-Currency",
    version: "v1.8.2",
    status: "Update available",
    name: "FX & Multi-Currency Settlement",
    description: "Automated spot conversion, mid-market FX hedging, and multi-currency netting across settlement windows.",
    icon: ArrowLeftRight,
    action: "Update",
    capabilities: ["Automated spot conversions", "Multi-currency netting", "Settlement window controls"],
  },
  {
    id: "embedded-finance",
    category: "Payments & Rails",
    family: "Embedded Finance",
    version: "v2.0.0",
    status: "Setup required",
    name: "Wallets & Embedded Finance",
    description: "Modular wallet structures, peer-to-peer transfers, and ledger-backed user balances for partner apps.",
    icon: Wallet,
    action: "Complete Setup",
    capabilities: ["Configurable wallet structures", "Peer-to-peer transfers", "Partner app balance APIs"],
  },
  {
    id: "regulatory-compliance",
    category: "Risk & Compliance",
    family: "Compliance",
    version: "v3.5.0",
    status: "Active",
    name: "KYC, AML & Regulatory Compliance",
    description: "Automated identity verification, sanctions screening, PEP checks, and SAR case escalation workflow.",
    icon: ShieldCheck,
    action: "Manage",
    capabilities: ["Identity verification workflows", "Sanctions and PEP screening", "SAR case escalation"],
  },
  {
    id: "fraud-monitoring",
    category: "Risk & Compliance",
    family: "Risk",
    version: "v2.4.0",
    status: "Available",
    name: "Fraud & Transaction Risk Monitoring",
    description: "Heuristic and ML-based transaction velocity checks, risk scoring, and rules-based ledger auto-freezes.",
    icon: Activity,
    action: "Add module",
    capabilities: ["Transaction velocity checks", "Configurable risk scoring", "Rules-based account controls"],
  },
  {
    id: "global-payments",
    category: "Payments & Rails",
    family: "Payments",
    version: "v2.4.0",
    status: "Available",
    name: "Global Payments Infrastructure",
    description: "Multi-rail payment orchestration for domestic and cross-border settlement with automated routing.",
    icon: ArrowLeftRight,
    action: "Add module",
    capabilities: ["Domestic and cross-border rails", "Automated payment routing", "Settlement orchestration"],
  },
  {
    id: "lending-credit",
    category: "Credit & Savings",
    family: "Lending",
    version: "v1.5.0",
    status: "Available",
    name: "Lending & Credit Engine",
    description: "Loan origination, configurable amortization schedules, interest accrual, and repayment reconciliation.",
    icon: TrendingUp,
    action: "Add module",
    capabilities: ["Loan origination flows", "Configurable repayment schedules", "Interest and repayment reconciliation"],
  },
  {
    id: "deposits-savings",
    category: "Credit & Savings",
    family: "Deposits & Savings",
    version: "v2.2.0",
    status: "Available",
    name: "Deposits & Savings Engine",
    description: "Tiered interest calculation, term deposit management, and regulatory reserve compliance tracking.",
    icon: Landmark,
    action: "Add module",
    capabilities: ["Tiered interest calculation", "Term deposit management", "Reserve compliance tracking"],
  },
];

const CATEGORIES: ModuleCategory[] = [
  "Core Banking",
  "Payments & Rails",
  "Treasury & FX",
  "Risk & Compliance",
  "Credit & Savings",
];

const STATUS_STYLE: Record<ModuleStatus, string> = {
  Active: "bg-blue-100 text-blue-700 dashdark:bg-blue-950/60 dashdark:text-[#bfdbfe]!",
  "Core Foundation": "bg-blue-100 text-blue-700 dashdark:bg-blue-950/60 dashdark:text-[#bfdbfe]!",
  Available: "bg-slate-100 text-slate-600 dashdark:bg-white/10 dashdark:text-[#d1d5db]!",
  "Update available": "bg-violet-100 text-violet-700 dashdark:bg-violet-950/60 dashdark:text-[#ddd6fe]!",
  "Setup required": "bg-rose-100 text-rose-700 dashdark:bg-rose-950/50 dashdark:text-[#fecdd3]!",
};

const ACTION_STYLE: Record<MarketplaceModule["action"], string> = {
  Manage: "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dashdark:border-[#424242] dashdark:bg-[#383838] dashdark:text-[#e0e0e0]! dashdark:hover:bg-[#424242]",
  "Add module": "bg-[#0757df] text-white hover:bg-[#0048c7]",
  Update: "bg-violet-600 text-white hover:bg-violet-700",
  "Complete Setup": "bg-rose-100 text-rose-700 hover:bg-rose-200 dashdark:bg-rose-950/60 dashdark:text-[#fecdd3]! dashdark:hover:bg-rose-950",
};

type StatusFilter = "All Statuses" | ModuleStatus;
type SortOrder = "Recommended" | "Name A–Z" | "Name Z–A";

export default function MarketplacePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ModuleCategory | "All">("All");
  const [status, setStatus] = useState<StatusFilter>("All Statuses");
  const [sort, setSort] = useState<SortOrder>("Recommended");
  const [selectedModule, setSelectedModule] = useState<MarketplaceModule | null>(null);

  useEffect(() => {
    if (!selectedModule) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedModule(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedModule]);

  const visibleModules = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = MODULES.filter((module) => {
      if (category !== "All" && module.category !== category) return false;
      if (status !== "All Statuses" && module.status !== status) return false;
      if (!normalizedQuery) return true;
      return [
        module.name,
        module.family,
        module.category,
        module.description,
        ...module.capabilities,
      ].some((value) => value.toLowerCase().includes(normalizedQuery));
    });

    if (sort === "Name A–Z") return filtered.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "Name Z–A") return filtered.sort((a, b) => b.name.localeCompare(a.name));
    return filtered;
  }, [category, query, sort, status]);

  const openBuilder = "/userdashboard/builder";

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-6">
        <h1 className="text-[26px] font-bold leading-tight text-slate-900 dashdark:text-[#f2f2f2]!">
          Module Marketplace
        </h1>
        <p className="mt-1 text-[13px] text-slate-600 dashdark:text-[#bdbdbd]!">
          Manage the financial engines and capabilities powering your products.
        </p>
      </header>

      <section
        aria-label="Filter modules"
        className="mb-5 rounded-xl border border-slate-100 bg-white p-3.5 dashdark:border-[#363636] dashdark:bg-[#2b2b2b]"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search modules by name or capability..."
              aria-label="Search modules by name or capability"
              className="h-9 w-full rounded-md border border-transparent bg-[#eef1ff] pl-9 pr-3 text-[12px] text-slate-800 placeholder:text-slate-500 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dashdark:bg-[#363b4b] dashdark:text-[#f2f2f2]! dashdark:placeholder:text-[#bdbdbd]! dashdark:focus:bg-[#303030]"
            />
          </label>

          <label className="relative sm:w-[145px]">
            <span className="sr-only">Filter by status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              className="h-9 w-full appearance-none rounded-md border border-transparent bg-[#f2f3f8] px-3 pr-8 text-[11px] text-slate-700 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dashdark:bg-[#363636] dashdark:text-[#e0e0e0]!"
            >
              {(["All Statuses", "Active", "Core Foundation", "Available", "Update available", "Setup required"] as StatusFilter[]).map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </label>

          <label className="relative sm:w-[145px]">
            <span className="sr-only">Sort modules</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOrder)}
              className="h-9 w-full appearance-none rounded-md border border-transparent bg-[#f2f3f8] px-3 pr-8 text-[11px] text-slate-700 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dashdark:bg-[#363636] dashdark:text-[#e0e0e0]!"
            >
              {(["Recommended", "Name A–Z", "Name Z–A"] as SortOrder[]).map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
            <Settings2 className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </label>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Module categories">
          <CategoryButton active={category === "All"} onClick={() => setCategory("All")} label="All" count={MODULES.length} />
          {CATEGORIES.map((item) => (
            <CategoryButton
              key={item}
              active={category === item}
              onClick={() => setCategory(item)}
              label={item}
              count={MODULES.filter((module) => module.category === item).length}
            />
          ))}
        </div>
      </section>

      {visibleModules.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dashdark:border-[#424242] dashdark:bg-[#2b2b2b]">
          <p className="text-[14px] font-semibold text-slate-800 dashdark:text-[#f2f2f2]!">No modules found</p>
          <p className="mt-1 text-[12px] text-slate-500 dashdark:text-[#bdbdbd]!">Try changing your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visibleModules.map((module) => (
            <ModuleCard key={module.id} module={module} onDetails={() => setSelectedModule(module)} builderHref={openBuilder} />
          ))}
        </div>
      )}

      {selectedModule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedModule(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="module-details-title"
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dashdark:border-[#424242] dashdark:bg-[#2b2b2b]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <ModuleIcon module={selectedModule} />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500 dashdark:text-[#bdbdbd]!">
                    {selectedModule.family} · {selectedModule.version}
                  </p>
                  <h2 id="module-details-title" className="mt-0.5 text-[17px] font-semibold text-slate-900 dashdark:text-[#f2f2f2]!">
                    {selectedModule.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close module details"
                onClick={() => setSelectedModule(null)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dashdark:text-[#d1d5db]! dashdark:hover:bg-[#383838]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-slate-600 dashdark:text-[#cbd5e1]!">{selectedModule.description}</p>
            <ul className="mt-4 space-y-2">
              {selectedModule.capabilities.map((capability) => (
                <li key={capability} className="flex items-start gap-2 text-[12px] text-slate-700 dashdark:text-[#cbd5e1]!">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {capability}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dashdark:border-[#3d3d3d]">
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${STATUS_STYLE[selectedModule.status]}`}>
                {selectedModule.status}
              </span>
              <Link
                href={openBuilder}
                className="inline-flex h-9 items-center rounded-md bg-[#0757df] px-3.5 text-[12px] font-semibold text-white hover:bg-[#0048c7]"
              >
                Open Product Builder
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function CategoryButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-medium transition-colors ${
        active
          ? "bg-[#0757df] text-white"
          : "bg-[#eef1ff] text-slate-600 hover:bg-[#e2e8ff] dashdark:bg-[#363b4b] dashdark:text-[#cbd5e1]! dashdark:hover:bg-[#41485b]"
      }`}
    >
      {label}
      <span className={active ? "text-white/75" : "text-slate-400 dashdark:text-[#bdbdbd]!"}>{count}</span>
    </button>
  );
}

function ModuleIcon({ module }: { module: MarketplaceModule }) {
  const Icon = module.icon;
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#eef1ff] text-[#0757df] dashdark:bg-blue-950/50 dashdark:text-[#93c5fd]!">
      <Icon className="h-4 w-4" />
    </span>
  );
}

function ModuleCard({
  module,
  onDetails,
  builderHref,
}: {
  module: MarketplaceModule;
  onDetails: () => void;
  builderHref: string;
}) {
  const actionIcon = module.action === "Manage" ? <Settings2 className="h-3 w-3" />
    : module.action === "Add module" ? <Plus className="h-3 w-3" />
      : module.action === "Update" ? <TrendingUp className="h-3 w-3" />
        : <Settings2 className="h-3 w-3" />;

  return (
    <article className="flex min-h-[145px] flex-col rounded-xl border border-slate-200/80 bg-white p-3.5 transition-shadow hover:shadow-[0_5px_18px_-12px_rgba(15,23,42,0.3)] dashdark:border-[#383838] dashdark:bg-[#2b2b2b]">
      <div className="flex items-start justify-between gap-2">
        <ModuleIcon module={module} />
        <span className={`mt-0.5 rounded-full px-2 py-1 text-[9px] font-semibold leading-none ${STATUS_STYLE[module.status]}`}>
          {module.status}
        </span>
      </div>
      <p className="mt-2 text-[9px] text-slate-500 dashdark:text-[#bdbdbd]!">
        {module.family} · {module.version}
      </p>
      <h2 className="mt-0.5 text-[12px] font-semibold leading-snug text-slate-900 dashdark:text-[#f2f2f2]!">
        {module.name}
      </h2>
      <p className="mt-1.5 flex-1 text-[10px] leading-relaxed text-slate-500 dashdark:text-[#bdbdbd]!">
        {module.description}
      </p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onDetails}
          className="rounded px-0.5 py-1 text-[10px] text-slate-600 underline-offset-2 hover:text-[#0757df] hover:underline dashdark:text-[#cbd5e1]! dashdark:hover:text-[#93c5fd]!"
        >
          View details
        </button>
        <Link
          href={builderHref}
          className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[9px] font-semibold transition-colors ${ACTION_STYLE[module.action]}`}
        >
          {actionIcon}
          {module.action === "Update" ? "Update to v1.9.0" : module.action}
        </Link>
      </div>
    </article>
  );
}
