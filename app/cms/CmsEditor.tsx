"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Eye,
  FileUp,
  GripVertical,
  LayoutGrid,
  List,
  Loader2,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  PRODUCT_AREAS,
  type CmsContentByKey,
  type CmsDocumentKey,
  type CmsEditorDocument,
  type CmsProductUpdate,
  type FeaturedProductUpdate,
  type ProductArea,
  type ProductUpdatesContent,
  type RelatedWhitepaper,
  type ResourceHubContent,
  type ResourceHubResource,
  type WhitepaperContent,
} from "@/lib/cms/types";
import type { CmsEditorDocuments } from "@/lib/cms/server";
import { getPath } from "@/utils/helper";
import CmsShell from "./CmsShell";
import ResourceArticleEditor from "./ResourceArticleEditor";

const TAB_META: Record<
  CmsDocumentKey,
  { label: string; path: string; description: string }
> = {
  "resource-hub": {
    label: "Resource Hub",
    path: "/resources",
    description: "Manage hero copy, categories, spotlight heading, and resource cards",
  },
  whitepaper: {
    label: "White-paper",
    path: "/whitepaper",
    description: "Manage the featured whitepaper, download form copy, and related papers",
  },
  "product-updates": {
    label: "Product Updates",
    path: "/productupdates",
    description: "Manage page header, featured carousel cards, and timeline releases",
  },
};

function slugify(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || `item-${Date.now().toString(36)}`;
}

function makeUniqueSlug(base: string, existing: Set<string>): string {
  const root = slugify(base).slice(0, 70);
  if (!existing.has(root)) return root;
  let counter = 2;
  while (existing.has(`${root}-${counter}`)) counter += 1;
  return `${root}-${counter}`;
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "Not yet";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "url" | "date" | "color";
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={
          type === "color"
            ? "h-10 w-20 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
            : "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-[#0A58F8] focus:ring-2 focus:ring-blue-100"
        }
      />
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </span>
      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0A58F8] focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

function StringListField({
  label,
  items,
  onChange,
  placeholder,
  addLabel = "Add item",
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  addLabel?: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
          {label}
        </span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1 rounded-md bg-[#0A58F8] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#0847cc]"
        >
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      </div>
      <div className="space-y-2">
        {items.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-400">
            No items yet.
          </p>
        )}
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={item}
              placeholder={placeholder}
              onChange={(event) => {
                const next = [...items];
                next[index] = event.target.value;
                onChange(next);
              }}
              className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#0A58F8] focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="button"
              aria-label={`Move ${label} item up`}
              disabled={index === 0}
              onClick={() => onChange(moveItem(items, index, -1))}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Move ${label} item down`}
              disabled={index === items.length - 1}
              onClick={() => onChange(moveItem(items, index, 1))}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Remove ${label} item`}
              onClick={() => onChange(items.filter((_, i) => i !== index))}
              className="rounded-lg border border-slate-200 p-2 text-red-500 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AssetUploadField({
  label,
  value,
  onChange,
  accept = "image/jpeg,image/png,image/webp",
  placeholder = "/path/or-https-url",
  onUploadError,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  accept?: string;
  placeholder?: string;
  onUploadError: (message: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    onUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/cms/assets", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!response.ok || !payload.url) {
        throw new Error(payload.error || `Upload failed (${response.status}).`);
      }
      onChange(payload.url);
    } catch (error) {
      onUploadError(
        error instanceof Error ? error.message : "Asset upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </span>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#0A58F8] focus:ring-2 focus:ring-blue-100"
        />
        <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileUp className="h-3.5 w-3.5" />
          )}
          {uploading ? "Uploading..." : "Upload"}
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}

/* ─────────────────────────── Resource Card Tile (Image 3) ─────────────────────────── */

