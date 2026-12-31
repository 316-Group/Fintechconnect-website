"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { getPath } from "@/utils/helper";
import { ResourceBanner } from "../ResourceBanner";
import type { ResourceHubResource } from "@/lib/cms/types";

function renderParagraphs(text: string | undefined) {
  if (!text?.trim()) return null;
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((paragraph, i) => (
      <p
        key={i}
        className="text-[14px] leading-[1.75] text-slate-600 sm:text-[15px]"
      >
        {paragraph}
      </p>
    ));
}

function ArticleLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href || "/"} className={className}>
      {children}
    </Link>
  );
}

export default function ResourceArticleClient({
  resource,
  related,
}: {
  resource: ResourceHubResource;
  related: ResourceHubResource[];
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const sections = resource.sections ?? [];
  const tableRows = resource.tableRows ?? [];
  const faqs = resource.faqs ?? [];
  const author = resource.author || "FintecConnect Editorial";
  const hasStructuredContent = Boolean(
    resource.introduction?.trim() ||
      sections.length > 0 ||
      tableRows.length > 0 ||
      resource.callout ||
      resource.conclusion?.trim(),
  );

  return (
    <main className="bg-white pb-24 pt-6 text-slate-950 sm:pt-10">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Hero Banner */}
        <ResourceBanner resource={resource} variant="hero" />

        {/* Author & Meta bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#0A63F8] text-[10px] font-bold text-white">
              FC
            </span>
            <span className="font-semibold text-slate-800">{author}</span>
            <span aria-hidden="true">·</span>
            <span>Category: {resource.category}</span>
          </div>
          {resource.audience && (
            <p className="text-xs text-slate-500">
              Audience: {resource.audience}
            </p>
          )}
        </div>

        {/* Full Article Title */}
        <h1 className="mt-6 text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-[30px]">
          {resource.title}
        </h1>

        {/* Main 2-column content + sticky sidebar */}
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
          {/* Article body */}
          <article className="min-w-0 space-y-10">
            {/* Introduction */}
            {resource.introduction?.trim() && (
              <section className="space-y-4">
                <h2 className="text-base font-bold text-slate-900">
                  Introduction
                </h2>
                {renderParagraphs(resource.introduction)}
              </section>
            )}

            {/* Fallback body when no structured article sections are configured */}
            {!hasStructuredContent && resource.body?.trim() && (
              <section className="space-y-4">
                {renderParagraphs(resource.body)}
              </section>
            )}

            {/* Summary / Comparison Table */}
            {tableRows.length > 0 && (
              <section>
                {resource.tableTitle && (
                  <h2 className="mb-5 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                    {resource.tableTitle}
                  </h2>
                )}
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                  <table className="w-full min-w-[540px] border-separate border-spacing-y-1.5 text-left text-xs sm:text-[13px]">
                    <thead>
                      <tr>
                        <th className="rounded-full bg-slate-100 px-4 py-2 text-center text-xs font-semibold text-slate-700">
                          {resource.tableColumns?.[0] || "Layer"}
                        </th>
                        <th className="px-2" aria-hidden="true" />
                        <th className="rounded-full bg-slate-950 px-4 py-2 text-center text-xs font-semibold text-white">
                          {resource.tableColumns?.[1] || "Core Responsibility"}
                        </th>
                        <th className="px-2" aria-hidden="true" />
                        <th className="rounded-full bg-[#0A63F8] px-4 py-2 text-center text-xs font-semibold text-white">
                          {resource.tableColumns?.[2] || "Scale Outcome"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableRows.map((row, index) => (
                        <tr
                          key={index}
                          className={
                            row.highlight
                              ? "bg-[#0A63F8] text-white"
                              : "bg-slate-50/70 text-slate-700"
                          }
                        >
                          <td
                            className={`rounded-l-lg px-4 py-3.5 font-semibold ${
                              row.highlight ? "text-white" : "text-slate-900"
                            }`}
                          >
                            {row.col1}
                          </td>
                          <td className="px-1" aria-hidden="true" />
                          <td className="px-4 py-3.5">{row.col2}</td>
                          <td className="px-1" aria-hidden="true" />
                          <td className="rounded-r-lg px-4 py-3.5">
                            {row.col3}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Structured Sections */}
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28 space-y-4"
              >
                <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-[23px]">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph, pIndex) => (
                  <p
                    key={pIndex}
                    className="text-[14px] leading-[1.75] text-slate-600 sm:text-[15px]"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    {section.bulletsTitle && (
                      <h3 className="text-sm font-bold text-slate-900">
                        {section.bulletsTitle}
                      </h3>
                    )}
                    <ul className="space-y-1.5 pl-4 text-[14px] leading-relaxed text-slate-600 sm:text-[15px]">
                      {section.bullets.map((bullet, bIndex) => (
                        <li key={bIndex} className="list-disc marker:text-slate-400">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {section.closing && (
                  <p className="text-[14px] leading-[1.75] text-slate-600 sm:text-[15px]">
                    {section.closing}
                  </p>
                )}
                {section.ctaLabel && section.ctaUrl && (
                  <div className="flex justify-center pt-5">
                    <ArticleLink
                      href={section.ctaUrl}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0A63F8] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0851cc] sm:text-sm"
                    >
                      {section.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </ArticleLink>
                  </div>
                )}
              </section>
            ))}

            {/* Highlight Callout Box ("How FintecConnect Helps") */}
            {resource.callout && (
              <section className="rounded-2xl border border-blue-100 bg-slate-50/80 p-6 sm:p-8">
                <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                  {resource.callout.title}
                </h2>
                <p className="mt-3 text-[14px] leading-[1.7] text-slate-600">
                  {resource.callout.intro}
                </p>
                {resource.callout.listTitle && (
                  <p className="mt-5 text-sm font-bold text-slate-900">
                    {resource.callout.listTitle}
                  </p>
                )}
                <ul className="mt-4 space-y-3">
                  {resource.callout.items.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-600 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0A63F8]" />
                      <span>
                        <strong className="font-semibold text-slate-900">
                          {item.label}:
                        </strong>{" "}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
                {resource.callout.closing && (
                  <p className="mt-5 text-[13px] leading-[1.7] text-slate-600 sm:text-sm">
                    {resource.callout.closing}
                  </p>
                )}
              </section>
            )}

            {/* Conclusion */}
            {resource.conclusion?.trim() && (
              <section className="space-y-4">
                <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                  Conclusion
                </h2>
                {renderParagraphs(resource.conclusion)}
              </section>
            )}

            {/* Dark CTA Banner */}
            {resource.ctaBanner && (
              <section className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#04070D] px-7 py-7 text-white sm:flex-row sm:items-center sm:px-9 sm:py-8">
                <div className="max-w-lg">
                  <h2 className="text-lg font-bold leading-snug sm:text-xl">
                    {resource.ctaBanner.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {resource.ctaBanner.description}
                  </p>
                </div>
                <ArticleLink
                  href={resource.ctaBanner.buttonUrl}
                  className="shrink-0 rounded-full bg-[#0A63F8] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0851cc] sm:text-sm"
                >
                  {resource.ctaBanner.buttonLabel}
                </ArticleLink>
              </section>
            )}

            {/* FAQ Accordion */}
            {faqs.length > 0 && (
              <section>
                <h2 className="mb-5 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                  {resource.faqHeading || "Frequently Asked Questions"}
                </h2>
                <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  {faqs.map((faq, index) => {
                    const isOpen = openFaq === index;
                    return (
                      <div key={index}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : index)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50"
                        >
                          <span>{faq.question}</span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </article>

          {/* Sticky Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            {resource.sidebarCard && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0A63F8] to-[#1D4ED8] p-4 text-white">
                  <p className="text-center text-sm font-semibold leading-snug">
                    {resource.sidebarCard.title}
                  </p>
                  {resource.sidebarCard.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- CMS assets may be hosted outside Next Image domains.
                    <img
                      src={getPath(resource.sidebarCard.imageUrl)}
                      alt={resource.sidebarCard.title}
                      className="mt-3 aspect-[4/3] w-full rounded-lg object-cover shadow-md"
                    />
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 px-1 pb-1">
                  <span className="text-xs font-semibold text-slate-800">
                    {resource.sidebarCard.caption}
                  </span>
                  <ArticleLink
                    href={resource.sidebarCard.buttonUrl}
                    className="rounded-full bg-[#0A63F8] px-4 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#0851cc]"
                  >
                    {resource.sidebarCard.buttonLabel}
                  </ArticleLink>
                </div>
              </div>
            )}

            {sections.length > 0 && (
              <nav
                aria-label="In this guide"
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  In this guide
                </p>
                <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="block leading-snug transition hover:text-[#0A63F8]"
                      >
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>
        </div>

        {/* You might also like these */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-slate-200 pt-12">
            <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              You might also like these
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => {
                const cardInner = (
                  <>
                    <div className="p-2.5 pb-0">
                      <ResourceBanner resource={item} variant="card" />
                    </div>
                    <div className="flex items-center justify-between gap-3 px-4 py-4">
                      <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-slate-900">
                        {item.title}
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
                return item.externalUrl ? (
                  <a
                    key={item.id}
                    href={item.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={className}
                  >
                    {cardInner}
                  </a>
                ) : (
                  <Link
                    key={item.id}
                    href={`/resources/${item.slug}`}
                    className={className}
                  >
                    {cardInner}
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
