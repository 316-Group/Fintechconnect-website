"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Diagram, OFFERINGS } from "@/app/HowItWorks/Connect";
import { getPath } from "@/utils/helper";
import { FEATURED, type FeaturedUpdate } from "@/app/productupdates/updates";

/** The blue behind the ecosystem diagram (the diagram's hub patch uses the same colour). */
const DIAGRAM_BLUE = "#0B2FD6";

function FeaturedArt({ item }: { item: FeaturedUpdate }) {
  if (item.art === "diagram") {
    return (
      <div className="flex h-full items-center justify-center px-6" style={{ background: DIAGRAM_BLUE }}>
        <Diagram offering={OFFERINGS[0]} tone="blue" className="block h-full w-full max-w-[420px]" />
      </div>
    );
  }
  if (item.image) {
    // eslint-disable-next-line @next/next/no-img-element -- static export: images aren't optimised
    return <img src={getPath(item.image)} alt="" className="h-full w-full object-cover" />;
  }
  // Placeholder until the artwork is added (set `image` in updates.ts).
  const Icon = item.icon;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-black text-white/60">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10">
        <Icon className="h-6 w-6" />
      </span>
      <span className="text-xs">Image coming soon</span>
    </div>
  );
}

function FeaturedCard({ item }: { item: FeaturedUpdate }) {
  const body = (
    <>
      <div className="aspect-[330/188] overflow-hidden">
        <FeaturedArt item={item} />
      </div>
      <div className="px-6 pb-10 pt-7">
        <h3 className="text-xl font-semibold text-slate-900">{item.title}</h3>
        <p className="mt-4 max-w-[330px] text-sm leading-relaxed text-slate-700">{item.description}</p>
      </div>
    </>
  );
  const className =
    "block w-[85%] shrink-0 snap-start overflow-hidden rounded-lg border border-slate-200 bg-white sm:w-[calc(50%-10px)]";
  return item.updateId ? (
    <a href={`#${item.updateId}`} className={`${className} transition-shadow hover:shadow-md`}>
      {body}
    </a>
  ) : (
    <article className={className}>{body}</article>
  );
}

export default function UpdatesHero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  // The arrows page the cards; each one is off when there's nothing more that way.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () =>
      setEdges({
        start: track.scrollLeft <= 1,
        end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1,
      });
    update();
    track.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!track || !card) return;
    track.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: "smooth" });
  };

  const arrow =
    "grid h-8 w-8 place-items-center rounded-full border border-slate-900 text-slate-900 transition hover:bg-slate-900 hover:text-white disabled:pointer-events-none disabled:opacity-30";

  return (
    <section className="px-6 pb-16 pt-14 text-slate-900 md:pt-20 lg:px-20 lg:pb-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
        <div className="lg:pt-6">
          <p className="text-base font-medium text-[#0040DF] md:text-lg">Product Updates</p>
          <h1 className="mt-5 text-[40px] font-bold leading-tight tracking-tight md:text-5xl">What&rsquo;s new</h1>
          <p className="mt-6 max-w-[420px] text-base leading-relaxed text-slate-800 md:text-xl">
            Discover the latest feature releases, improvements, and updates on web, desktop and mobile apps.
          </p>
          <div className="mt-10 flex gap-1.5">
            <button type="button" aria-label="Previous" onClick={() => page(-1)} disabled={edges.start} className={arrow}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Next" onClick={() => page(1)} disabled={edges.end} className={arrow}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          aria-label="Featured updates"
          className="-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-6 px-6 [scrollbar-width:none] lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {FEATURED.map((item) => (
            <FeaturedCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
