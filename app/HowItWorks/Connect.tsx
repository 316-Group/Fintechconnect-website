"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bitcoin,
  ChartColumn,
  Cloud,
  FileSearch,
  Fingerprint,
  Handshake,
  Headset,
  KeyRound,
  Landmark,
  LayoutDashboard,
  MonitorSmartphone,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import FintecLogo from "@/app/FintecLogo";

/* ───────────── Diagram geometry ─────────────
   Everything is drawn in a 600 × 450 SVG space that scales with the panel.
   Arms leave the logo along the two isometric axes (±30°) and bend once to reach each tile. */

const CENTER = { x: 300, y: 215 };
const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

type Badge =
  | { kind: "icon"; icon: LucideIcon; bg: string; fg?: string }
  | { kind: "visa" }
  | { kind: "mastercard" };

type DiagramNode = {
  label: string;
  x: number;
  y: number;
  badge: Badge;
  /** Text on a blue tag along this arm, e.g. a payment rail. Tagged arms are drawn in blue. */
  tag?: string;
  /** A soft light beam above the tile. */
  beam?: boolean;
};

type Offering = {
  id: string;
  title: string;
  description: string;
  chips: string[];
  nodes: DiagramNode[];
};

// Tile positions, shared by every offering so the layout stays put while the content changes.
const SLOTS = [
  { x: 116, y: 112 },
  { x: 318, y: 58 }, // as far above the hub (157) as the bottom tile is below it
  { x: 490, y: 118 },
  { x: 512, y: 294 },
  { x: 318, y: 372 },
  { x: 98, y: 298 },
];

export const OFFERINGS: Offering[] = [
  {
    id: "connectors",
    title: "Connector Hub and developer surfaces",
    description:
      "Connect selected providers through the partner and developer ecosystem, then use APIs and events to coordinate workflows across the platform.",
    chips: ["Provider connectors", "APIs", "Events", "Integration patterns"],
    nodes: [
      { ...SLOTS[0], label: "Crypto networks", badge: { kind: "icon", icon: Bitcoin, bg: "#F7931A" }, tag: "SWIFT" },
      { ...SLOTS[1], label: "Cloud infrastructure", badge: { kind: "icon", icon: Cloud, bg: "#0040DF" }, beam: true },
      { ...SLOTS[2], label: "Mastercard", badge: { kind: "mastercard" } },
      { ...SLOTS[3], label: "Developer APIs", badge: { kind: "icon", icon: Webhook, bg: "#0040DF" }, beam: true },
      { ...SLOTS[4], label: "Visa", badge: { kind: "visa" }, tag: "SEPA" },
      { ...SLOTS[5], label: "Banking partners", badge: { kind: "icon", icon: Landmark, bg: "#1E293B" } },
    ],
  },
  {
    id: "surfaces",
    title: "Customer and operating surfaces",
    description:
      "Give customers, operators and partners the right surface: branded mobile and web channels, back-office consoles and partner portals, all running on the same product core.",
    chips: ["Mobile apps", "Web portal", "Back office", "Partner portals"],
    nodes: [
      { ...SLOTS[0], label: "Mobile app", badge: { kind: "icon", icon: Smartphone, bg: "#0040DF" }, tag: "iOS · Android", beam: true },
      { ...SLOTS[1], label: "Web banking", badge: { kind: "icon", icon: MonitorSmartphone, bg: "#1E293B" } },
      { ...SLOTS[2], label: "Back office", badge: { kind: "icon", icon: LayoutDashboard, bg: "#0040DF" } },
      { ...SLOTS[3], label: "Partner portal", badge: { kind: "icon", icon: Handshake, bg: "#1E293B" }, tag: "Portal", beam: true },
      { ...SLOTS[4], label: "Support desk", badge: { kind: "icon", icon: Headset, bg: "#0040DF" } },
      { ...SLOTS[5], label: "Reporting", badge: { kind: "icon", icon: ChartColumn, bg: "#1E293B" } },
    ],
  },
  {
    id: "security",
    title: "Security is part of the build",
    description:
      "Identity, access, fraud and compliance controls are designed in from the start, so every connection, workflow and financial action is protected and auditable.",
    chips: ["Identity & access", "Fraud monitoring", "KYC / AML", "Audit trails"],
    nodes: [
      { ...SLOTS[0], label: "Identity", badge: { kind: "icon", icon: Fingerprint, bg: "#0040DF" }, beam: true },
      { ...SLOTS[1], label: "KYC / KYB", badge: { kind: "icon", icon: ScanFace, bg: "#1E293B" }, tag: "Verify" },
      { ...SLOTS[2], label: "AML screening", badge: { kind: "icon", icon: ShieldCheck, bg: "#0040DF" } },
      { ...SLOTS[3], label: "Access control", badge: { kind: "icon", icon: KeyRound, bg: "#1E293B" } },
      { ...SLOTS[4], label: "Fraud monitoring", badge: { kind: "icon", icon: ShieldCheck, bg: "#DC2626" }, beam: true },
      { ...SLOTS[5], label: "Audit trail", badge: { kind: "icon", icon: FileSearch, bg: "#0040DF" }, tag: "Audit" },
    ],
  },
];

