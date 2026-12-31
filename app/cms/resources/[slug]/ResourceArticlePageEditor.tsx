"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import CmsShell from "@/app/cms/CmsShell";
import ResourceArticleEditor from "@/app/cms/ResourceArticleEditor";
import type {
  CmsEditorDocument,
  ResourceHubContent,
  ResourceHubResource,
} from "@/lib/cms/types";

export default function ResourceArticlePageEditor({
  initialDocument,
  slug,
  editorEmail,
}: {
  initialDocument: CmsEditorDocument<"resource-hub">;
  slug: string;
  editorEmail: string;
}) {
  const [doc, setDoc] = useState<CmsEditorDocument<"resource-hub">>(initialDocument);
  const [content, setContent] = useState<ResourceHubContent>(initialDocument.draftContent);
  const [savingAction, setSavingAction] = useState<"save-draft" | "publish" | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const resourceIndex = useMemo(
    () => content.resources.findIndex((item) => item.slug === slug),
    [content.resources, slug],
  );
  const resource = resourceIndex >= 0 ? content.resources[resourceIndex] : null;

  const isDirty = useMemo(
    () => JSON.stringify(content) !== JSON.stringify(doc.draftContent),
    [content, doc.draftContent],
  );

  function updateResource(patch: Partial<ResourceHubResource>) {
    if (resourceIndex < 0) return;
    setContent((prev) => ({
      ...prev,
      resources: prev.resources.map((item, i) =>
        i === resourceIndex ? { ...item, ...patch } : item,
      ),
    }));
  }

  async function save(action: "save-draft" | "publish") {
    setSavingAction(action);
    setNotice(null);
    try {
      const response = await fetch("/api/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "resource-hub",
          action,
          content,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as
        | (CmsEditorDocument<"resource-hub"> & { error?: undefined })
        | { error?: string };

      if (!response.ok || ("error" in payload && payload.error)) {
        throw new Error(
          ("error" in payload && payload.error) ||
            `Failed to save (${response.status}).`,
        );
      }

      const updated = payload as CmsEditorDocument<"resource-hub">;
      setDoc(updated);
      setContent(updated.draftContent);
      setNotice({
        type: "success",
        message:
          action === "publish"
            ? `Article published to /resources/${slug}.`
            : "Article draft saved.",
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

  return (
    <CmsShell
      activeNav="resource-hub"
      editorEmail={editorEmail}
      onSaveDraft={resource ? () => save("save-draft") : undefined}
      onPublish={resource ? () => save("publish") : undefined}
      savingAction={savingAction}
    >
      {!resource ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="text-2xl font-bold">Article not found</h1>
          <p className="mt-2 text-sm text-slate-600">
            No resource with slug &ldquo;{slug}&rdquo; exists in the Resource Hub draft.
          </p>
          <Link
            href="/cms"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0A58F8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0847cc]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to CMS
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Link
                href="/cms"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A58F8] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Resource Hub
              </Link>
              <h1 className="mt-1 text-2xl font-bold text-[#0A58F8]">
                {resource.title || "Untitled Article"}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {isDirty ? (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  Unsaved edits
                </span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Up to date
                </span>
              )}
              <Link
                href={`/resources/${resource.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                View live article
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {notice && (
            <div
              role={notice.type === "error" ? "alert" : "status"}
              className={`rounded-xl border px-4 py-3 text-sm ${
                notice.type === "error"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {notice.message}
            </div>
          )}

          <ResourceArticleEditor resource={resource} onChange={updateResource} />
        </div>
      )}
    </CmsShell>
  );
}
