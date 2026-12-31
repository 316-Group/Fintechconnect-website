"use client";

import React from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type {
  ResourceArticleCallout,
  ResourceArticleCtaBanner,
  ResourceArticleFaq,
  ResourceArticleSection,
  ResourceArticleSidebarCard,
  ResourceArticleTableRow,
  ResourceHubResource,
} from "@/lib/cms/types";

function slugify(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || `section-${Date.now().toString(36)}`;
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

const inputCls =
  "h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#0753D7] focus:ring-2 focus:ring-blue-100";
const textareaCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#0753D7] focus:ring-2 focus:ring-blue-100";
const labelCls =
  "mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-600";
const smallBtnCls =
  "inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50";
const iconBtnCls =
  "rounded-md border border-slate-300 p-1 text-slate-600 hover:bg-slate-50 disabled:opacity-40";

export default function ResourceArticleEditor({
  resource,
  onChange,
}: {
  resource: ResourceHubResource;
  onChange: (patch: Partial<ResourceHubResource>) => void;
}) {
  const tableRows = resource.tableRows ?? [];
  const tableCols = resource.tableColumns ?? ["Layer", "Core Responsibility", "Scale Outcome"];
  const sections = resource.sections ?? [];
  const faqs = resource.faqs ?? [];

  function updateSection(index: number, patch: Partial<ResourceArticleSection>) {
    onChange({
      sections: sections.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    });
  }

  function addSection() {
    const nextNum = sections.length + 1;
    const title = `${nextNum}. New Section`;
    onChange({
      sections: [
        ...sections,
        {
          id: slugify(`section-${nextNum}-${Date.now().toString(36)}`),
          title,
          paragraphs: [""],
          bulletsTitle: "",
          bullets: [],
          closing: "",
          ctaLabel: "",
          ctaUrl: "",
        },
      ],
    });
  }

  function updateTableRow(index: number, patch: Partial<ResourceArticleTableRow>) {
    onChange({
      tableRows: tableRows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });
  }

  function updateFaq(index: number, patch: Partial<ResourceArticleFaq>) {
    onChange({
      faqs: faqs.map((faq, i) => (i === index ? { ...faq, ...patch } : faq)),
    });
  }

  function updateCallout(patch: Partial<ResourceArticleCallout>) {
    const current = resource.callout ?? {
      title: "How FintecConnect Helps",
      intro: "",
      listTitle: "",
      items: [],
      closing: "",
    };
    onChange({ callout: { ...current, ...patch } });
  }

  function updateCtaBanner(patch: Partial<ResourceArticleCtaBanner>) {
    const current = resource.ctaBanner ?? {
      title: "Ready to build your next financial product?",
      description: "",
      buttonLabel: "Explore FintecConnect",
      buttonUrl: "/signup",
    };
    onChange({ ctaBanner: { ...current, ...patch } });
  }

  function updateSidebarCard(patch: Partial<ResourceArticleSidebarCard>) {
    const current = resource.sidebarCard ?? {
      title: "Modular Fintech Infrastructure for Scale",
      imageUrl: "",
      caption: "FintecConnect Platform",
      buttonLabel: "Explore",
      buttonUrl: "/HowItWorks",
    };
    onChange({ sidebarCard: { ...current, ...patch } });
  }

  return (
    <div className="mt-5 space-y-6 rounded-xl border border-blue-100 bg-slate-50/70 p-4 sm:p-5">
      <div>
        <h3 className="text-sm font-bold text-slate-900">
          Full-page article content (/resources/{resource.slug})
        </h3>
        <p className="text-xs text-slate-500">
          Build the hero banner, table, numbered sections, callout, CTA, FAQs, and sidebar card for this article.
        </p>
      </div>

      {/* Hero & Metadata */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
          Hero &amp; Metadata
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block">
            <span className={labelCls}>Banner Title (supports line breaks)</span>
            <textarea
              rows={2}
              value={resource.heroTitle ?? ""}
              placeholder={resource.title}
              onChange={(e) => onChange({ heroTitle: e.target.value })}
              className={textareaCls}
            />
          </label>
          <label className="block">
            <span className={labelCls}>Banner Subtitle</span>
            <input
              type="text"
              value={resource.subtitle ?? ""}
              placeholder="What You Need to Build and Scale"
              onChange={(e) => onChange({ subtitle: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className={labelCls}>Reading Time</span>
            <input
              type="text"
              value={resource.readingTime ?? ""}
              placeholder="8–10 minutes"
              onChange={(e) => onChange({ readingTime: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className={labelCls}>Author</span>
            <input
              type="text"
              value={resource.author ?? ""}
              placeholder="FintecConnect Editorial"
              onChange={(e) => onChange({ author: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>
        <label className="block">
          <span className={labelCls}>Audience</span>
          <input
            type="text"
            value={resource.audience ?? ""}
            placeholder="Fintech Founders, Product Managers, Developers and Financial Institutions"
            onChange={(e) => onChange({ audience: e.target.value })}
            className={inputCls}
          />
        </label>
      </div>

      {/* Introduction */}
      <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
          Introduction
        </p>
        <textarea
          rows={5}
          value={resource.introduction ?? ""}
          placeholder="Write intro paragraphs separated by a blank line..."
          onChange={(e) => onChange({ introduction: e.target.value })}
          className={textareaCls}
        />
      </div>

      {/* Comparison Table */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
            Summary Table ({tableRows.length} rows)
          </p>
          <button
            type="button"
            onClick={() =>
              onChange({
                tableColumns: tableCols,
                tableRows: [...tableRows, { col1: "", col2: "", col3: "", highlight: false }],
              })
            }
            className={smallBtnCls}
          >
            <Plus className="h-3.5 w-3.5" />
            Add row
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className={labelCls}>Table Heading</span>
            <input
              type="text"
              value={resource.tableTitle ?? ""}
              placeholder="Modern Fintech Infrastructure: Key Layers at a Glance"
              onChange={(e) => onChange({ tableTitle: e.target.value })}
              className={inputCls}
            />
          </label>
          {([0, 1, 2] as const).map((colIdx) => (
            <label key={colIdx} className="block">
              <span className={labelCls}>Column {colIdx + 1} Header</span>
              <input
                type="text"
                value={tableCols[colIdx]}
                onChange={(e) => {
                  const next: [string, string, string] = [...tableCols] as [string, string, string];
                  next[colIdx] = e.target.value;
                  onChange({ tableColumns: next });
                }}
                className={inputCls}
              />
            </label>
          ))}
        </div>
        {tableRows.map((row, rIdx) => (
          <div key={rIdx} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(row.highlight)}
                  onChange={(e) => updateTableRow(rIdx, { highlight: e.target.checked })}
                />
                Highlight row (blue)
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={rIdx === 0}
                  onClick={() => onChange({ tableRows: moveItem(tableRows, rIdx, -1) })}
                  className={iconBtnCls}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={rIdx === tableRows.length - 1}
                  onClick={() => onChange({ tableRows: moveItem(tableRows, rIdx, 1) })}
                  className={iconBtnCls}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ tableRows: tableRows.filter((_, i) => i !== rIdx) })}
                  className="rounded-md border border-slate-300 p-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              <input
                type="text"
                value={row.col1}
                placeholder="Column 1"
                onChange={(e) => updateTableRow(rIdx, { col1: e.target.value })}
                className={inputCls}
              />
              <input
                type="text"
                value={row.col2}
                placeholder="Column 2"
                onChange={(e) => updateTableRow(rIdx, { col2: e.target.value })}
                className={inputCls}
              />
              <input
                type="text"
                value={row.col3}
                placeholder="Column 3"
                onChange={(e) => updateTableRow(rIdx, { col3: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Article Sections */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
            Article Sections ({sections.length})
          </p>
          <button type="button" onClick={addSection} className={smallBtnCls}>
            <Plus className="h-3.5 w-3.5" />
            Add section
          </button>
        </div>

        {sections.map((section, sIdx) => (
          <div key={`${section.id}-${sIdx}`} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                {section.title || `Section ${sIdx + 1}`}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={sIdx === 0}
                  onClick={() => onChange({ sections: moveItem(sections, sIdx, -1) })}
                  className={iconBtnCls}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={sIdx === sections.length - 1}
                  onClick={() => onChange({ sections: moveItem(sections, sIdx, 1) })}
                  className={iconBtnCls}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ sections: sections.filter((_, i) => i !== sIdx) })}
                  className="rounded-md border border-slate-300 p-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Heading</span>
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) => updateSection(sIdx, { title: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className={labelCls}>Anchor ID (lowercase-hyphens)</span>
                <input
                  type="text"
                  value={section.id}
                  onChange={(e) => updateSection(sIdx, { id: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>

            <label className="block">
              <span className={labelCls}>Paragraphs (separate with blank line)</span>
              <textarea
                rows={3}
                value={section.paragraphs.join("\n\n")}
                onChange={(e) =>
                  updateSection(sIdx, {
                    paragraphs: e.target.value
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  })
                }
                className={textareaCls}
              />
            </label>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Bullets Heading (optional)</span>
                <input
                  type="text"
                  value={section.bulletsTitle ?? ""}
                  placeholder="Key capabilities include:"
                  onChange={(e) => updateSection(sIdx, { bulletsTitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className={labelCls}>Bullets (one per line)</span>
                <textarea
                  rows={3}
                  value={(section.bullets ?? []).join("\n")}
                  onChange={(e) =>
                    updateSection(sIdx, {
                      bullets: e.target.value
                        .split("\n")
                        .map((b) => b.trim())
                        .filter(Boolean),
                    })
                  }
                  className={textareaCls}
                />
              </label>
            </div>

            <label className="block">
              <span className={labelCls}>Closing Paragraph (optional)</span>
              <textarea
                rows={2}
                value={section.closing ?? ""}
                onChange={(e) => updateSection(sIdx, { closing: e.target.value })}
                className={textareaCls}
              />
            </label>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Inline CTA Button Label (optional)</span>
                <input
                  type="text"
                  value={section.ctaLabel ?? ""}
                  placeholder="Explore FintecConnect Architecture"
                  onChange={(e) => updateSection(sIdx, { ctaLabel: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className={labelCls}>Inline CTA Button URL (optional)</span>
                <input
                  type="text"
                  value={section.ctaUrl ?? ""}
                  placeholder="/HowItWorks"
                  onChange={(e) => updateSection(sIdx, { ctaUrl: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Callout Card */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
            Highlight Callout Box (e.g. How FintecConnect Helps)
          </p>
          {resource.callout ? (
            <button
              type="button"
              onClick={() => onChange({ callout: undefined })}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Remove box
            </button>
          ) : (
            <button
              type="button"
              onClick={() => updateCallout({})}
              className={smallBtnCls}
            >
              <Plus className="h-3.5 w-3.5" />
              Enable box
            </button>
          )}
        </div>
        {resource.callout && (
          <div className="space-y-3">
            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Title</span>
                <input
                  type="text"
                  value={resource.callout.title}
                  onChange={(e) => updateCallout({ title: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className={labelCls}>List Heading</span>
                <input
                  type="text"
                  value={resource.callout.listTitle ?? ""}
                  onChange={(e) => updateCallout({ listTitle: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>
            <label className="block">
              <span className={labelCls}>Intro Paragraph</span>
              <textarea
                rows={2}
                value={resource.callout.intro}
                onChange={(e) => updateCallout({ intro: e.target.value })}
                className={textareaCls}
              />
            </label>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={labelCls}>Checkmark Items</span>
                <button
                  type="button"
                  onClick={() =>
                    updateCallout({
                      items: [...(resource.callout?.items ?? []), { label: "", text: "" }],
                    })
                  }
                  className={smallBtnCls}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add item
                </button>
              </div>
              {resource.callout.items.map((item, iIdx) => (
                <div key={iIdx} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                  <input
                    type="text"
                    value={item.label}
                    placeholder="Bold title"
                    onChange={(e) =>
                      updateCallout({
                        items: resource.callout!.items.map((it, i) =>
                          i === iIdx ? { ...it, label: e.target.value } : it,
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={item.text}
                    placeholder="Description"
                    onChange={(e) =>
                      updateCallout({
                        items: resource.callout!.items.map((it, i) =>
                          i === iIdx ? { ...it, text: e.target.value } : it,
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateCallout({
                        items: resource.callout!.items.filter((_, i) => i !== iIdx),
                      })
                    }
                    className="rounded-md border border-slate-300 px-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <label className="block">
              <span className={labelCls}>Closing Paragraph</span>
              <textarea
                rows={2}
                value={resource.callout.closing ?? ""}
                onChange={(e) => updateCallout({ closing: e.target.value })}
                className={textareaCls}
              />
            </label>
          </div>
        )}
      </div>

      {/* Conclusion */}
      <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
          Conclusion
        </p>
        <textarea
          rows={4}
          value={resource.conclusion ?? ""}
          placeholder="Write conclusion paragraphs separated by a blank line..."
          onChange={(e) => onChange({ conclusion: e.target.value })}
          className={textareaCls}
        />
      </div>

      {/* Dark CTA Banner */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
            Bottom CTA Banner (Dark Card)
          </p>
          {resource.ctaBanner ? (
            <button
              type="button"
              onClick={() => onChange({ ctaBanner: undefined })}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Remove banner
            </button>
          ) : (
            <button
              type="button"
              onClick={() => updateCtaBanner({})}
              className={smallBtnCls}
            >
              <Plus className="h-3.5 w-3.5" />
              Enable banner
            </button>
          )}
        </div>
        {resource.ctaBanner && (
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block">
              <span className={labelCls}>Title</span>
              <input
                type="text"
                value={resource.ctaBanner.title}
                onChange={(e) => updateCtaBanner({ title: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Button Label</span>
              <input
                type="text"
                value={resource.ctaBanner.buttonLabel}
                onChange={(e) => updateCtaBanner({ buttonLabel: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Description</span>
              <input
                type="text"
                value={resource.ctaBanner.description}
                onChange={(e) => updateCtaBanner({ description: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Button URL</span>
              <input
                type="text"
                value={resource.ctaBanner.buttonUrl}
                onChange={(e) => updateCtaBanner({ buttonUrl: e.target.value })}
                className={inputCls}
              />
            </label>
          </div>
        )}
      </div>

      {/* FAQs */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
            FAQs ({faqs.length})
          </p>
          <button
            type="button"
            onClick={() =>
              onChange({ faqs: [...faqs, { question: "", answer: "" }] })
            }
            className={smallBtnCls}
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </button>
        </div>
        <label className="block">
          <span className={labelCls}>FAQ Section Heading</span>
          <input
            type="text"
            value={resource.faqHeading ?? ""}
            placeholder="Frequently Asked Questions"
            onChange={(e) => onChange({ faqHeading: e.target.value })}
            className={inputCls}
          />
        </label>
        {faqs.map((faq, fIdx) => (
          <div key={fIdx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">FAQ #{fIdx + 1}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={fIdx === 0}
                  onClick={() => onChange({ faqs: moveItem(faqs, fIdx, -1) })}
                  className={iconBtnCls}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={fIdx === faqs.length - 1}
                  onClick={() => onChange({ faqs: moveItem(faqs, fIdx, 1) })}
                  className={iconBtnCls}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ faqs: faqs.filter((_, i) => i !== fIdx) })}
                  className="rounded-md border border-slate-300 p-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <input
              type="text"
              value={faq.question}
              placeholder="Question"
              onChange={(e) => updateFaq(fIdx, { question: e.target.value })}
              className={inputCls}
            />
            <textarea
              rows={2}
              value={faq.answer}
              placeholder="Answer"
              onChange={(e) => updateFaq(fIdx, { answer: e.target.value })}
              className={textareaCls}
            />
          </div>
        ))}
      </div>

      {/* Sidebar Promo Card */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0753D7]">
            Sidebar Promo Card
          </p>
          {resource.sidebarCard ? (
            <button
              type="button"
              onClick={() => onChange({ sidebarCard: undefined })}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Remove card
            </button>
          ) : (
            <button
              type="button"
              onClick={() => updateSidebarCard({})}
              className={smallBtnCls}
            >
              <Plus className="h-3.5 w-3.5" />
              Enable card
            </button>
          )}
        </div>
        {resource.sidebarCard && (
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block">
              <span className={labelCls}>Card Title</span>
              <input
                type="text"
                value={resource.sidebarCard.title}
                onChange={(e) => updateSidebarCard({ title: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Image URL (optional)</span>
              <input
                type="text"
                value={resource.sidebarCard.imageUrl ?? ""}
                placeholder="/moduleimages/corebanking.png"
                onChange={(e) => updateSidebarCard({ imageUrl: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Caption</span>
              <input
                type="text"
                value={resource.sidebarCard.caption}
                onChange={(e) => updateSidebarCard({ caption: e.target.value })}
                className={inputCls}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className={labelCls}>Button Label</span>
                <input
                  type="text"
                  value={resource.sidebarCard.buttonLabel}
                  onChange={(e) => updateSidebarCard({ buttonLabel: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className={labelCls}>Button URL</span>
                <input
                  type="text"
                  value={resource.sidebarCard.buttonUrl}
                  onChange={(e) => updateSidebarCard({ buttonUrl: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