/** Bend point so both legs of an arm run along the isometric axes. */
function elbow(x: number, y: number) {
  const dx = x - CENTER.x;
  const dy = y - CENTER.y;
  const a = (dx / COS30 + dy / SIN30) / 2;
  return { x: CENTER.x + a * COS30, y: CENTER.y + a * SIN30 };
}

function armPath(node: DiagramNode) {
  const bend = elbow(node.x, node.y);
  return { d: `M${CENTER.x} ${CENTER.y} L${bend.x.toFixed(1)} ${bend.y.toFixed(1)} L${node.x} ${node.y}`, bend };
}

/** Where to put an arm's tag: the middle of its longer leg, turned to follow it. */
function tagPlacement(node: DiagramNode) {
  const { bend } = armPath(node);
  const legs = [
    [CENTER, bend],
    [bend, { x: node.x, y: node.y }],
  ] as const;
  const [from, to] = legs.reduce((longest, leg) =>
    Math.hypot(leg[1].x - leg[0].x, leg[1].y - leg[0].y) > Math.hypot(longest[1].x - longest[0].x, longest[1].y - longest[0].y)
      ? leg
      : longest
  );
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  // A leg starting at the hub is partly hidden behind the logo, so centre the tag on the visible part.
  const hidden = from === CENTER ? Math.min(78, length * 0.5) : 0;
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const start = { x: from.x + ux * hidden, y: from.y + uy * hidden };
  let angle = (Math.atan2(uy, ux) * 180) / Math.PI;
  if (angle > 90) angle -= 180;
  if (angle < -90) angle += 180;
  return { x: (start.x + to.x) / 2, y: (start.y + to.y) / 2, angle };
}

function slab(x: number, cy: number, w: number, h: number, t: number) {
  const top = `${x - w},${cy} ${x},${cy - h} ${x + w},${cy} ${x},${cy + h}`;
  const left = `${x - w},${cy} ${x},${cy + h} ${x},${cy + h + t} ${x - w},${cy + t}`;
  const right = `${x},${cy + h} ${x + w},${cy} ${x + w},${cy + t} ${x},${cy + h + t}`;
  return (
    <g stroke="#B9C1CF" strokeWidth="1" strokeLinejoin="round">
      <polygon points={left} fill="#E4E7EE" />
      <polygon points={right} fill="#D3D8E2" />
      <polygon points={top} fill="#FFFFFF" />
    </g>
  );
}

