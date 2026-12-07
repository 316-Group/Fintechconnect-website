"use client";

import React, { useEffect, useRef, useState } from "react";
import { getPath } from "@/utils/helper";

/**
 * The dotted continents map with a gentle fade pulse. It stays in place (no scrolling).
 * Pauses while off screen and stays still for reduced-motion users.
 *
 * Size and position it with `className` like you would the plain <img>: it keeps the image's
 * 1440×374 proportions.
 *
 * Tuning: pulse speed (4s), dimmest pulse opacity (0.45).
 */
export default function AnimatedContinents({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <div className="continents-map aspect-[1440/374]" data-paused={onScreen ? undefined : ""}>
        <img
          src={getPath("/continents.png")}
          alt=""
          width={1440}
          height={374}
          draggable={false}
          className="continents-pulse block h-full w-full"
        />
      </div>

      <style>{`
        .continents-pulse { animation: continents-pulse 4s ease-in-out infinite; }
        .continents-map[data-paused] .continents-pulse { animation-play-state: paused; }
        @keyframes continents-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
        @media (prefers-reduced-motion: reduce) {
          .continents-pulse { animation: none; }
        }
      `}</style>
    </div>
  );
}
