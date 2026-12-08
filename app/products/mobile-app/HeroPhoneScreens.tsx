"use client";

import React, { useEffect, useState } from "react";
import { getPath } from "@/utils/helper";

/*
 * The app screens that take turns on the phone in the hero photo (public/products/mobileapp image.png).
 * The photo (hand, phone and its own app screen) never changes: each screen is laid exactly over the
 * phone's display and cross-fades in, then the photo's own screen shows again.
 *
 * Measurements are in the photo's pixels (2600 x 1168), so the overlay scales with the image.
 * Each screen image is the display's content area: 780 x 1540 px (the 429 x 847 area under the
 * status bar), so it fits without stretching. The status bar and the Dynamic Island are drawn here.
 */

const PHOTO = { width: 2600, height: 1168 };
const DISPLAY = { x: 1152, y: 108, width: 429, height: 911, radius: 60, statusBar: 64 };
const ISLAND = { x: 1290, y: 124, width: 150, height: 35 };

type PhoneScreen = {
  src: string;
  /** The app's background behind the status bar. */
  background: string;
  /** The status bar's text and icons: "dark" on light apps, "light" on dark ones. */
  statusBar: "dark" | "light";
};

const SCREENS: PhoneScreen[] = [
  { src: "/products/mobile-screens/screen-1.webp", background: "#F8F9FB", statusBar: "dark" },
  { src: "/products/mobile-screens/screen-2.webp", background: "#FFFFFF", statusBar: "dark" },
  { src: "/products/mobile-screens/screen-3.webp", background: "#F9F9FF", statusBar: "dark" },
  { src: "/products/mobile-screens/screen-4.webp", background: "#191C1E", statusBar: "light" },
  // TODO: the fifth screen, e.g. { src: "/products/mobile-screens/screen-5.webp", background: "#FFFFFF", statusBar: "dark" },
];

/** How long each screen stays up, in ms (the photo's own screen counts as one). */
const HOLD_MS = 3200;

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

function StatusBar({ tone }: { tone: PhoneScreen["statusBar"] }) {
  const color = tone === "light" ? "#FFFFFF" : "#0B0B0F";
  const centerY = pct(ISLAND.y + ISLAND.height / 2 - DISPLAY.y, DISPLAY.height);
  return (
    <>
      <span
        className="absolute -translate-x-1/2 -translate-y-1/2 font-semibold leading-none tracking-tight"
        style={{ left: "12%", top: centerY, color, fontSize: "4.1cqw" }}
      >
        09:41
      </span>
      <svg
        viewBox="0 0 70 13"
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: "81.5%", top: centerY, width: "19cqw", color }}
        fill="currentColor"
      >
        {/* Signal */}
        <rect x="0" y="9" width="3" height="4" rx="0.8" />
        <rect x="4.5" y="6.5" width="3" height="6.5" rx="0.8" />
        <rect x="9" y="4" width="3" height="9" rx="0.8" />
        <rect x="13.5" y="1" width="3" height="12" rx="0.8" />
        {/* Wi-Fi */}
        <path d="M30 3.2a10.4 10.4 0 0 1 7.3 3l1.3-1.4A12.4 12.4 0 0 0 30 1.3a12.4 12.4 0 0 0-8.6 3.5l1.3 1.4a10.4 10.4 0 0 1 7.3-3Z" />
        <path d="M30 6.9a6.6 6.6 0 0 1 4.6 1.9l1.3-1.4A8.6 8.6 0 0 0 30 5a8.6 8.6 0 0 0-5.9 2.4l1.3 1.4A6.6 6.6 0 0 1 30 6.9Z" />
        <path d="M30 10.6a2.8 2.8 0 0 1 1.9.8L30 13.4l-1.9-2a2.8 2.8 0 0 1 1.9-.8Z" />
        {/* Battery */}
        <rect x="44.5" y="1" width="22" height="11.5" rx="3" fill="none" stroke="currentColor" strokeOpacity="0.4" />
        <rect x="46.3" y="2.8" width="18.4" height="7.9" rx="1.8" />
        <path d="M67.8 4.6v4.3c.9-.3 1.5-1.2 1.5-2.15s-.6-1.85-1.5-2.15Z" fillOpacity="0.45" />
      </svg>
    </>
  );
}

export default function HeroPhoneScreens() {
  // 0 is the photo's own screen; 1..n are SCREENS.
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (SCREENS.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % (SCREENS.length + 1)), HOLD_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute overflow-hidden"
      style={{
        left: pct(DISPLAY.x, PHOTO.width),
        top: pct(DISPLAY.y, PHOTO.height),
        width: pct(DISPLAY.width, PHOTO.width),
        height: pct(DISPLAY.height, PHOTO.height),
        borderRadius: `${pct(DISPLAY.radius, DISPLAY.width)} / ${pct(DISPLAY.radius, DISPLAY.height)}`,
        containerType: "inline-size",
      }}
    >
      {SCREENS.map((screen, index) => (
        <div
          key={screen.src}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ background: screen.background, opacity: active === index + 1 ? 1 : 0 }}
        >
          <StatusBar tone={screen.statusBar} />
          {/* eslint-disable-next-line @next/next/no-img-element -- static export: images aren't optimised */}
          <img
            src={getPath(screen.src)}
            alt=""
            decoding="async"
            className="absolute inset-x-0 bottom-0 block w-full"
            style={{ height: pct(DISPLAY.height - DISPLAY.statusBar, DISPLAY.height) }}
          />
          <span
            className="absolute rounded-full bg-black"
            style={{
              left: pct(ISLAND.x - DISPLAY.x, DISPLAY.width),
              top: pct(ISLAND.y - DISPLAY.y, DISPLAY.height),
              width: pct(ISLAND.width, DISPLAY.width),
              height: pct(ISLAND.height, DISPLAY.height),
            }}
          />
        </div>
      ))}
    </div>
  );
}
