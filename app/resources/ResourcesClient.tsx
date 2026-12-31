"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { ResourceBanner } from "./ResourceBanner";
import type { ResourceHubContent, ResourceHubResource } from "@/lib/cms/types";

const PAGE_SIZE = 12;

function ResourceCard({ resource }: { resource: ResourceHubResource }) {
  const inner = (
    <>
      <div className="p-2.5 pb-0">
        <ResourceBanner resource={resource} variant="card" />
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-slate-900">
          {resource.title}
        </h3>
        <ArrowRight
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-[#0A63F8] transition-transform group-hover:translate-x-0.5"
        />
      </div>
    </>
  );

  const className =
    "group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md";

  return resource.externalUrl ? (
    <a
      href={resource.externalUrl}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {inner}
    </a>
  ) : (
    <Link href={`/resources/${resource.slug}`} className={className}>
      {inner}
    </Link>
  );
}

function SpotlightCard({ resource }: { resource: ResourceHubResource }) {
  const inner = (
    <>
      <ResourceBanner resource={resource} variant="spotlight" />
      <div className="mt-3.5 flex items-center justify-between gap-4 px-0.5">
        <h3 className="line-clamp-1 text-sm font-medium text-slate-900 sm:text-[15px]">
          {resource.title}
        </h3>
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#0A63F8] text-white transition-transform group-hover:translate-x-0.5">
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </span>
      </div>
    </>
  );

  const className =
    "group block w-[min(86vw,680px)] shrink-0 snap-start text-left";

  return resource.externalUrl ? (
    <a
      href={resource.externalUrl}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {inner}
    </a>
  ) : (
    <Link href={`/resources/${resource.slug}`} className={className}>
      {inner}
    </Link>
  );
}

export default function ResourcesClient({
  content,
}: {
  content: ResourceHubContent;
}) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const visibleResources = useMemo(() => {
    const search = query.trim().toLowerCase();
    return content.resources.filter(
      (resource) =>
        (activeCategory === "All" || resource.category === activeCategory) &&
        (!search ||
          [resource.title, resource.summary, resource.category].some((value) =>
            value.toLowerCase().includes(search),
          )),
    );
  }, [activeCategory, content.resources, query]);

  const spotlight = useMemo(() => {
    const featured = content.resources.filter((r) => r.featured);
    return featured.length > 0 ? featured : content.resources.slice(0, 3);
  }, [content.resources]);

  function chooseCategory(category: string) {
    setActiveCategory(category);
    setVisibleCount(PAGE_SIZE);
  }

  function scrollSpotlight() {
    const track = spotlightRef.current;
    if (!track) return;
    track.scrollBy({ left: Math.min(track.clientWidth * 0.85, 700), behavior: "smooth" });
  }

  return (
    <main className="bg-white text-slate-950">
      {/* Hero */}
      <section className="px-5 pb-12 pt-14 sm:px-8 sm:pt-20 lg:px-14">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#0A63F8] sm:text-5xl lg:text-[54px]">
            {content.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
            {content.description}
          </p>
        </div>
      </section>

      {/* New and Spotlight */}
      {spotlight.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-5 pb-14 sm:px-8 lg:px-14">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              {content.spotlightHeading}
            </h2>
            <button
              type="button"
              onClick={scrollSpotlight}
              aria-label="Scroll spotlight resources right"
              className="inline-flex items-center gap-1 text-slate-900 transition hover:text-[#0A63F8]"
            >
              <span className="hidden h-px w-10 bg-current sm:inline-block" />
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div
            ref={spotlightRef}
            className="-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:-mx-14 lg:px-14 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {spotlight.map((resource) => (
              <SpotlightCard key={`spotlight-${resource.id}`} resource={resource} />
            ))}
          </div>
        </section>
      )}

      {/* Category pill bar */}
      <section className="mx-auto max-w-[1320px] px-5 pb-12 sm:px-8 lg:px-14">
        <div className="flex items-center justify-between gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex flex-1 items-center justify-between gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => chooseCategory("All")}
              className={`shrink-0 rounded-lg px-5 py-2 text-sm font-medium transition ${
                activeCategory === "All"
                  ? "bg-slate-100 text-[#0A63F8]"
                  : "text-slate-800 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              All
            </button>
            {content.categories.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => chooseCategory(category)}
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeCategory === category
                    ? "bg-slate-100 text-[#0A63F8]"
                    : "text-slate-800 hover:bg-slate-50 hover:text-slate-950"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          <ArrowRight
            aria-hidden="true"
            className="ml-2 mr-1 h-4 w-4 shrink-0 text-slate-700"
          />
        </div>
      </section>

      {/* All Resources grid */}
      <section
        id="all-resources"
        className="mx-auto max-w-[1320px] px-5 pb-24 sm:px-8 lg:px-14"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-700">
            All Resources
          </h2>
          <label className="relative block w-full sm:max-w-[360px]">
            <span className="sr-only">Search resources</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search"
              className="h-10 w-full rounded-lg border border-transparent bg-slate-100/90 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0A63F8] focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>

        {visibleResources.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">
            No resources match your search.
          </p>
        ) : (
          <>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleResources.slice(0, visibleCount).map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
            {visibleResources.length > visibleCount && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Load more
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