function BadgeMark({ badge }: { badge: Badge }) {
  if (badge.kind === "visa") {
    return (
      <>
        <circle r="18" fill="#F8FAFC" stroke="#CBD5E1" />
        <text y="3.8" textAnchor="middle" fontSize="11" fontWeight="800" fontStyle="italic" fill="#1A1F71">
          VISA
        </text>
      </>
    );
  }
  if (badge.kind === "mastercard") {
    return (
      <>
        <circle r="18" fill="#111827" />
        <circle cx="-4.6" r="8" fill="#EB001B" />
        <circle cx="4.6" r="8" fill="#F79E1B" fillOpacity="0.9" />
      </>
    );
  }
  const Icon = badge.icon;
  return (
    <>
      <circle r="18" fill={badge.bg} />
      <Icon x={-10.5} y={-10.5} width={21} height={21} color={badge.fg ?? "#FFFFFF"} strokeWidth={2} />
    </>
  );
}

function Tile({ node, index, showLabel = true }: { node: DiagramNode; index: number; showLabel?: boolean }) {
  const { x, y } = node;
  return (
    <g className="cx-pop" style={{ animationDelay: `${250 + index * 90}ms`, transformOrigin: `${x}px ${y}px` }}>
      <ellipse cx={x} cy={y + 40} rx="62" ry="15" fill="#0F172A" opacity="0.06" />
      {slab(x, y + 11, 64, 37, 7)}
      {slab(x, y, 55, 32, 11)}
      {node.beam && (
        <polygon
          className="cx-beam"
          points={`${x - 40},${y - 4} ${x + 40},${y - 4} ${x + 24},${y - 84} ${x - 24},${y - 84}`}
          fill="url(#cx-beam)"
        />
      )}
      <g transform={`translate(${x} ${y - 4})`}>
        <BadgeMark badge={node.badge} />
      </g>
      {showLabel && (
        <text x={x} y={y + 70} textAnchor="middle" fontSize="13.5" fontWeight="500" fill="#475569">
          {node.label}
        </text>
      )}
    </g>
  );
}

/**
 * The ecosystem map: FintecConnect in the middle, connected to an offering's providers.
 * "blue" draws it in white for a blue background, without the tile labels (the Product
 * Updates page uses it as card artwork).
 */
export function Diagram({ offering, tone = "light", className = "block h-auto w-full" }: {
  offering: Offering;
  tone?: "light" | "blue";
  className?: string;
}) {
  const onBlue = tone === "blue";
  return (
    <svg
      viewBox={onBlue ? "0 20 600 410" : "0 -20 600 470"}
      className={className}
      role="img"
      aria-label={`FintecConnect at the centre, connected to: ${offering.nodes.map((n) => n.label).join(", ")}.`}
    >
      <defs>
        <radialGradient id="cx-glow">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cx-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#4D8DFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#4D8DFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Remounts per offering so the arms draw out again on every switch */}
      <g key={offering.id}>
        {offering.nodes.map((node, index) => {
          const { d } = armPath(node);
          const accent = Boolean(node.tag);
          return (
            <path
              key={node.label}
              d={d}
              pathLength={1}
              className="cx-draw"
              style={{ animationDelay: `${index * 70}ms` }}
              fill="none"
              stroke={onBlue ? (accent ? "#FFFFFF" : "rgba(255,255,255,0.55)") : accent ? "#0040DF" : "#C3C9D4"}
              strokeWidth={accent ? 1.6 : 1.2}
              strokeLinejoin="round"
            />
          );
        })}

        {offering.nodes.map((node, index) => (
          <Tile key={node.label} node={node} index={index} showLabel={!onBlue} />
        ))}

        {offering.nodes.map((node) => {
          if (!node.tag) return null;
          const tag = tagPlacement(node);
          const width = Math.max(48, node.tag.length * 7.2 + 16);
          return (
            <g key={node.tag} transform={`translate(${tag.x} ${tag.y}) rotate(${tag.angle})`}>
              <g className="cx-pop" style={{ animationDelay: "700ms" }}>
                <rect
                  x={-width / 2} y={-9.5} width={width} height={19} rx={2}
                  fill={onBlue ? "#1A3FD0" : "#0040DF"}
                  stroke={onBlue ? "rgba(255,255,255,0.7)" : undefined}
                  strokeWidth={onBlue ? 0.8 : undefined}
                />
                <text y="3.6" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="0.4" fill="#FFFFFF">
                  {node.tag.toUpperCase()}
                </text>
              </g>
            </g>
          );
        })}
      </g>

      {/* The hub: FintecConnect in the middle, everything else connects to it */}
      <ellipse cx={CENTER.x} cy={CENTER.y} rx="92" ry="54" fill={onBlue ? "#0B2FD6" : "url(#cx-glow)"} opacity={onBlue ? 0.9 : 1} />
      <FintecLogo
        x={CENTER.x - 60} y={CENTER.y - 32} width={120} height={64}
        textColor={onBlue ? "#FFFFFF" : "#0B1220"}
        rayColor={onBlue ? "#FFFFFF" : undefined}
      />
    </svg>
  );
}