function ResourceCmsCard({
  resource,
  badge,
  timestampLabel,
  onEdit,
  viewMode,
}: {
  resource: ResourceHubResource;
  badge: "Draft" | "Live";
  timestampLabel: string;
  onEdit: () => void;
  viewMode: "grid" | "list";
}) {
  if (viewMode === "list") {
    return (
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-slate-300 hover:shadow-sm">
        <div
          className="h-16 w-28 shrink-0 overflow-hidden rounded-lg"
          style={{ backgroundColor: resource.accentColor || "#0A58F8" }}
        >
          {resource.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getPath(resource.imageUrl)}
              alt={resource.imageAlt || resource.title}
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#0A58F8]">
              {resource.category}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                badge === "Live"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {badge}
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
            {resource.title}
          </p>
          <p className="text-[11px] text-slate-400">{timestampLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-md bg-[#E0F2FE] px-3 py-1 text-xs font-semibold text-[#0369A1] hover:bg-[#bae6fd]"
          >
            Edit
          </button>
          <Link
            href={`/resources/${resource.slug}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${resource.title}`}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white transition hover:border-slate-300 hover:shadow-md">
      <button
        type="button"
        onClick={onEdit}
        className="relative block aspect-[16/10] w-full overflow-hidden text-left"
        style={{ backgroundColor: resource.accentColor || "#0A58F8" }}
      >
        {resource.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={getPath(resource.imageUrl)}
            alt={resource.imageAlt || resource.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs font-semibold text-white/90">
            {resource.title}
          </div>
        )}
        <span
          className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm ${
            badge === "Live"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-white text-slate-700"
          }`}
        >
          {badge}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-medium text-[#0A58F8]">
            {resource.category}
          </span>
          <Link
            href={`/resources/${resource.slug}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`View ${resource.title}`}
            className="shrink-0 text-slate-400 transition hover:text-[#0A58F8]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="mt-1.5 line-clamp-2 text-left text-[13px] font-semibold leading-snug text-slate-900 hover:text-[#0A58F8]"
        >
          {resource.title || "Untitled resource"}
        </button>

        <p className="mt-2 text-[10px] text-slate-400">{timestampLabel}</p>

        <div className="mt-auto flex items-center justify-between pt-3.5">
          <button
            type="button"
            onClick={onEdit}
            className="rounded bg-[#CCFBF1] px-2.5 py-0.5 text-[10px] font-semibold text-[#0F766E] transition hover:bg-[#99f6e4]"
          >
            Edit
          </button>
          <GripVertical className="h-4 w-4 text-slate-400" />
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── Whitepaper Editor ─────────────────────────── */

function WhitepaperEditor({
  value,
  onChange,
  onUploadError,
}: {
  value: WhitepaperContent;
  onChange: (next: WhitepaperContent) => void;
  onUploadError: (message: string | null) => void;
}) {
  function updateRelated(index: number, patch: Partial<RelatedWhitepaper>) {
    const next = value.relatedWhitepapers.map((item, i) =>
      i === index ? { ...item, ...patch } : item,
    );
    onChange({ ...value, relatedWhitepapers: next });
  }

  function addRelated() {
    const existing = new Set(value.relatedWhitepapers.map((item) => item.id));
    const id = makeUniqueSlug("whitepaper", existing);
    onChange({
      ...value,
      relatedWhitepapers: [
        ...value.relatedWhitepapers,
        {
          id,
          date: "Updated 2026",
          title: "New Whitepaper",
          subtitle: "Short summary of this whitepaper.",
          pages: "24 pages",
          updated: "Updated 2026",
          bullets: ["Key topic 1"],
          backgroundColor: "#071426",
          imageUrl: "",
          downloadUrl: "",
        },
      ],
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Hero &amp; PDF</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InputField
            label="Eyebrow"
            value={value.eyebrow}
            onChange={(eyebrow) => onChange({ ...value, eyebrow })}
          />
          <InputField
            label="Title"
            value={value.title}
            onChange={(title) => onChange({ ...value, title })}
          />
        </div>
        <div className="mt-4">
          <TextAreaField
            label="Description"
            value={value.description}
            onChange={(description) => onChange({ ...value, description })}
            rows={3}
          />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <AssetUploadField
            label="Preview image URL"
            value={value.previewImageUrl}
            onChange={(previewImageUrl) =>
              onChange({ ...value, previewImageUrl })
            }
            onUploadError={onUploadError}
          />
          <AssetUploadField
            label="Whitepaper PDF URL"
            value={value.downloadUrl}
            accept="application/pdf"
            placeholder="https://.../whitepaper.pdf"
            onChange={(downloadUrl) => onChange({ ...value, downloadUrl })}
            onUploadError={onUploadError}
          />
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <StringListField
            label="Compliance badges"
            items={value.badges}
            onChange={(badges) => onChange({ ...value, badges })}
            placeholder="e.g. SOC 2 Type II"
            addLabel="Add badge"
          />
          <StringListField
            label="Bullet points"
            items={value.bullets}
            onChange={(bullets) => onChange({ ...value, bullets })}
            placeholder="Key highlight"
            addLabel="Add bullet"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Download form</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InputField
            label="Form heading"
            value={value.formHeading}
            onChange={(formHeading) => onChange({ ...value, formHeading })}
          />
          <InputField
            label="Button label"
            value={value.buttonLabel}
            onChange={(buttonLabel) => onChange({ ...value, buttonLabel })}
          />
        </div>
        <div className="mt-4">
          <TextAreaField
            label="Form description"
            value={value.formDescription}
            onChange={(formDescription) =>
              onChange({ ...value, formDescription })
            }
            rows={2}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Related whitepapers ({value.relatedWhitepapers.length})
          </h2>
          <button
            type="button"
            onClick={addRelated}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A58F8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0847cc]"
          >
            <Plus className="h-4 w-4" />
            Add whitepaper
          </button>
        </div>

        {value.relatedWhitepapers.map((paper, index) => (
          <div
            key={`${paper.id}-${index}`}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <p className="text-sm font-semibold text-slate-900">
                {index + 1}. {paper.title || "Untitled whitepaper"}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Move whitepaper up"
                  disabled={index === 0}
                  onClick={() =>
                    onChange({
                      ...value,
                      relatedWhitepapers: moveItem(
                        value.relatedWhitepapers,
                        index,
                        -1,
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move whitepaper down"
                  disabled={index === value.relatedWhitepapers.length - 1}
                  onClick={() =>
                    onChange({
                      ...value,
                      relatedWhitepapers: moveItem(
                        value.relatedWhitepapers,
                        index,
                        1,
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete whitepaper"
                  onClick={() =>
                    onChange({
                      ...value,
                      relatedWhitepapers: value.relatedWhitepapers.filter(
                        (_, i) => i !== index,
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="ID"
                value={paper.id}
                onChange={(id) => updateRelated(index, { id })}
              />
              <InputField
                label="Title"
                value={paper.title}
                onChange={(title) => updateRelated(index, { title })}
              />
              <InputField
                label="Date"
                value={paper.date}
                onChange={(date) => updateRelated(index, { date })}
              />
              <InputField
                label="Pages"
                value={paper.pages}
                onChange={(pages) => updateRelated(index, { pages })}
              />
              <InputField
                label="Updated label"
                value={paper.updated}
                onChange={(updated) => updateRelated(index, { updated })}
              />
              <InputField
                label="Card background color"
                type="color"
                value={paper.backgroundColor}
                onChange={(backgroundColor) =>
                  updateRelated(index, { backgroundColor })
                }
              />
            </div>

            <div className="mt-4">
              <InputField
                label="Subtitle"
                value={paper.subtitle}
                onChange={(subtitle) => updateRelated(index, { subtitle })}
              />
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <AssetUploadField
                label="Cover image URL (optional)"
                value={paper.imageUrl}
                onChange={(imageUrl) => updateRelated(index, { imageUrl })}
                onUploadError={onUploadError}
              />
              <AssetUploadField
                label="Download PDF URL (optional)"
                value={paper.downloadUrl}
                accept="application/pdf"
                placeholder="https://.../paper.pdf"
                onChange={(downloadUrl) =>
                  updateRelated(index, { downloadUrl })
                }
                onUploadError={onUploadError}
              />
            </div>

            <div className="mt-4">
              <StringListField
                label="Bullets"
                items={paper.bullets}
                onChange={(bullets) => updateRelated(index, { bullets })}
                placeholder="Topic covered"
                addLabel="Add bullet"
              />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

/* ─────────────────────────── Product Updates Editor ─────────────────────────── */

function ProductUpdatesEditor({
  value,
  onChange,
  onUploadError,
}: {
  value: ProductUpdatesContent;
  onChange: (next: ProductUpdatesContent) => void;
  onUploadError: (message: string | null) => void;
}) {
  function updateFeatured(
    index: number,
    patch: Partial<FeaturedProductUpdate>,
  ) {
    onChange({
      ...value,
      featured: value.featured.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    });
  }

  function updateEntry(index: number, patch: Partial<CmsProductUpdate>) {
    onChange({
      ...value,
      updates: value.updates.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    });
  }

  function addFeatured() {
    const existing = new Set(value.featured.map((item) => item.id));
    onChange({
      ...value,
      featured: [
        ...value.featured,
        {
          id: makeUniqueSlug("featured", existing),
          title: "Featured release",
          description: "Highlight a major product launch.",
          imageUrl: "",
          updateId: "",
        },
      ],
    });
  }

  function addUpdate() {
    const existing = new Set(value.updates.map((item) => item.id));
    const today = new Date().toISOString().slice(0, 10);
    onChange({
      ...value,
      updates: [
        {
          id: makeUniqueSlug("update", existing),
          date: today,
          title: "New product update",
          description: "Describe what shipped and how it helps teams.",
          tag: "New Feature",
          product: "Workspace",
          imageTitle: "Product Update",
          imageUrl: "",
        },
        ...value.updates,
      ],
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Page header</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InputField
            label="Eyebrow"
            value={value.eyebrow}
            onChange={(eyebrow) => onChange({ ...value, eyebrow })}
          />
          <InputField
            label="Title"
            value={value.title}
            onChange={(title) => onChange({ ...value, title })}
          />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InputField
            label="Featured heading"
            value={value.featuredHeading}
            onChange={(featuredHeading) =>
              onChange({ ...value, featuredHeading })
            }
          />
        </div>
        <div className="mt-4">
          <TextAreaField
            label="Description"
            value={value.description}
            onChange={(description) => onChange({ ...value, description })}
            rows={2}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Featured cards ({value.featured.length})
          </h2>
          <button
            type="button"
            onClick={addFeatured}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A58F8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0847cc]"
          >
            <Plus className="h-4 w-4" />
            Add featured card
          </button>
        </div>

        {value.featured.map((item, index) => (
          <div
            key={`${item.id}-${index}`}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <p className="text-sm font-semibold text-slate-900">
                {index + 1}. {item.title || "Untitled featured card"}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Move featured card up"
                  disabled={index === 0}
                  onClick={() =>
                    onChange({
                      ...value,
                      featured: moveItem(value.featured, index, -1),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move featured card down"
                  disabled={index === value.featured.length - 1}
                  onClick={() =>
                    onChange({
                      ...value,
                      featured: moveItem(value.featured, index, 1),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete featured card"
                  onClick={() =>
                    onChange({
                      ...value,
                      featured: value.featured.filter((_, i) => i !== index),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="ID"
                value={item.id}
                onChange={(id) => updateFeatured(index, { id })}
              />
              <InputField
                label="Title"
                value={item.title}
                onChange={(title) => updateFeatured(index, { title })}
              />
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  Linked update (optional)
                </span>
                <select
                  value={item.updateId}
                  onChange={(event) =>
                    updateFeatured(index, { updateId: event.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#0A58F8]"
                >
                  <option value="">None</option>
                  {value.updates.map((update) => (
                    <option key={update.id} value={update.id}>
                      {update.title} ({update.id})
                    </option>
                  ))}
                </select>
              </label>
              <AssetUploadField
                label="Image URL (optional)"
                value={item.imageUrl}
                onChange={(imageUrl) => updateFeatured(index, { imageUrl })}
                onUploadError={onUploadError}
              />
            </div>

            <div className="mt-4">
              <TextAreaField
                label="Description"
                value={item.description}
                onChange={(description) =>
                  updateFeatured(index, { description })
                }
                rows={2}
              />
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Timeline updates ({value.updates.length})
            </h2>
            <p className="text-xs text-slate-500">
              Public timeline sorts newest first by release date.
            </p>
          </div>
          <button
            type="button"
            onClick={addUpdate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A58F8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0847cc]"
          >
            <Plus className="h-4 w-4" />
            Add update
          </button>
        </div>

        {value.updates.map((entry, index) => (
          <div
            key={`${entry.id}-${index}`}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <p className="text-sm font-semibold text-slate-900">
                {entry.date} — {entry.title || "Untitled update"}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Move update up"
                  disabled={index === 0}
                  onClick={() =>
                    onChange({
                      ...value,
                      updates: moveItem(value.updates, index, -1),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move update down"
                  disabled={index === value.updates.length - 1}
                  onClick={() =>
                    onChange({
                      ...value,
                      updates: moveItem(value.updates, index, 1),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete update"
                  onClick={() =>
                    onChange({
                      ...value,
                      updates: value.updates.filter((_, i) => i !== index),
                    })
                  }
                  className="rounded-lg border border-slate-200 p-1.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="ID"
                value={entry.id}
                onChange={(id) => updateEntry(index, { id })}
              />
              <InputField
                label="Release date"
                type="date"
                value={entry.date}
                onChange={(date) => updateEntry(index, { date })}
              />
              <InputField
                label="Title"
                value={entry.title}
                onChange={(title) => updateEntry(index, { title })}
              />
              <InputField
                label="Tag"
                value={entry.tag}
                onChange={(tag) => updateEntry(index, { tag })}
              />
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  Product area
                </span>
                <select
                  value={entry.product}
                  onChange={(event) =>
                    updateEntry(index, {
                      product: event.target.value as ProductArea,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#0A58F8]"
                >
                  {PRODUCT_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </label>
              <InputField
                label="Image heading"
                value={entry.imageTitle}
                onChange={(imageTitle) => updateEntry(index, { imageTitle })}
              />
            </div>

            <div className="mt-4">
              <AssetUploadField
                label="Image URL (optional)"
                value={entry.imageUrl}
                onChange={(imageUrl) => updateEntry(index, { imageUrl })}
                onUploadError={onUploadError}
              />
            </div>

            <div className="mt-4">
              <TextAreaField
                label="Description"
                value={entry.description}
                onChange={(description) => updateEntry(index, { description })}
                rows={3}
              />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

/* ─────────────────────────── Preview Panels ─────────────────────────── */

function CmsPreview({
  activeTab,
  draft,
}: {
  activeTab: CmsDocumentKey;
  draft: CmsContentByKey[CmsDocumentKey];
}) {
  if (activeTab === "resource-hub") {
    const content = draft as ResourceHubContent;
    return (
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-[#0A58F8]">{content.title}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            {content.description}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {["All", ...content.categories].map((category) => (
              <span
                key={category}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-4 text-lg font-semibold text-slate-900">
            {content.spotlightHeading}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.resources.map((resource) => (
              <div
                key={resource.id}
                className="overflow-hidden rounded-xl border border-slate-200"
              >
                <div
                  className="aspect-[16/9]"
                  style={{ backgroundColor: resource.accentColor }}
                >
                  {resource.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getPath(resource.imageUrl)}
                      alt={resource.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0A58F8]">
                    {resource.category}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {resource.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "whitepaper") {
    const content = draft as WhitepaperContent;
    return (
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0A58F8]">
              {content.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {content.title}
            </h2>
            <p className="mt-3 text-sm text-slate-600">{content.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {content.badges.map((badge, i) => (
                <span
                  key={i}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
                >
                  {badge}
                </span>
              ))}
            </div>
            <ul className="mt-4 space-y-2 text-sm text-slate-800">
              {content.bullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 lg:col-span-5">
            {content.previewImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getPath(content.previewImageUrl)}
                alt={content.title}
                className="aspect-[16/10] w-full object-cover"
              />
            )}
            <div className="p-5">
              <p className="font-bold text-slate-900">{content.formHeading}</p>
              <p className="mt-1 text-xs text-slate-600">
                {content.formDescription}
              </p>
              <div className="mt-4 rounded-lg bg-[#0A58F8] py-2 text-center text-xs font-semibold text-white">
                {content.buttonLabel}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const content = draft as ProductUpdatesContent;
  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#0A58F8]">
          {content.eyebrow}
        </p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">
          {content.title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          {content.description}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {content.featured.map((item) => (
          <div key={item.id} className="rounded-lg border border-slate-200 p-4">
            <p className="font-semibold text-slate-900">{item.title}</p>
            <p className="mt-1 text-xs text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── Main CMS Editor ─────────────────────────── */

export default function CmsEditor({
  initialDocuments,
  editorEmail,
}: {
  initialDocuments: CmsEditorDocuments;
  editorEmail: string;
}) {
  const [activeTab, setActiveTab] = useState<CmsDocumentKey>("resource-hub");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [searchQuery, setSearchQuery] = useState("");
  const [resourceSubTab, setResourceSubTab] = useState<"header" | "resources">("header");
  const [editingResourceIndex, setEditingResourceIndex] = useState<number | null>(null);
  const [resourceStep, setResourceStep] = useState<"card" | "page">("card");
  const [resourcesView, setResourcesView] = useState<"grid" | "list">("grid");

  const [documents, setDocuments] = useState<CmsEditorDocuments>(initialDocuments);
  const [drafts, setDrafts] = useState<CmsContentByKey>({
    "resource-hub": initialDocuments["resource-hub"].draftContent,
    whitepaper: initialDocuments.whitepaper.draftContent,
    "product-updates": initialDocuments["product-updates"].draftContent,
  });
  const [savingAction, setSavingAction] = useState<"save-draft" | "publish" | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const currentDoc = documents[activeTab];
  const currentDraft = drafts[activeTab];
  const resourceHub = drafts["resource-hub"];

  const isDirty = useMemo(
    () => JSON.stringify(currentDraft) !== JSON.stringify(currentDoc.draftContent),
    [currentDraft, currentDoc.draftContent],
  );
  const hasUnpublishedChanges = useMemo(
    () => JSON.stringify(currentDraft) !== JSON.stringify(currentDoc.publishedContent),
    [currentDraft, currentDoc.publishedContent],
  );

  const filteredResourceEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resourceHub.resources
      .map((resource, index) => ({ resource, index }))
      .filter(
        ({ resource }) =>
          !q ||
          [resource.title, resource.category, resource.summary, resource.slug].some(
            (val) => val.toLowerCase().includes(q),
          ),
      );
  }, [resourceHub.resources, searchQuery]);

  function updateResourceAt(index: number, patch: Partial<ResourceHubResource>) {
    setDrafts((prev) => ({
      ...prev,
      "resource-hub": {
        ...prev["resource-hub"],
        resources: prev["resource-hub"].resources.map((item, i) =>
          i === index ? { ...item, ...patch } : item,
        ),
      },
    }));
  }

  function addNewResource() {
    const existingIds = new Set(resourceHub.resources.map((item) => item.id));
    const id = makeUniqueSlug("new-resource", existingIds);
    const nextResource: ResourceHubResource = {
      id,
      slug: id,
      title: "New resource",
      summary: "Short description of this resource.",
      category: resourceHub.categories[0] ?? "Blog",
      imageUrl: "",
      imageAlt: "",
      accentColor: "#0A58F8",
      body: "",
      externalUrl: "",
      featured: false,
    };
    setDrafts((prev) => ({
      ...prev,
      "resource-hub": {
        ...prev["resource-hub"],
        resources: [nextResource, ...prev["resource-hub"].resources],
      },
    }));
    setResourceSubTab("resources");
    setEditingResourceIndex(0);
    setResourceStep("card");
  }

  async function save(action: "save-draft" | "publish") {
    setSavingAction(action);
    setNotice(null);
    try {
      const response = await fetch("/api/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: activeTab,
          action,
          content: currentDraft,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as
        | (CmsEditorDocument & { error?: undefined })
        | { error?: string };

      if (!response.ok || ("error" in payload && payload.error)) {
        throw new Error(
          ("error" in payload && payload.error) ||
            `Failed to save (${response.status}).`,
        );
      }

      const updated = payload as CmsEditorDocument;
      setDocuments((prev) => ({ ...prev, [activeTab]: updated }));
      setDrafts((prev) => ({ ...prev, [activeTab]: updated.draftContent }));
      setNotice({
        type: "success",
        message:
          action === "publish"
            ? `${TAB_META[activeTab].label} published to ${TAB_META[activeTab].path}.`
            : `${TAB_META[activeTab].label} draft saved.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Could not save changes.",
      });
    } finally {
      setSavingAction(null);
    }
  }

  const editingResource =
    editingResourceIndex !== null
      ? resourceHub.resources[editingResourceIndex] ?? null
      : null;

  return (
    <CmsShell
      activeNav={activeTab}
      onSelectNav={(key) => {
        setActiveTab(key);
        setNotice(null);
        setEditingResourceIndex(null);
      }}
      editorEmail={editorEmail}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSaveDraft={() => save("save-draft")}
      onPublish={() => save("publish")}
      savingAction={savingAction}
    >
      {/* Page title + Edit/Preview toggle + live link */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-[#0A58F8] sm:text-[26px]">
          {TAB_META[activeTab].label}
        </h1>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-[#F3F5FA] p-0.5">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[11px] font-semibold transition ${
                mode === "edit"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[11px] font-semibold transition ${
                mode === "preview"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Eye className="h-3 w-3" />
              Preview
            </button>
          </div>

          <Link
            href={TAB_META[activeTab].path}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open live ${TAB_META[activeTab].label}`}
            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-[#0A58F8]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Sub-tabs for Resource Hub (Image 1 / 2 / 3) */}
      {activeTab === "resource-hub" && (
        <div className="mt-4 flex items-center gap-8 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setResourceSubTab("header");
              setEditingResourceIndex(null);
            }}
            className={`relative pb-2.5 text-xs font-semibold transition ${
              resourceSubTab === "header"
                ? "text-slate-900 after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#0A58F8]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Page Header
          </button>
          <button
            type="button"
            onClick={() => {
              setResourceSubTab("resources");
              setEditingResourceIndex(null);
            }}
            className={`relative pb-2.5 text-xs font-semibold transition ${
              resourceSubTab === "resources"
                ? "text-slate-900 after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#0A58F8]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Resources ({resourceHub.resources.length})
          </button>
        </div>
      )}

      {/* Subtitle + status row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <p>{TAB_META[activeTab].description}</p>
        <div className="flex items-center gap-2.5">
          <span>Last saved: {formatDateTime(currentDoc.updatedAt)}</span>
          {isDirty ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              Unsaved edits
            </span>
          ) : hasUnpublishedChanges ? (
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
              Draft
            </span>
          ) : (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              Live
            </span>
          )}
        </div>
      </div>

      {/* Notice banner */}
      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {notice.message}
        </div>
      )}

      {/* Main workspace body */}
      <div className="mt-5">
        {mode === "preview" ? (
          <CmsPreview activeTab={activeTab} draft={currentDraft} />
        ) : activeTab === "resource-hub" ? (
          resourceSubTab === "header" ? (
            /* ── IMAGE 1: Page Header Card ── */
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] sm:p-7">
              <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-slate-900">
                    Main Title
                  </span>
                  <input
                    type="text"
                    value={resourceHub.title}
                    onChange={(event) =>
                      setDrafts((prev) => ({
                        ...prev,
                        "resource-hub": {
                          ...prev["resource-hub"],
                          title: event.target.value,
                        },
                      }))
                    }
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-[#0A58F8] focus:ring-2 focus:ring-blue-100"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-slate-900">
                    Spotlight Heading
                  </span>
                  <input
                    type="text"
                    value={resourceHub.spotlightHeading}
                    onChange={(event) =>
                      setDrafts((prev) => ({
                        ...prev,
                        "resource-hub": {
                          ...prev["resource-hub"],
                          spotlightHeading: event.target.value,
                        },
                      }))
                    }
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-[#0A58F8] focus:ring-2 focus:ring-blue-100"
                  />
                </label>
              </div>

              <label className="mt-6 block">
                <span className="mb-2 block text-xs font-bold text-slate-900">
                  Description
                </span>
                <textarea
                  rows={5}
                  value={resourceHub.description}
                  onChange={(event) =>
                    setDrafts((prev) => ({
                      ...prev,
                      "resource-hub": {
                        ...prev["resource-hub"],
                        description: event.target.value,
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0A58F8] focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <div className="mt-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Categories
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDrafts((prev) => ({
                        ...prev,
                        "resource-hub": {
                          ...prev["resource-hub"],
                          categories: [...prev["resource-hub"].categories, ""],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A58F8] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0847cc]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Category
                  </button>
                </div>

                <div className="space-y-2.5">
                  {resourceHub.categories.map((category, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex h-11 flex-1 items-center rounded-lg border border-slate-200 bg-white px-3 focus-within:border-[#0A58F8] focus-within:ring-2 focus-within:ring-blue-100">
                        <input
                          type="text"
                          value={category}
                          placeholder="Category name"
                          onChange={(event) => {
                            const next = [...resourceHub.categories];
                            next[index] = event.target.value;
                            setDrafts((prev) => ({
                              ...prev,
                              "resource-hub": {
                                ...prev["resource-hub"],
                                categories: next,
                              },
                            }));
                          }}
                          className="h-full w-full bg-transparent text-sm text-slate-900 outline-none"
                        />
                        <div className="flex shrink-0 items-center gap-1 pl-2 text-slate-400">
                          <button
                            type="button"
                            aria-label="Move category up"
                            disabled={index === 0}
                            onClick={() =>
                              setDrafts((prev) => ({
                                ...prev,
                                "resource-hub": {
                                  ...prev["resource-hub"],
                                  categories: moveItem(
                                    prev["resource-hub"].categories,
                                    index,
                                    -1,
                                  ),
                                },
                              }))
                            }
                            className="rounded p-1 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move category down"
                            disabled={
                              index === resourceHub.categories.length - 1
                            }
                            onClick={() =>
                              setDrafts((prev) => ({
                                ...prev,
                                "resource-hub": {
                                  ...prev["resource-hub"],
                                  categories: moveItem(
                                    prev["resource-hub"].categories,
                                    index,
                                    1,
                                  ),
                                },
                              }))
                            }
                            className="rounded p-1 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <GripVertical className="h-4 w-4 text-slate-500" />
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove category"
                        onClick={() =>
                          setDrafts((prev) => ({
                            ...prev,
                            "resource-hub": {
                              ...prev["resource-hub"],
                              categories: prev["resource-hub"].categories.filter(
                                (_, i) => i !== index,
                              ),
                            },
                          }))
                        }
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : editingResource && editingResourceIndex !== null ? (
            /* ── IMAGE 2: 2-Step Resource Card & Resource Page Editor ── */
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <button
                    type="button"
                    onClick={() => setEditingResourceIndex(null)}
                    className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A58F8] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Resources
                  </button>
                  <h2 className="text-xl font-bold text-slate-950">
                    {editingResource.title || "Create new resource"}
                  </h2>
                </div>
                <Link
                  href={`/resources/${editingResource.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Open live page
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* 2-Step Underline Switcher */}
              <div className="flex flex-wrap items-center gap-8 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setResourceStep("card")}
                  className={`relative flex items-center gap-2.5 pb-3 text-xs font-semibold transition ${
                    resourceStep === "card"
                      ? "text-[#0A58F8] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#0A58F8]"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold ${
                      resourceStep === "card"
                        ? "bg-[#0A58F8] text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    1
                  </span>
                  Resource Card
                </button>

                <button
                  type="button"
                  onClick={() => setResourceStep("page")}
                  className={`relative flex items-center gap-2.5 pb-3 text-xs font-semibold transition ${
                    resourceStep === "page"
                      ? "text-[#0A58F8] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#0A58F8]"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold ${
                      resourceStep === "page"
                        ? "bg-[#0A58F8] text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    2
                  </span>
                  Resource Page
                </button>
              </div>

              {resourceStep === "card" ? (
                <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {editingResourceIndex + 1}.{" "}
                      {editingResource.title || "Untitled resource"}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <label className="mr-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={editingResource.featured}
                          onChange={(event) =>
                            updateResourceAt(editingResourceIndex, {
                              featured: event.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-[#0A58F8]"
                        />
                        Featured
                      </label>
                      <button
                        type="button"
                        aria-label="Move resource up"
                        disabled={editingResourceIndex === 0}
                        onClick={() => {
                          setDrafts((prev) => ({
                            ...prev,
                            "resource-hub": {
                              ...prev["resource-hub"],
                              resources: moveItem(
                                prev["resource-hub"].resources,
                                editingResourceIndex,
                                -1,
                              ),
                            },
                          }));
                          setEditingResourceIndex(editingResourceIndex - 1);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move resource down"
                        disabled={
                          editingResourceIndex ===
                          resourceHub.resources.length - 1
                        }
                        onClick={() => {
                          setDrafts((prev) => ({
                            ...prev,
                            "resource-hub": {
                              ...prev["resource-hub"],
                              resources: moveItem(
                                prev["resource-hub"].resources,
                                editingResourceIndex,
                                1,
                              ),
                            },
                          }));
                          setEditingResourceIndex(editingResourceIndex + 1);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete resource"
                        onClick={() => {
                          setDrafts((prev) => ({
                            ...prev,
                            "resource-hub": {
                              ...prev["resource-hub"],
                              resources: prev["resource-hub"].resources.filter(
                                (_, i) => i !== editingResourceIndex,
                              ),
                            },
                          }));
                          setEditingResourceIndex(null);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <InputField
                      label="Title"
                      value={editingResource.title}
                      onChange={(title) =>
                        updateResourceAt(editingResourceIndex, { title })
                      }
                    />
                    <InputField
                      label="ID / Slug"
                      value={editingResource.slug}
                      onChange={(slug) =>
                        updateResourceAt(editingResourceIndex, {
                          id: slug,
                          slug,
                        })
                      }
                      hint="Lowercase letters, numbers, and hyphens only."
                    />
                    <InputField
                      label="Category"
                      value={editingResource.category}
                      onChange={(category) =>
                        updateResourceAt(editingResourceIndex, { category })
                      }
                    />
                    <InputField
                      label="Accent color"
                      type="color"
                      value={editingResource.accentColor}
                      onChange={(accentColor) =>
                        updateResourceAt(editingResourceIndex, { accentColor })
                      }
                    />
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <AssetUploadField
                      label="Cover image URL"
                      value={editingResource.imageUrl}
                      onChange={(imageUrl) =>
                        updateResourceAt(editingResourceIndex, { imageUrl })
                      }
                      onUploadError={(message) =>
                        setNotice(
                          message ? { type: "error", message } : null,
                        )
                      }
                    />
                    <InputField
                      label="Image alt text"
                      value={editingResource.imageAlt}
                      onChange={(imageAlt) =>
                        updateResourceAt(editingResourceIndex, { imageAlt })
                      }
                    />
                  </div>

                  <div className="mt-4">
                    <InputField
                      label="External URL (optional)"
                      type="url"
                      value={editingResource.externalUrl}
                      onChange={(externalUrl) =>
                        updateResourceAt(editingResourceIndex, { externalUrl })
                      }
                      placeholder="https://..."
                      hint="If set, clicking the card opens this link instead of the article page."
                    />
                  </div>

                  <div className="mt-4">
                    <TextAreaField
                      label="Summary"
                      value={editingResource.summary}
                      onChange={(summary) =>
                        updateResourceAt(editingResourceIndex, { summary })
                      }
                      rows={2}
                    />
                  </div>

                  <div className="mt-4">
                    <TextAreaField
                      label="Body text"
                      value={editingResource.body}
                      onChange={(body) =>
                        updateResourceAt(editingResourceIndex, { body })
                      }
                      rows={3}
                    />
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setResourceStep("page")}
                      className="rounded-lg bg-[#0A58F8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0847cc]"
                    >
                      Continue to Resource Page →
                    </button>
                  </div>
                </div>
              ) : (
                <ResourceArticleEditor
                  resource={editingResource}
                  onChange={(patch) =>
                    updateResourceAt(editingResourceIndex, patch)
                  }
                />
              )}
            </div>
          ) : (
            /* ── IMAGE 3: Resources Card Grid ── */
            <div className="space-y-10">
              <section>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900">
                    Continue from where you left-off
                  </h2>
                  <button
                    type="button"
                    onClick={addNewResource}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A58F8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0847cc]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Resource
                  </button>
                </div>

                {filteredResourceEntries.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
                    No resources match your search.
                  </p>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredResourceEntries.map(({ resource, index }) => (
                      <ResourceCmsCard
                        key={`draft-${resource.id}-${index}`}
                        resource={resource}
                        badge={hasUnpublishedChanges || isDirty ? "Draft" : "Live"}
                        timestampLabel={`Saved on : ${formatDateTime(currentDoc.updatedAt)}`}
                        viewMode="grid"
                        onEdit={() => {
                          setEditingResourceIndex(index);
                          setResourceStep("card");
                        }}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900">
                    Your Recent Publications
                  </h2>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-lg border border-slate-200 bg-[#F3F5FA] p-0.5">
                      <button
                        type="button"
                        aria-label="Grid view"
                        onClick={() => setResourcesView("grid")}
                        className={`rounded-md p-1.5 transition ${
                          resourcesView === "grid"
                            ? "bg-white text-[#0A58F8] shadow-sm"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="List view"
                        onClick={() => setResourcesView("list")}
                        className={`rounded-md p-1.5 transition ${
                          resourcesView === "list"
                            ? "bg-white text-[#0A58F8] shadow-sm"
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        <List className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label="Filter publications"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  className={
                    resourcesView === "grid"
                      ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                      : "space-y-3"
                  }
                >
                  {documents["resource-hub"].publishedContent.resources.map(
                    (resource, index) => {
                      const draftIdx = resourceHub.resources.findIndex(
                        (r) => r.slug === resource.slug,
                      );
                      return (
                        <ResourceCmsCard
                          key={`pub-${resource.id}-${index}`}
                          resource={resource}
                          badge="Live"
                          timestampLabel={`Published : ${formatDateTime(documents["resource-hub"].publishedAt)}`}
                          viewMode={resourcesView}
                          onEdit={() => {
                            if (draftIdx >= 0) {
                              setEditingResourceIndex(draftIdx);
                              setResourceStep("card");
                            }
                          }}
                        />
                      );
                    },
                  )}
                </div>
              </section>
            </div>
          )
        ) : activeTab === "whitepaper" ? (
          <WhitepaperEditor
            value={drafts.whitepaper}
            onChange={(next) =>
              setDrafts((prev) => ({ ...prev, whitepaper: next }))
            }
            onUploadError={(message) =>
              setNotice(message ? { type: "error", message } : null)
            }
          />
        ) : (
          <ProductUpdatesEditor
            value={drafts["product-updates"]}
            onChange={(next) =>
              setDrafts((prev) => ({ ...prev, "product-updates": next }))
            }
            onUploadError={(message) =>
              setNotice(message ? { type: "error", message } : null)
            }
          />
        )}
      </div>
    </CmsShell>
  );
}
