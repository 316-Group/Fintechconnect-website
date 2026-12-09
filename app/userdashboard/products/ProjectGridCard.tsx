"use client";

/**
 * A project as a card for the grid view of "Projects & Deployments": a cover with a few of the
 * app's screens, the name and description, when it was last edited, its team, and Open Project.
 * The delete button shows in the cover's top-right corner on hover (always on touch screens).
 */

import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, FolderCode, Trash2 } from "lucide-react";
import { initialsOf, useCurrentUser } from "@/lib/current-user";
import { archetypes } from "./archetypeselectionform";
import { loadStudioBuild } from "./projectstorage";
import type { Project } from "./projectrecords";
import { TemplateCover } from "../templates/TemplatePreview";
import { loadTemplate, loadTemplateIndex } from "../templates/template-store";
import { resolveTheme } from "../templates/template-theme";
import { readTemplateDoc, type TemplateDoc } from "../templates/template-types";

/** Creates a fresh object URL for the given File and revokes it on cleanup. */
export function useFilePreviewUrl(file: File | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUrl(null);
      return;
    }
    const nextUrl = URL.createObjectURL(file);
    setUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [file]);

  return url;
}

/** Cover backgrounds, picked per project so neighbouring cards differ. */
const COVER_TINTS = ["#E9EEF6", "#E9E6FD", "#DDEAFE", "#E3F4EC"];

function tintFor(id: string) {
  let hash = 0;
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return COVER_TINTS[Math.abs(hash) % COVER_TINTS.length];
}