export default function Connect() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const offering = OFFERINGS[active];

  // Fade in once; pause the beam pulse while the section is off screen.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
        node.toggleAttribute("data-paused", !entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const fadeIn = `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 motion-reduce:opacity-100 motion-reduce:translate-y-0"
  }`;

  return (
    <section ref={sectionRef} className="connect-section w-full bg-white px-6 py-20 text-slate-900 md:py-28 lg:px-20">
      <div className="w-full">
        <div className={`grid gap-6 lg:grid-cols-2 lg:gap-16 ${fadeIn}`}>
          <h2 className="max-w-md text-[30px] font-bold leading-[1.15] tracking-tight sm:text-[40px]">
            Connect the product to its ecosystem.
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-slate-800 md:text-lg lg:justify-self-end">
            The product does not operate in isolation. FintecConnect provides a place to map the providers, APIs,
            events, channels and teams that make the operating model work.
          </p>
        </div>

        <div
          className={`mt-12 grid overflow-hidden rounded-2xl lg:mt-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] ${fadeIn}`}
          style={{ transitionDelay: "150ms" }}
        >
          {/* Left: the offerings */}
          <div className="bg-[#F3F7FD] px-6 py-8 sm:px-10 lg:py-10">
            <h3 className="text-xl font-semibold md:text-[22px]">Our Offerings</h3>
            <p className="mt-2 text-sm text-slate-600">How the product connects to providers, people and controls.</p>

            <div role="tablist" aria-label="Offerings" aria-orientation="vertical" className="mt-8 space-y-2 lg:mt-20">
              {OFFERINGS.map((item, index) => {
                const selected = index === active;
                return (
                  <button
                    key={item.id}
                    id={`connect-tab-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="connect-panel"
                    onClick={() => setActive(index)}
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
          </div>

          {/* Right: the ecosystem map for the selected offering */}
          <div
            id="connect-panel"
            role="tabpanel"
            aria-labelledby={`connect-tab-${offering.id}`}
            className="flex flex-col items-center justify-center bg-[#F5F1EA] px-4 py-8 sm:px-8 lg:px-10 lg:py-10"
          >
            {/* Capped in px so the map keeps its size relative to the text on wide screens and when zoomed out */}
            <div className="w-full max-w-[500px]">
              <Diagram offering={offering} />

              <div key={offering.id} className="cx-fade mt-4 px-2 sm:px-0">
                <p className="text-[15px] leading-relaxed text-slate-900 md:text-[17px]">{offering.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {offering.chips.map((chip) => (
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
        .cx-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: cx-draw 0.9s ease-out forwards; }
        .cx-pop { opacity: 0; animation: cx-pop 0.5s ease-out forwards; }
        .cx-fade { animation: cx-fade 0.5s ease-out both; }
        .cx-beam { animation: cx-beam 2.8s ease-in-out infinite; }
        .connect-section[data-paused] .cx-beam { animation-play-state: paused; }
        @keyframes cx-draw { to { stroke-dashoffset: 0; } }
        @keyframes cx-pop { from { opacity: 0; transform: translateY(6px) scale(0.96); } to { opacity: 1; transform: none; } }
        @keyframes cx-fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes cx-beam { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .cx-draw { animation: none; stroke-dashoffset: 0; }
          .cx-pop, .cx-fade { animation: none; opacity: 1; }
          .cx-beam { animation: none; }
        }
      `}</style>
    </section>
  );
}
