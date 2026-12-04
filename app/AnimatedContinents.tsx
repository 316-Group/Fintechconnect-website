"use client";

import React, { useEffect, useRef, useState } from "react";
import { getPath } from "@/utils/helper";

/**
 * The dotted continents map, drifting left to right on a seamless loop with a gentle fade pulse.
 * Two copies of the image sit side by side; the edge mask fades continents in and out as they pass.
 * Pauses while off screen and stays still for reduced-motion users.
 *
 * Size and position it with `className` like you would the plain <img>: it keeps the image's
 * 1440×374 proportions.
 *
 * Tuning: drift speed (90s), pulse speed (7s), dimmest pulse opacity (0.45), edge fade width (18%).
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
      <div className="continents-map aspect-[1440/374] overflow-hidden" data-paused={onScreen ? undefined : ""}>
        <div className="continents-pulse h-full">
          <div className="continents-track flex h-full w-[200%]">
            {[0, 1].map((copy) => (
              <img
                key={copy}
                src={getPath("/continents.png")}
                alt=""
                width={1440}
                height={374}
                draggable={false}
                className="block h-full w-1/2"
              />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .continents-map {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%);
        }
        .continents-track { animation: continents-drift 90s linear infinite; will-change: transform; }
        .continents-pulse { animation: continents-pulse 7s ease-in-out infinite; }
        .continents-map[data-paused] .continents-track,
        .continents-map[data-paused] .continents-pulse { animation-play-state: paused; }
        @keyframes continents-drift { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        @keyframes continents-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
        @media (prefers-reduced-motion: reduce) {
          .continents-track, .continents-pulse { animation: none; }
          .continents-track { transform: translateX(-25%); }
        }
      `}</style>
    </div>
  );
}