/** "Edited 20 mins ago", from an ISO date. */
export function timeAgo(iso: string, now = Date.now()) {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  const minutes = Math.max(0, Math.round((now - time) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return `on ${new Date(time).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
}

type Cover = { doc: TemplateDoc; pages: string[] };

/** Screens worth showing on a cover: the app's own pages, not sign-in or the splash screen. */
function coverPagesOf(doc: TemplateDoc) {
  const pages = doc.pages.map((page) => page.pageId);
  const main = pages.filter((pageId) => pageId !== "signin" && pageId !== "splash");
  return (main.length ? main : pages).slice(0, 3);
}

/** The template saved with the project's Studio build, if it was made from one. */
function coverFromBuild(projectId: string): Cover | null {
  const data = loadStudioBuild(projectId)?.data as { template?: unknown } | undefined;
  const doc = data && typeof data === "object" ? readTemplateDoc(data.template) : null;
  return doc ? { doc, pages: coverPagesOf(doc) } : null;
}

/**
 * The app template behind a project (picked in the Product Builder, or saved with its Studio
 * build), for its cover. `undefined` while it loads, `null` when there is none.
 */
function useProjectCover(project: Project): Cover | null | undefined {
  const templateId = project.design?.templateId;
  const key = `${project.id}|${templateId ?? ""}|${project.studioSavedAt ?? ""}`;
  const [loaded, setLoaded] = useState<{ key: string; cover: Cover | null } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const request: Promise<Cover | null> = templateId
      ? loadTemplateIndex().then(async (index) => {
          const entry = index.templates.find((item) => item.id === templateId);
          if (!entry) return coverFromBuild(project.id);
          const doc = await loadTemplate(entry);
          return { doc, pages: entry.cover.length ? entry.cover : coverPagesOf(doc) };
        })
      : Promise.resolve().then(() => coverFromBuild(project.id));
    request
      .catch(() => coverFromBuild(project.id))
      .then((cover) => {
        if (!cancelled) setLoaded({ key, cover });
      });
    return () => {
      cancelled = true;
    };
  }, [key, project.id, templateId]);

  return loaded?.key === key ? loaded.cover : undefined;
}

function ProjectCover({ project }: { project: Project }) {
  const cover = useProjectCover(project);
  const brandMarkUrl = useFilePreviewUrl(project.details.brandMark);
  const look = project.design?.look;
  const theme = useMemo(() => {
    if (!cover || !look) return undefined;
    return resolveTheme(cover.doc, {
      primary: look.primary,
      accent: look.accent,
      font: look.font,
      shape: look.shape,
      dark: look.appearance === "dark",
      textSize: look.textSize,
    }, { brand: project.details.projectName || "Pulse" });
  }, [cover, look, project.details.projectName]);
  const archetype = archetypes.find((item) => item.id === project.details.archetypeId);
  const ArchetypeIcon = archetype?.icon ?? FolderCode;

  if (cover === undefined) {
    return (
      <div aria-hidden className="flex h-full items-center justify-center gap-2.5">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-[150px] w-[74px] animate-pulse rounded-2xl bg-white/60" />
        ))}
      </div>
    );
  }
  if (cover) return <TemplateCover doc={cover.doc} pages={cover.pages} theme={theme} scale={0.32} align="top" />;
  return (
    <div aria-hidden className="flex h-full items-center justify-center">
      <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl bg-white shadow-[0_10px_24px_rgba(20,20,60,0.12)] ring-1 ring-black/5">
        {brandMarkUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brandMarkUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <ArchetypeIcon className="h-8 w-8 text-blue-600" />
        )}
      </div>
    </div>
  );
}

/** The project's team as overlapping initials, "You" shown as the signed-in user. */
function TeamAvatars({ project }: { project: Project }) {
  const current = useCurrentUser();
  const me = current.status === "signed-in" ? current.user : null;
  const members = (project.teams?.collaborators ?? []).map((member) =>
    member.isYou && me ? { ...member, name: me.fullName, initials: initialsOf(me.fullName) } : member,
  );
  if (members.length === 0) return null;
  const shown = members.slice(0, 3);
  const extra = members.length - shown.length;
  return (
    <div className="flex shrink-0 items-center -space-x-1.5" aria-label={`${members.length} team member${members.length === 1 ? "" : "s"}`}>
      {shown.map((member) => (
        <span
          key={member.id}
          title={member.name}
          className={`grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold text-white ring-2 ring-white ${member.avatarClass || "bg-slate-500"}`}
        >
          {member.initials}
        </span>
      ))}
      {extra > 0 && (
        <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600 ring-2 ring-white">
          +{extra}
        </span>
      )}
    </div>
  );
}

export default function ProjectGridCard({
  project,
  onOpen,
  onDelete,
}: {
  project: Project;
  onOpen: () => void;
  /** Left out when the viewer's role can't delete projects. */
  onDelete?: () => void;
}) {
  const name = project.details.projectName || "Untitled Project";
  const archetype = archetypes.find((item) => item.id === project.details.archetypeId);
  const description = project.details.description?.trim() || archetype?.title || "Custom Archetype";
  const edited = project.studioSavedAt
    ? `Edited ${timeAgo(project.studioSavedAt)}`
    : `Created ${timeAgo(project.createdAt)}`;

  return (
    <article className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_10px_28px_rgba(15,23,42,0.08)]">
      <div className="relative h-[180px] overflow-hidden rounded-xl" style={{ backgroundColor: tintFor(project.id) }}>
        <ProjectCover project={project} />
      </div>

      {onDelete && <button
        type="button"
        onClick={onDelete}
        title="Delete project"
        aria-label={`Delete ${name}`}
        className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white/95 text-slate-500 opacity-0 shadow-sm backdrop-blur transition-[opacity,color,background-color,border-color] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <Trash2 className="h-4 w-4" />
      </button>}

      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <h3 className="truncate text-base font-semibold text-slate-900">{name}</h3>
        <p className="mt-1 truncate text-sm text-slate-500">{description}</p>
        <div className="mt-4 flex min-h-7 items-center justify-between gap-3">
          <p className="truncate text-xs text-slate-500">{edited}</p>
          <TeamAvatars project={project} />
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-2.5 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
        >
          Open Project <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
