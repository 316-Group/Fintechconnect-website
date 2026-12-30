"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import { ChevronDown, Search, Sparkles } from "lucide-react";
import { getPath } from "@/utils/helper";
import type { CmsProductUpdate, ProductArea } from "@/lib/cms/types";

const PERIODS = [
  { value: "30d", label: "Last 30 days", months: 1 },
  { value: "3m", label: "Last 3 months", months: 3 },
  { value: "6m", label: "Last 6 months", months: 6 },
  { value: "12m", label: "Last 12 months", months: 12 },
  { value: "all", label: "All time", months: null },
] as const;
type Period = (typeof PERIODS)[number]["value"];
const DEFAULT_PERIOD: Period = "6m";

/** Dates are calendar days, so they're read and shown in UTC (no shift by time zone). */
const dayOf = (date: string) => new Date(`${date}T00:00:00Z`);
const shortDate = (date: string) =>
  dayOf(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const monthKey = (date: string) => date.slice(0, 7);
const monthLabel = (date: string, withYear: boolean) =>
  dayOf(date).toLocaleDateString("en-US", {
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  });

// Today, for the Period filter. The server (and a static export's build) has no "today" of the
// visitor's, so it renders every update and the filter applies once the page is in the browser.
const DAY_MS = 86_400_000;
const subscribeNever = () => () => {};
const today = () => Math.floor(Date.now() / DAY_MS) * DAY_MS;
const noToday = () => null;

function inPeriod(date: string, period: Period, now: number | null) {
  const months =
    PERIODS.find((option) => option.value === period)?.months ?? null;
  if (months === null || now === null) return true;
  const start = new Date(now);
  if (period === "30d") start.setUTCDate(start.getUTCDate() - 30);
  else start.setUTCMonth(start.getUTCMonth() - months);
  return dayOf(date).getTime() >= start.getTime();
}

/* ─────────────────────────── Sidebar controls ─────────────────────────── */

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="h-[54px] w-full cursor-pointer appearance-none rounded-md border border-slate-200 bg-white pl-5 pr-10 text-[15px] text-slate-900 outline-none transition focus:border-[#0040DF]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-700"
      />
    </div>
  );
}

function FilterHeading({
  title,
  onClear,
  canClear,
}: {
  title: string;
  onClear: () => void;
  canClear: boolean;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-base font-medium text-slate-900">{title}</h3>
      <button
        type="button"
        onClick={onClear}
        disabled={!canClear}
        className="text-sm text-slate-700 hover:text-[#0040DF] disabled:cursor-default disabled:text-slate-400"
      >
        Clear all
      </button>
    </div>
  );
}

/* ─────────────────────────────── Entries ─────────────────────────────── */

const ART_FRAME =
  "aspect-[186/152] w-full overflow-hidden rounded-md bg-[#EEF1FD] md:w-[42%] md:max-w-[300px] md:shrink-0";

