"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { TERMS, type GlossaryTerm } from "@/app/Glossary/terms";

const LETTERS = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

/** Bar key for a term: "#" for anything starting with a digit, otherwise its first letter. */
const barKey = (term: string) => {
  const first = term.charAt(0).toUpperCase();
  return /[0-9]/.test(first) ? "#" : first;
};

const groupId = (heading: string) => `glossary-${heading === "#" ? "num" : heading}`;

type Group = { heading: string; key: string; terms: GlossaryTerm[] };

function groupTerms(terms: GlossaryTerm[]): Group[] {
  const sorted = [...terms].sort((a, b) => a.term.localeCompare(b.term, "en", { numeric: true }));
  const groups: Group[] = [];
  for (const term of sorted) {
    const heading = term.term.charAt(0).toUpperCase();
    const last = groups[groups.length - 1];
    if (last && last.heading === heading) last.terms.push(term);
    else groups.push({ heading, key: barKey(term.term), terms: [term] });
  }
  return groups;
}

export default function GlossaryList() {
  const [query, setQuery] = useState("");
  const [atEnd, setAtEnd] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? TERMS.filter((t) => t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q))
      : TERMS;
    return groupTerms(matches);
  }, [query]);

  const available = useMemo(() => new Set(groups.map((g) => g.key)), [groups]);

  // The letter strip scrolls sideways when it doesn't fit; the arrow pages it.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const update = () => {
      setOverflowing(strip.scrollWidth > strip.clientWidth + 1);
      setAtEnd(strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1);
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

  const pageStrip = () => {
    const strip = stripRef.current;
    if (!strip) return;
    strip.scrollBy({ left: atEnd ? -strip.scrollWidth : strip.clientWidth * 0.8, behavior: "smooth" });
  };

  const jumpTo = (key: string) => {
    const target = groups.find((g) => g.key === key);
    if (target) document.getElementById(groupId(target.heading))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="px-4 pb-24 pt-10 text-slate-900 sm:px-6 md:pt-12 lg:px-20">
      {/* Search + A–Z. Sticks under the navbar from md up so letters stay reachable. */}
      <div className="z-30 bg-white py-2 md:sticky md:top-[82px]">
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white md:flex-row md:items-stretch">
          <div className="p-3 md:w-[330px] md:shrink-0 md:border-r md:border-slate-200 md:p-4">
            <label htmlFor="glossary-search" className="sr-only">
              Search the glossary
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="glossary-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                autoComplete="off"
                className="h-12 w-full rounded-xl bg-slate-100 pl-12 pr-10 text-base text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:ring-2 focus:ring-[#0040DF]/25 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <nav aria-label="Jump to letter" className="flex min-w-0 flex-1 items-center border-t border-slate-200 md:border-t-0">
            <div
              ref={stripRef}
              className={`flex min-w-0 flex-1 items-center overflow-x-auto px-2 py-2 [scrollbar-width:none] md:px-4 lg:justify-between [&::-webkit-scrollbar]:hidden ${
                overflowing && !atEnd ? "[mask-image:linear-gradient(to_right,black_85%,transparent)]" : ""
              }`}
            >
              {LETTERS.map((letter) => {
                const enabled = available.has(letter);
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={!enabled}
                    onClick={() => jumpTo(letter)}
                    aria-label={letter === "#" ? "Terms starting with a number" : `Terms starting with ${letter}`}
                    className="flex h-10 min-w-8 shrink-0 items-center justify-center rounded-lg text-lg font-medium text-slate-900 transition-colors hover:bg-[#EEF3FF] hover:text-[#0040DF] disabled:cursor-default disabled:text-slate-300 disabled:hover:bg-transparent"
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
            {overflowing && (
              <button
                type="button"
                onClick={pageStrip}
                className="mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-900 transition-colors hover:bg-[#EEF3FF] hover:text-[#0040DF] md:mr-3"
                aria-label={atEnd ? "Show earlier letters" : "Show more letters"}
              >
                {atEnd ? <ArrowLeft className="h-5 w-5" aria-hidden="true" /> : <ArrowRight className="h-5 w-5" aria-hidden="true" />}
              </button>
            )}
          </nav>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="py-20 text-center" role="status">
          <p className="text-lg font-semibold">No terms match “{query.trim()}”.</p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-4 text-sm font-semibold text-[#0040DF] underline-offset-4 hover:underline"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-14 md:mt-14 md:space-y-16">
          {groups.map((group) => (
            <div key={group.heading} id={groupId(group.heading)} className="scroll-mt-24 md:scroll-mt-[200px]">
              <h2 className="text-[44px] font-bold leading-none text-[#0040DF] md:text-5xl">{group.heading}</h2>
              <div className="mt-6 space-y-4 md:mt-8">
                {group.terms.map((item) => (
                  <article key={item.term} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:px-9">
                    <span className="inline-block rounded-md bg-[#DCE9FF] px-4 py-2 text-sm font-medium text-[#1D4ED8]">
                      {item.category}
                    </span>
                    <h3 className="mt-5 text-2xl font-bold tracking-tight md:mt-6 md:text-[28px]">{item.term}</h3>
                    <p className="mt-3 max-w-4xl text-[15px] leading-relaxed text-slate-600 md:mt-4 md:text-base">
                      {item.definition}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
