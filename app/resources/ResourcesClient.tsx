"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Search, X } from "lucide-react";
import { getPath } from "@/utils/helper";
import type { ResourceHubContent, ResourceHubResource } from "@/lib/cms/types";

const PAGE_SIZE = 9;

function ResourceCover({ resource, compact = false }: { resource: ResourceHubResource; compact?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden ${compact ? "aspect-[16/9]" : "aspect-[16/10]"}`}
      style={{ backgroundColor: resource.accentColor }}
    >
      {resource.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- CMS assets may be hosted outside Next Image domains.
        <img
          src={getPath(resource.imageUrl)}
          alt={resource.imageAlt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="h-full w-full"
          style={{
            backgroundImage: "radial-gradient(circle at 75% 20%, rgba(255,255,255,.26), transparent 30%), linear-gradient(135deg, transparent 40%, rgba(255,255,255,.15))",
          }}
        />
      )}
      {!compact && (
        <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
          {resource.category}
        </span>
      )}
    </div>
  );
}

function ResourceCard({
  resource,
  onSelect,
}: {
  resource: ResourceHubResource;
  onSelect: (resource: ResourceHubResource) => void;
}) {
  const cardContent = (
    <>
      <ResourceCover resource={resource} compact />
      <div className="flex min-h-[178px] flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#0753D7]">{resource.category}</p>
        <h3 className="mt-2 text-lg font-semibold leading-snug text-slate-950">{resource.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{resource.summary}</p>
        <span className="mt-auto flex items-center justify-between pt-5 text-sm font-medium text-[#0753D7]">
          Read resource
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
    </>
  );

  return resource.externalUrl ? (
    <a
      href={resource.externalUrl}
      target="_blank"
      rel="noreferrer"
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
    >
      {cardContent}
    </a>
  ) : (
    <button
      type="button"
      onClick={() => onSelect(resource)}
      className="group w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:-translate-y-1 hover:shadow-lg"
    >
      {cardContent}
    </button>
  );
}

function SpotlightCard({
  resource,
  onSelect,
}: {
  resource: ResourceHubResource;
  onSelect: (resource: ResourceHubResource) => void;
}) {
  const content = (
    <>
      <ResourceCover resource={resource} />
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#0753D7]">{resource.category}</p>
        <h3 className="mt-2 text-lg font-semibold leading-snug text-slate-950">{resource.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{resource.summary}</p>
      </div>
    </>
  );
  const className = "group w-[min(84vw,390px)] shrink-0 snap-start overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:shadow-lg";

  return resource.externalUrl ? (
    <a href={resource.externalUrl} target="_blank" rel="noreferrer" className={className}>{content}</a>
  ) : (
    <button type="button" onClick={() => onSelect(resource)} className={className}>{content}</button>
  );
}

export default function ResourcesClient({ content }: { content: ResourceHubContent }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedResource, setSelectedResource] = useState<ResourceHubResource | null>(null);

  const visibleResources = useMemo(() => {
    const search = query.trim().toLowerCase();
    return content.resources.filter((resource) =>
      (activeCategory === "All" || resource.category === activeCategory)
      && (!search || [resource.title, resource.summary, resource.category].some((value) => value.toLowerCase().includes(search))),
    );
  }, [activeCategory, content.resources, query]);
  const spotlight = visibleResources.filter((resource) => resource.featured).slice(0, 6);
  const recent = [...visibleResources].slice(0, 3);

  function chooseCategory(category: string) {
    setActiveCategory(category);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <main className="text-slate-950">
      <section className="px-5 pb-12 pt-16 sm:px-8 sm:pt-20 lg:px-16">
        <div className="mx-auto max-w-[1320px] text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0753D7]">FintecConnect Resources</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{content.title}</h1>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {content.description}
          </p>

          <div className="mt-10 flex items-center justify-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => chooseCategory("All")}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${activeCategory === "All" ? "bg-[#0753D7] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              All
            </button>
            {content.categories.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => chooseCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${activeCategory === category ? "bg-[#0753D7] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                {category}
              </button>
            ))}
            <ArrowDown aria-hidden="true" className="ml-1 h-4 w-4 shrink-0 -rotate-90 text-slate-500" />
          </div>
        </div>
      </section>

      {spotlight.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-5 pb-14 sm:px-8 lg:px-16">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Featured resources</h2>
            <div className="hidden gap-2 sm:flex">
              <a href="#all-resources" aria-label="Previous featured resources" className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100">
                <ArrowLeft className="h-4 w-4" />
              </a>
              <a href="#all-resources" aria-label="Next featured resources" className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100">
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 lg:-mx-16 lg:px-16 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {spotlight.map((resource) => (
              <SpotlightCard key={resource.id} resource={resource} onSelect={setSelectedResource} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1320px] px-5 pb-12 sm:px-8 lg:px-16">
        <div className="flex items-center gap-5">
          <h2 className="shrink-0 text-2xl font-semibold sm:text-3xl">{content.spotlightHeading}</h2>
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {recent.map((resource) => (
            <SpotlightCard key={`recent-${resource.id}`} resource={resource} onSelect={setSelectedResource} />
          ))}
        </div>
      </section>

      <section id="all-resources" className="mx-auto max-w-[1320px] px-5 pb-24 pt-8 sm:px-8 lg:px-16">
        <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#0753D7]">Explore the library</p>
            <h2 className="mt-2 text-3xl font-semibold">All Resources</h2>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search resources</span>
            <Search aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search resources"
              className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-11 pr-4 text-sm outline-none focus:border-[#0753D7] focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>

        {visibleResources.length === 0 ? (
          <p className="py-16 text-center text-slate-600">No resources match your search.</p>
        ) : (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleResources.slice(0, visibleCount).map((resource) => (
                <ResourceCard key={resource.id} resource={resource} onSelect={setSelectedResource} />
              ))}
            </div>
            {visibleResources.length > visibleCount && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  className="rounded-lg border border-[#0753D7] px-6 py-3 text-sm font-semibold text-[#0753D7] transition hover:bg-[#0753D7] hover:text-white"
                >
                  Load more
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {selectedResource && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedResource(null);
          }}
        >
          <article role="dialog" aria-modal="true" aria-labelledby="resource-dialog-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <ResourceCover resource={selectedResource} />
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-sm font-semibold text-[#0753D7]">{selectedResource.category}</p>
                  <h2 id="resource-dialog-title" className="mt-2 text-2xl font-bold">{selectedResource.title}</h2>
                </div>
                <button type="button" aria-label="Close resource" onClick={() => setSelectedResource(null)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-4 text-slate-600">{selectedResource.summary}</p>
              <div className="mt-6 whitespace-pre-wrap text-sm leading-7 text-slate-700">{selectedResource.body}</div>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