function UpdateArt({ update }: { update: CmsProductUpdate }) {
  if (update.imageUrl) {
    return (
      <div className={ART_FRAME}>
        {/* eslint-disable-next-line @next/next/no-img-element -- CMS assets may be hosted outside Next Image domains. */}
        <img
          src={getPath(update.imageUrl)}
          alt={update.imageTitle}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${ART_FRAME} flex flex-col`}
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,64,223,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,64,223,0.05) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    >
      <p className="pt-4 text-center text-sm font-semibold text-slate-900 md:text-[15px]">
        {update.imageTitle}
      </p>
      <div className="flex min-h-0 flex-1 items-center justify-center p-4">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-[#0040DF] shadow-[0_8px_24px_-8px_rgba(0,64,223,0.35)]">
          <Sparkles className="h-7 w-7" />
        </span>
      </div>
    </div>
  );
}

function UpdateCard({ update }: { update: CmsProductUpdate }) {
  return (
    <li id={update.id} className="relative scroll-mt-32 pl-10 sm:pl-12">
      {/* The entry's dot on the timeline, level with the date */}
      <span
        aria-hidden="true"
        className="absolute left-[5px] top-[26px] h-3 w-3 rounded-full bg-slate-300"
      />
      <article className="flex flex-col-reverse gap-5 rounded-lg border border-slate-100 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] md:flex-row md:gap-6">
        <div className="min-w-0 flex-1">
          <time dateTime={update.date} className="text-[15px] text-slate-900">
            {shortDate(update.date)}
          </time>
          <h4 className="mt-4 text-base font-semibold text-slate-900 md:mt-6">
            {update.title}
          </h4>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {update.description}
          </p>
          <span className="mt-5 inline-block rounded-sm bg-[#E3E8F4] px-4 py-1.5 text-xs font-medium text-[#0040DF]">
            {update.tag}
          </span>
        </div>
        <UpdateArt update={update} />
      </article>
    </li>
  );
}

/* ─────────────────────────────── Timeline ─────────────────────────────── */

export default function UpdatesTimeline({
  updates,
}: {
  updates: CmsProductUpdate[];
}) {
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState<ProductArea | "all">("all");
  const [period, setPeriod] = useState<Period>(DEFAULT_PERIOD);
  const now = useSyncExternalStore(subscribeNever, today, noToday);

  const products = useMemo(
    () => [...new Set(updates.map((update) => update.product))] as ProductArea[],
    [updates],
  );

  const months = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = [...updates]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter(
        (update) =>
          (product === "all" || update.product === product) &&
          inPeriod(update.date, period, now) &&
          (!q ||
            [update.title, update.description, update.tag, update.product].some(
              (text) => text.toLowerCase().includes(q),
            )),
      );
    const groups: { key: string; updates: CmsProductUpdate[] }[] = [];
    for (const update of shown) {
      const last = groups[groups.length - 1];
      if (last?.key === monthKey(update.date)) last.updates.push(update);
      else groups.push({ key: monthKey(update.date), updates: [update] });
    }
    return groups;
  }, [updates, query, product, period, now]);

  // Months show their year once the list reaches back past this year.
  const newestYear = updates.reduce(
    (year, update) => (update.date.slice(0, 4) > year ? update.date.slice(0, 4) : year),
    "",
  );
  const filtered =
    query.trim() !== "" || product !== "all" || period !== DEFAULT_PERIOD;

  return (
    <section className="px-6 pb-24 text-slate-900 lg:px-20">
      <div className="grid gap-10 lg:grid-cols-[228px_minmax(0,1fr)] lg:gap-12 xl:gap-20">
        {/* Search and filters */}
        <aside className="relative lg:pr-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-[-24px] hidden w-8 bg-gradient-to-l from-[#EEF2FB] to-transparent lg:block"
          />
          <div className="space-y-8 lg:sticky lg:top-28 lg:pt-4">
            <label className="relative block">
              <span className="sr-only">Search updates</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                className="h-[54px] w-full rounded-md border border-slate-200 bg-white pl-12 pr-4 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-[#0040DF]"
              />
            </label>

            <div>
              <FilterHeading
                title="Filters"
                canClear={product !== "all"}
                onClear={() => setProduct("all")}
              />
              <FilterSelect
                label="Product"
                value={product}
                onChange={setProduct}
                options={[
                  { value: "all", label: "Product" },
                  ...products.map((item) => ({ value: item, label: item })),
                ]}
              />
            </div>

            <div>
              <FilterHeading
                title="Period"
                canClear={period !== "all"}
                onClear={() => setPeriod("all")}
              />
              <FilterSelect
                label="Period"
                value={period}
                onChange={setPeriod}
                options={[...PERIODS]}
              />
            </div>
          </div>
        </aside>

        {/* All updates, newest first, by month */}
        <div className="min-w-0 lg:pt-4">
          <h2 className="text-2xl font-medium text-slate-900">
            All updates &amp; Releases
          </h2>

          {months.length === 0 ? (
            <div className="mt-10 rounded-lg border border-dashed border-slate-200 px-6 py-14 text-center">
              <p className="text-base font-medium text-slate-900">
                No updates match your filters
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Try another search, product or period.
              </p>
              {filtered && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setProduct("all");
                    setPeriod("all");
                  }}
                  className="mt-5 rounded-md bg-[#0040DF] px-4 py-2 text-sm font-medium text-white hover:bg-[#0036bd]"
                >
                  Show all updates
                </button>
              )}
            </div>
          ) : (
            <div className="relative mt-10">
              {/* The timeline's line, from the first month's ring to the last card */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-[10.5px] top-3 w-px bg-slate-300"
              />
              {months.map((month) => (
                <section
                  key={month.key}
                  aria-label={monthLabel(month.updates[0].date, true)}
                  className="relative pb-10 last:pb-0"
                >
                  <h3 className="flex items-center gap-5 text-lg font-semibold text-slate-900">
                    <span
                      aria-hidden="true"
                      className="relative grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-[#0040DF] bg-white"
                    >
                      <span className="h-3 w-3 rounded-full bg-[#0040DF]" />
                    </span>
                    {monthLabel(
                      month.updates[0].date,
                      month.key.slice(0, 4) !== newestYear,
                    )}
                  </h3>
                  <ol className="mt-6 space-y-6">
                    {month.updates.map((update) => (
                      <UpdateCard key={update.id} update={update} />
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
