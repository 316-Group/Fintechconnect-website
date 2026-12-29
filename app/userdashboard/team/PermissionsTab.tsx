"use client";

import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft, Check, ChevronDown, ChevronRight, CircleCheck, CircleX, Copy, Eye, IdCard, Info, ListFilter, Lock, Rows3,
  ShieldCheck, Table2,
} from "lucide-react";
import {
  ACCESS_LEVELS, ACCESS_LEVEL_INFO, ACTIONS, GRANT_LABELS, ROLE_IDS, ROLE_KEYS, ROLE_NAMES, ROLE_SHORT_NAMES, SECTIONS,
  SECTION_GROUPS, actionGrant, actionGrantOptions, actionKey, canOpen, canSetLevel, defaultAccess, effectiveAccess,
  effectiveActionGrant, findSection, grantLevel, isCustomizableRole, isLockedCell, isRoleId,
  type AccessLevel, type AccessOverrides, type ActionId, type Grant, type OverrideKey, type RoleId, type SectionId,
} from "@/lib/permissions";
import { findRole, type Member } from "./team-data";
import { recordAudit, saveRoleOverrides, setPreviewRole, type MyAccess } from "./access-store";
import { saveServerOverrides } from "./team-server";
import { ROLE_CARDS, ROLE_CATEGORIES, ROLE_GUIDES } from "./role-guides";

type Notify = (text: string, tone?: "success" | "error") => void;
type Entries = Partial<Record<OverrideKey, AccessLevel>>;

const STORAGE_ERROR = "Couldn't save this change. Browser storage may be full.";
const SAFEGUARD_NOTE =
  "Financial transactions are initiated and approved only through your organisation's maker-checker approval workflow. No role bypasses it, including full access.";

/* ───────────────────────────── the open role, kept in the address (#permissions/<role>) ───────────────────────────── */

const subscribeHash = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

/** The role whose page is open, or null for the role directory. */
export function useRoleRoute(): RoleId | null {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const [tab, role] = hash.slice(1).split("/");
  return tab === "permissions" && isRoleId(role) ? role : null;
}

/** Opens a role's page, or the directory with null. A real history entry, so the browser's Back works. */
function openRole(role: RoleId | null) {
  window.location.hash = role ? `permissions/${role}` : "permissions";
}

/* ───────────────────────────── pills ───────────────────────────── */

const LEVEL_WORD: Record<AccessLevel, string> = { full: "Full", manage: "Manage", view: "View", restricted: "Restricted", none: "No access" };
const LEVEL_STYLE: Record<AccessLevel, string> = {
  full: "bg-[#0040DF] text-white",
  manage: "bg-emerald-50 text-emerald-700",
  view: "bg-slate-100 text-slate-700",
  restricted: "bg-amber-50 text-amber-800",
  none: "bg-rose-50 text-rose-600",
};

/** A section's access level. `changed` marks one tightened for this workspace. */
export function LevelBadge({ level, changed = false }: { level: AccessLevel; changed?: boolean }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1 text-[11.5px] font-semibold leading-none ${LEVEL_STYLE[level]}`}
    >
      {LEVEL_WORD[level]}
      {changed && <span aria-hidden className="absolute -right-1 -top-1 h-2 w-2 rounded-full border border-white bg-orange-500" />}
    </span>
  );
}

const grantTone = (grant: Grant) => (grant === "yes" ? "yes" : grant === "no" ? "no" : grant === "view" ? "view" : "scoped");
const GRANT_PILL = { yes: "bg-emerald-50 text-emerald-700", view: "bg-slate-100 text-slate-700", scoped: "bg-amber-50 text-amber-800", no: "text-slate-500" };
const GRANT_TEXT = { yes: "text-emerald-600", view: "text-slate-600", scoped: "text-amber-700", no: "text-slate-500" };

/** An action's grant: a pill where it can be changed (or compared), plain coloured text where it's fixed. */
function GrantMark({ grant, workflow = false, variant, changed = false }: {
  grant: Grant;
  workflow?: boolean;
  variant: "pill" | "text";
  changed?: boolean;
}) {
  const tone = grantTone(grant);
  return (
    <span
      title={workflow ? "Only through the maker-checker approval workflow" : undefined}
      className={`relative inline-flex items-center whitespace-nowrap text-[12px] leading-none ${
        variant === "pill" && tone !== "no" ? `rounded-md px-2.5 py-1 font-semibold ${GRANT_PILL[tone]}` : `font-medium ${GRANT_TEXT[tone]}`
      }`}
    >
      {GRANT_LABELS[grant]}
      {workflow && <span className="ml-1 text-[#0040DF]">*</span>}
      {changed && <span aria-hidden className="absolute -right-1 -top-1 h-2 w-2 rounded-full border border-white bg-orange-500" />}
    </span>
  );
}

function MembersPill({ count }: { count: number }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium leading-none ${
        count > 0 ? "bg-[#EAF0FF] text-[#0040DF]" : "bg-slate-100 text-slate-600"
      }`}
    >
      {count} {count === 1 ? "member" : "members"}
    </span>
  );
}

function RoleIdChip({ role, onNotify }: { role: RoleId; onNotify: Notify }) {
  const key = ROLE_KEYS[role];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(key);
      onNotify(`Copied the role ID ${key}.`);
    } catch {
      onNotify("Couldn't copy the role ID.", "error");
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      title="Copy role ID"
      aria-label={`Copy role ID ${key}`}
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2 py-1 text-[12.5px] leading-none text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
    >
      {key}
      <Copy className="h-3.5 w-3.5 text-slate-500" />
    </button>
  );
}

function FilterInput({ value, onChange, placeholder, className = "" }: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <ListFilter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder.replace(/\.+$/, "")}
        className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-500 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />
    </div>
  );
}

/** "10 managed · 9 view-only · 2 restricted" (Full counts as managed). */
function levelSummary(role: RoleId, overrides: AccessOverrides) {
  const levels = SECTIONS.map((section) => effectiveAccess(role, section.id, overrides));
  const count = (...wanted: AccessLevel[]) => levels.filter((level) => wanted.includes(level)).length;
  return [
    [count("full", "manage"), "managed"],
    [count("view"), "view-only"],
    [count("restricted"), "restricted"],
  ]
    .filter(([n]) => n)
    .map(([n, word]) => `${n} ${word}`)
    .join(" · ");
}

/* ───────────────────────────── the tab ───────────────────────────── */

/** "Permissions": the role directory (or matrix), and a page per role; Project Admin's can be customised. */
export function PermissionsTab({ members, access, onNotify }: { members: Member[]; access: MyAccess; onNotify: Notify }) {
  const role = useRoleRoute();
  if (role) return <RolePage key={role} role={role} members={members} access={access} onNotify={onNotify} />;
  return <RoleDirectory members={members} access={access} onNotify={onNotify} />;
}

/* ───────────────────────────── the directory ───────────────────────────── */

function roleText(role: RoleId) {
  const card = ROLE_CARDS[role];
  const guide = ROLE_GUIDES[role];
  return [ROLE_NAMES[role], ROLE_KEYS[role], role, card.subtitle, card.does, card.doesNot, guide.accessLevel, ...guide.can, ...guide.cannot]
    .join(" ")
    .toLowerCase();
}

function RoleDirectory({ members, access, onNotify }: { members: Member[]; access: MyAccess; onNotify: Notify }) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"directory" | "matrix">("directory");
  const q = query.trim().toLowerCase();
  const roles = ROLE_IDS.filter((role) => !q || roleText(role).includes(q));

  return (
    <div className="pt-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter roles, IDs, or capabilities..." className="sm:w-[400px]" />
        <div role="radiogroup" aria-label="View" className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1 sm:self-auto">
          {([
            ["directory", "Role directory", Rows3],
            ["matrix", "Compare matrix", Table2],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={view === id}
              onClick={() => setView(id)}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                view === id ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.12)]" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      {roles.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-[14px] font-semibold text-slate-800">No roles match &ldquo;{query.trim()}&rdquo;</p>
          <p className="mt-1 text-[13px] text-slate-500">Try a role name, a role ID like project_admin, or a capability like treasury.</p>
          <button type="button" onClick={() => setQuery("")} className="mt-3 text-[13px] font-semibold text-[#0040DF] hover:underline">
            Clear filter
          </button>
        </div>
      ) : view === "directory" ? (
        <Directory roles={roles} members={members} access={access} onNotify={onNotify} />
      ) : (
        <CompareMatrix roles={roles} overrides={access.overrides} />
      )}
    </div>
  );
}

function Directory({ roles, members, access, onNotify }: { roles: RoleId[]; members: Member[]; access: MyAccess; onNotify: Notify }) {
  const categories = ROLE_CATEGORIES.map((category) => ({ ...category, roles: category.roles.filter((role) => roles.includes(role)) }))
    .filter((category) => category.roles.length > 0);
  const anchors = [...categories.map((category) => ({ id: category.id, label: category.nav })), { id: "maker-checker", label: "Maker-checker safeguards" }];
  const anchorIds = anchors.map((anchor) => anchor.id).join(",");
  const [active, setActive] = useState(anchors[0].id);
  const current = anchors.some((anchor) => anchor.id === active) ? active : anchors[0].id;

  // "On this page" follows the scroll: the topmost group in the upper part of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id.replace(/^perm-/, ""));
      },
      { rootMargin: "-15% 0px -55% 0px" },
    );
    for (const id of anchorIds.split(",")) {
      const element = document.getElementById(`perm-${id}`);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [anchorIds]);

  return (
    <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_210px]">
      <div className="min-w-0 space-y-12">
        {categories.map((category) => (
          <section key={category.id} id={`perm-${category.id}`} aria-labelledby={`perm-${category.id}-title`} className="scroll-mt-24">
            <h2 id={`perm-${category.id}-title`} className="text-[20px] font-semibold text-slate-900">{category.title}</h2>
            <p className="mt-1.5 text-[13.5px] text-slate-600">{category.description}</p>
            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white px-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-7">
              {category.roles.map((role, index) => (
                <RoleCard
                  key={role}
                  role={role}
                  first={index === 0}
                  count={members.filter((member) => member.role === role).length}
                  access={access}
                  onNotify={onNotify}
                />
              ))}
            </div>
          </section>
        ))}

        <section id="perm-maker-checker" aria-labelledby="perm-maker-checker-title" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-[#F6F8FE] px-5 py-4 sm:px-6 dashdark:bg-[#333333]">
          <h2 id="perm-maker-checker-title" className="flex items-center gap-2.5 text-[15px] font-semibold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-[#0040DF]" /> Maker-checker safeguards
          </h2>
          <p className="mt-1.5 pl-[26px] text-[13px] leading-relaxed text-slate-600">{SAFEGUARD_NOTE}</p>
        </section>
      </div>

      <nav aria-label="On this page" className="hidden xl:block">
        <div className="sticky top-24 border-l border-slate-200 pl-4">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-600">On this page</p>
          <ul className="mt-3 space-y-3">
            {anchors.map((anchor) => (
              <li key={anchor.id}>
                <button
                  type="button"
                  aria-current={current === anchor.id ? "location" : undefined}
                  onClick={() => {
                    setActive(anchor.id);
                    document.getElementById(`perm-${anchor.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`text-left text-[13.5px] transition-colors ${current === anchor.id ? "font-semibold text-[#0040DF]" : "text-slate-600 hover:text-slate-900"}`}
                >
                  {anchor.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  );
}

function RoleCard({ role, first, count, access, onNotify }: {
  role: RoleId;
  first: boolean;
  count: number;
  access: MyAccess;
  onNotify: Notify;
}) {
  const card = ROLE_CARDS[role];
  const editable = isCustomizableRole(role) && access.canManagePermissions;
  const meta = role === "moderator"
    ? `${SECTIONS.length} sections · ${ACTIONS.length} actions`
    : editable
      ? "Click a level to tighten"
      : levelSummary(role, access.overrides);

  return (
    <div className={`grid gap-5 py-7 md:grid-cols-[minmax(0,230px)_minmax(0,1fr)] md:gap-8 ${first ? "" : "border-t border-slate-200/80"}`}>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[15.5px] font-semibold text-slate-900">{ROLE_NAMES[role]}</h3>
          <MembersPill count={count} />
        </div>
        <p className="mt-2 text-[13px] text-slate-500">{card.subtitle}</p>
      </div>

      <div className="min-w-0 space-y-3.5">
        <p className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-700">
          <CircleCheck className="mt-[3px] h-4 w-4 shrink-0 text-emerald-600" /> {card.does}
        </p>
        <p className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-700">
          <CircleX className="mt-[3px] h-4 w-4 shrink-0 text-rose-500" /> {card.doesNot}
        </p>
        {card.note && (
          <p className="flex gap-2.5 rounded-lg bg-[#E6F3FC] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#1D5C96] dashdark:bg-blue-950/40 dashdark:text-[#b8d2ff]">
            <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#0040DF] dashdark:text-[#a9c7ff]" /> {card.note}
          </p>
        )}
        <div className="flex items-center gap-2 text-[12.5px] text-slate-500">
          <IdCard className="h-4 w-4" /> Role ID: <RoleIdChip role={role} onNotify={onNotify} />
        </div>
        <button
          type="button"
          onClick={() => openRole(role)}
          className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-slate-300/80 bg-[#FAFBFE] px-4 py-2.5 text-left transition-colors hover:border-[#0040DF]/40 hover:bg-[#F3F6FF] dashdark:bg-[#333333] dashdark:hover:border-blue-400/40 dashdark:hover:bg-[#3a3a3a]"
        >
          <span className="flex items-center gap-2 text-[13.5px] font-semibold text-[#0040DF] dashdark:text-[#a9c7ff]">
            <ChevronRight className="h-4 w-4" /> {editable ? "View & customize access" : "View details & permissions"}
          </span>
          <span className="text-[12px] text-slate-500">{meta}</span>
        </button>
      </div>
    </div>
  );
}

/** Every role side by side: the navigation matrix and the action rules (read-only). */
function CompareMatrix({ roles, overrides }: { roles: RoleId[]; overrides: AccessOverrides }) {
  const head = (label: string) => (
    <th scope="col" className="sticky left-0 z-[1] bg-white py-2.5 pr-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
      {label}
    </th>
  );
  const roleHeads = roles.map((role) => (
    <th key={role} scope="col" className="px-1.5 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
      <button type="button" onClick={() => openRole(role)} className="uppercase hover:text-[#0040DF] hover:underline">
        {ROLE_SHORT_NAMES[role]}
      </button>
    </th>
  ));
  const anyChanged = roles.some((role) => Object.keys(overrides[role] ?? {}).length > 0);

  return (
    <div className="mt-8 space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6" aria-labelledby="matrix-nav">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="matrix-nav" className="text-[17px] font-semibold text-slate-900">Navigation access</h2>
            <p className="mt-1 text-[13px] text-slate-600">Sections with No access are hidden from the sidebar and blocked by direct link.</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {ACCESS_LEVELS.slice().reverse().map((level) => (
              <span key={level} title={ACCESS_LEVEL_INFO[level].meaning}>
                <LevelBadge level={level} />
              </span>
            ))}
          </div>
        </div>
        {anyChanged && (
          <p className="mt-3 flex items-center gap-1.5 text-[12px] text-slate-500">
            <span className="h-2 w-2 rounded-full bg-orange-500" /> Tightened for this workspace
          </p>
        )}
        <div className="-mx-5 mt-3 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                {head("Section")}
                {roleHeads}
              </tr>
            </thead>
            {SECTION_GROUPS.map((group) => (
              <tbody key={group}>
                <tr>
                  <th colSpan={roles.length + 1} scope="colgroup" className="sticky left-0 bg-white pb-1.5 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-800">
                    {group}
                  </th>
                </tr>
                {SECTIONS.filter((section) => section.group === group).map((section) => (
                  <tr key={section.id}>
                    <th scope="row" className="sticky left-0 z-[1] border-t border-slate-100 bg-white py-2 pr-3 text-[13px] font-normal text-slate-700">
                      {section.label}
                    </th>
                    {roles.map((role) => (
                      <td key={role} className="border-t border-slate-100 px-1.5 py-2 text-center">
                        <LevelBadge level={effectiveAccess(role, section.id, overrides)} changed={overrides[role]?.[section.id] !== undefined} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6" aria-labelledby="matrix-actions">
        <h2 id="matrix-actions" className="text-[17px] font-semibold text-slate-900">Action permissions</h2>
        <p className="mt-1 text-[13px] text-slate-600">Platform-enforced action checks inside each workspace section.</p>
        <div className="-mx-5 mt-3 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                {head("Action")}
                {roleHeads}
              </tr>
            </thead>
            <tbody>
              {ACTIONS.map((action) => (
                <tr key={action.id}>
                  <th scope="row" className="sticky left-0 z-[1] border-t border-slate-100 bg-white py-2 pr-3 text-[13px] font-normal text-slate-700">
                    {action.label}
                  </th>
                  {roles.map((role) => {
                    const { grant, workflow } = effectiveActionGrant(role, action.id, overrides);
                    return (
                      <td key={role} className="border-t border-slate-100 px-1.5 py-2 text-center">
                        <GrantMark grant={grant} workflow={workflow} variant="pill" changed={overrides[role]?.[actionKey(action.id)] !== undefined} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[12px] leading-relaxed text-slate-500">
          <span className="font-semibold text-[#0040DF]">*</span> {SAFEGUARD_NOTE}
        </p>
      </section>
    </div>
  );
}

/* ───────────────────────────── a role's page ───────────────────────────── */

function RolePage({ role, members, access, onNotify }: { role: RoleId; members: Member[]; access: MyAccess; onNotify: Notify }) {
  const topRef = useRef<HTMLDivElement>(null);
  // Opened from further down the directory: start at the page's top (its breadcrumb).
  useEffect(() => {
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: "start" });
  }, []);
  const count = members.filter((member) => member.role === role).length;
  const props = { role, count, access, onNotify };
  return (
    <div ref={topRef} className="scroll-mt-24">
      {isCustomizableRole(role) && access.canManagePermissions ? <CustomizeRole {...props} /> : <RoleDetails {...props} />}
    </div>
  );
}

type RolePageProps = { role: RoleId; count: number; access: MyAccess; onNotify: Notify };

function RoleHeader({ role, count, description, onBack, onNotify, actions }: {
  role: RoleId;
  count: number;
  description: string;
  onBack: () => void;
  onNotify: Notify;
  actions: React.ReactNode;
}) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="flex items-center gap-2.5 text-[13px]">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 font-semibold text-[#0040DF] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Permissions
        </button>
        <span aria-hidden className="text-slate-400">/</span>
        <span aria-current="page" className="text-slate-600">{ROLE_NAMES[role]}</span>
      </nav>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[27px] font-bold leading-tight tracking-tight text-slate-900">{ROLE_NAMES[role]}</h2>
            <MembersPill count={count} />
            <RoleIdChip role={role} onNotify={onNotify} />
          </div>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-slate-700">{description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      </div>
    </>
  );
}

function PreviewButton({ role, access, onNotify }: { role: RoleId; access: MyAccess; onNotify: Notify }) {
  if (!access.canManagePermissions || role === access.actualRole) return null;
  return (
    <button
      type="button"
      onClick={() => {
        setPreviewRole(role);
        onNotify(`Previewing the dashboard as ${ROLE_NAMES[role]}.`);
      }}
      className="flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
    >
      <Eye className="h-3.5 w-3.5" /> Preview as this role
    </button>
  );
}

const panel = "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-6";

/** A role's read-only page: every role but Project Admin, and Project Admin for anyone who can't customise it. */
function RoleDetails({ role, count, access, onNotify }: RolePageProps) {
  const guide = ROLE_GUIDES[role];
  const overrides = access.overrides;
  const moderator = role === "moderator";
  const customizable = isCustomizableRole(role);
  const levels = SECTIONS.map((section) => effectiveAccess(role, section.id, overrides));
  const open = levels.filter(canOpen).length;

  const banner = moderator
    ? `Moderator permissions are fixed at Full access across all ${SECTIONS.length} sections and cannot be downgraded. Financial transactions still enforce your organisation's maker-checker approval workflow.`
    : customizable
      ? "Only a Moderator can customize Project Admin access. Anything tightened for this workspace is marked below."
      : `${ROLE_NAMES[role]} access follows the platform permission matrix and cannot be customized. Financial transactions still enforce your organisation's maker-checker approval workflow.`;
  const badge = moderator ? "Locked baseline role" : customizable ? "Customized by Moderators" : "Fixed platform role";

  return (
    <div>
      <RoleHeader
        role={role}
        count={count}
        description={findRole(role).description}
        onBack={() => openRole(null)}
        onNotify={onNotify}
        actions={
          <>
            <PreviewButton role={role} access={access} onNotify={onNotify} />
            <span className="flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-[13px] text-slate-700">
              <Lock className="h-3.5 w-3.5" /> {badge}
            </span>
          </>
        }
      />

      <p className="mt-5 flex gap-2.5 rounded-xl border border-[#BFDDF5] bg-[#EAF5FD] px-4 py-3 text-[13px] leading-relaxed text-[#1D5C96] dashdark:border-blue-400/30 dashdark:bg-blue-950/40 dashdark:text-[#b8d2ff]">
        <Info className="mt-[2px] h-4 w-4 shrink-0 text-[#0040DF] dashdark:text-[#a9c7ff]" /> {banner}
      </p>

      <div className="mt-7 space-y-5">
        <section className={panel} aria-labelledby="role-can">
          <h3 id="role-can" className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <CircleCheck className="h-4 w-4 text-emerald-600" /> What this role can do
          </h3>
          <ul className="mt-4 grid gap-x-10 gap-y-2.5 sm:grid-cols-2">
            {guide.can.map((item) => (
              <li key={item} className="flex gap-2 text-[13.5px] leading-snug text-slate-700">
                <Check className="mt-[1px] h-4 w-4 shrink-0 text-emerald-600" /> {item}
              </li>
            ))}
          </ul>
        </section>

        <section className={panel} aria-labelledby="role-cannot">
          <h3 id="role-cannot" className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
            <CircleX className="h-4 w-4 text-rose-500" /> Restrictions
          </h3>
          <ul className={`mt-4 grid gap-x-10 gap-y-2.5 ${guide.cannot.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {guide.cannot.map((item) => (
              <li key={item} className="flex gap-2 text-[13.5px] leading-snug text-slate-700">
                {guide.cannot.length > 1 && <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-rose-400" />}
                Cannot {item.charAt(0).toLowerCase() + item.slice(1)}.
              </li>
            ))}
          </ul>
          {guide.note && (
            <p className="mt-4 flex gap-2 border-t border-slate-100 pt-3 text-[12.5px] leading-relaxed text-slate-600">
              <Info className="mt-[2px] h-3.5 w-3.5 shrink-0 text-[#0040DF]" /> {guide.note}
            </p>
          )}
        </section>

        <section aria-labelledby="role-nav" className="pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 id="role-nav" className="text-[19px] font-semibold text-slate-900">Navigation access</h3>
              <p className="mt-1 text-[13px] text-slate-600">
                {open === SECTIONS.length
                  ? `All ${SECTIONS.length} sidebar sections available to this role.`
                  : `${open} of ${SECTIONS.length} sidebar sections available to this role. Sections with No access are hidden from the sidebar.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ACCESS_LEVELS.slice().reverse().map((level) => {
                const n = levels.filter((item) => item === level).length;
                if (!n) return null;
                return (
                  <span key={level} className={`rounded-md px-2.5 py-1.5 text-[12px] font-semibold leading-none ${LEVEL_STYLE[level]}`}>
                    {n} {level === "full" ? "Full access" : LEVEL_WORD[level]}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="mt-5 space-y-4">
            {SECTION_GROUPS.map((group) => {
              const sections = SECTIONS.filter((section) => section.group === group);
              return (
                <NavGroup key={group} title={`${group} (${sections.length})`}>
                  {sections.map((section) => {
                    const level = effectiveAccess(role, section.id, overrides);
                    const standard = defaultAccess(role, section.id);
                    return (
                      <Row
                        key={section.id}
                        label={section.label}
                        note={level !== standard ? `Tightened from ${LEVEL_WORD[standard]}` : undefined}
                        control={<LevelBadge level={level} changed={level !== standard} />}
                      />
                    );
                  })}
                </NavGroup>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="role-actions" className="pt-5">
          <h3 id="role-actions" className="text-[19px] font-semibold text-slate-900">Action permissions</h3>
          <p className="mt-1 text-[13px] text-slate-600">Platform-enforced action checks inside each workspace section.</p>
          <ActionTable footnote={ACTIONS.some((action) => actionGrant(role, action.id).workflow)}>
            {ACTIONS.map((action) => {
              const blocked = !canOpen(effectiveAccess(role, action.section, overrides));
              const { grant, workflow } = blocked ? { grant: "no" as Grant, workflow: false } : effectiveActionGrant(role, action.id, overrides);
              const standard = actionGrant(role, action.id).grant;
              return (
                <Row
                  key={action.id}
                  label={action.label}
                  note={blocked && standard !== "no" ? `Blocked: ${findSection(action.section).label} is set to No access` : grant !== standard ? `Tightened from ${GRANT_LABELS[standard]}` : undefined}
                  control={<GrantMark grant={grant} workflow={workflow} variant="text" />}
                />
              );
            })}
          </ActionTable>
        </section>
      </div>
    </div>
  );
}

/** Project Admin's page for a Moderator: every level can be tightened, then saved together. */
function CustomizeRole({ role, count, access, onNotify }: RolePageProps) {
  const saved: Entries = access.overrides[role] ?? {};
  const [draft, setDraft] = useState<Entries>(() => ({ ...saved }));
  const [query, setQuery] = useState("");
  const draftOverrides: AccessOverrides = { [role]: draft };
  const pending = [...new Set([...Object.keys(saved), ...Object.keys(draft)])].filter(
    (key) => saved[key as OverrideKey] !== draft[key as OverrideKey],
  ) as OverrideKey[];
  const unsaved = pending.length;
  const q = query.trim().toLowerCase();

  // Closing or reloading the tab with unsaved changes asks first.
  useEffect(() => {
    if (!unsaved) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [unsaved]);

  const setEntry = (key: OverrideKey, level: AccessLevel | null) =>
    setDraft((current) => {
      const next = { ...current };
      if (level === null) delete next[key];
      else next[key] = level;
      return next;
    });
  const pickLevel = (section: SectionId, level: AccessLevel) => setEntry(section, level === defaultAccess(role, section) ? null : level);
  const pickGrant = (action: ActionId, grant: Grant) =>
    setEntry(actionKey(action), grant === actionGrant(role, action).grant ? null : grantLevel(grant));

  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (!unsaved || saving) return;
    if (access.mode === "server") {
      // Each change is checked and recorded in the audit log by the server.
      setSaving(true);
      const result = await saveServerOverrides(role, pending.map((key) => {
        const level = draft[key] ?? null;
        if (!key.startsWith("action:")) return { key, level };
        const id = key.slice("action:".length) as ActionId;
        return { key, level, grant: level === null ? null : effectiveActionGrant(role, id, draftOverrides).grant };
      }));
      setSaving(false);
      onNotify(result.ok ? `Saved ${unsaved} ${unsaved === 1 ? "change" : "changes"} to ${ROLE_NAMES[role]} access.` : result.error, result.ok ? "success" : "error");
      return;
    }
    if (!saveRoleOverrides(role, draft)) {
      onNotify(STORAGE_ERROR, "error");
      return;
    }
    const me = access.me ?? { name: "A Moderator" };
    for (const key of pending) {
      if (key.startsWith("action:")) {
        const id = key.slice("action:".length) as ActionId;
        const label = ACTIONS.find((action) => action.id === id)?.label ?? id;
        const from = effectiveActionGrant(role, id, access.overrides).grant;
        const to = effectiveActionGrant(role, id, draftOverrides).grant;
        recordAudit("permission", me, `changed ${ROLE_NAMES[role]}'s "${label}" permission from ${GRANT_LABELS[from]} to ${GRANT_LABELS[to]}`);
      } else {
        const id = key as SectionId;
        const from = effectiveAccess(role, id, access.overrides);
        const to = effectiveAccess(role, id, draftOverrides);
        recordAudit("permission", me, `changed ${ROLE_NAMES[role]} access to ${findSection(id).label} from ${ACCESS_LEVEL_INFO[from].label} to ${ACCESS_LEVEL_INFO[to].label}`);
      }
    }
    onNotify(`Saved ${unsaved} ${unsaved === 1 ? "change" : "changes"} to ${ROLE_NAMES[role]} access.`);
  };

  const back = () => {
    if (unsaved && !window.confirm(`Discard ${unsaved} unsaved ${unsaved === 1 ? "change" : "changes"} to ${ROLE_NAMES[role]} access?`)) return;
    openRole(null);
  };

  const groups = SECTION_GROUPS.map((group) => ({
    group,
    sections: SECTIONS.filter((section) => section.group === group && (!q || section.label.toLowerCase().includes(q) || group.toLowerCase().includes(q))),
  })).filter(({ sections }) => sections.length > 0);
  const actions = ACTIONS.filter((action) => !q || action.label.toLowerCase().includes(q));

  return (
    <div>
      <RoleHeader
        role={role}
        count={count}
        description={`Customize navigation and action access for ${ROLE_NAMES[role]}. Click any level pill to tighten access below its standard ceiling.`}
        onBack={back}
        onNotify={onNotify}
        actions={
          <>
            <PreviewButton role={role} access={access} onNotify={onNotify} />
            <button
              type="button"
              onClick={save}
              disabled={!unsaved || saving}
              className="h-10 rounded-lg bg-[#0040DF] px-5 text-[14px] font-medium text-white shadow-sm transition-colors hover:bg-[#0035b8] disabled:cursor-not-allowed disabled:bg-[#0040DF]/55"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </>
        }
      />

      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-2.5 sm:flex-row sm:items-center sm:justify-between">
        <FilterInput value={query} onChange={setQuery} placeholder="Filter sections or actions..." className="sm:w-[400px]" />
        <div className="flex items-center justify-end gap-4 px-1">
          <span aria-live="polite" className={`text-[13px] ${unsaved ? "font-medium text-orange-600" : "text-slate-600"}`}>
            {unsaved} unsaved {unsaved === 1 ? "change" : "changes"}
          </span>
          <button
            type="button"
            onClick={() => setDraft({})}
            disabled={Object.keys(draft).length === 0}
            title="Put every level back to its ceiling. Save to apply."
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset to defaults
          </button>
        </div>
      </div>

      <div className="mt-7 space-y-5">
        {groups.length === 0 && actions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <p className="text-[14px] font-semibold text-slate-800">No sections or actions match &ldquo;{query.trim()}&rdquo;</p>
            <button type="button" onClick={() => setQuery("")} className="mt-2 text-[13px] font-semibold text-[#0040DF] hover:underline">
              Clear filter
            </button>
          </div>
        ) : null}

        {groups.length > 0 && (
          <section aria-labelledby="customize-nav">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 id="customize-nav" className="text-[19px] font-semibold text-slate-900">Navigation access</h3>
                <p className="mt-1 text-[13px] text-slate-600">Sections with No access are hidden from the sidebar and blocked by direct link.</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["manage", "view", "restricted", "none"] as AccessLevel[]).map((level) => (
                  <span key={level} title={ACCESS_LEVEL_INFO[level].meaning}>
                    <LevelBadge level={level} />
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-5 space-y-4">
              {groups.map(({ group, sections }) => (
                <NavGroup key={group} title={group} forceOpen={!!q}>
                  {sections.map((section) => {
                    const level = effectiveAccess(role, section.id, draftOverrides);
                    const ceiling = defaultAccess(role, section.id);
                    const locked = isLockedCell(role, section.id);
                    return (
                      <Row
                        key={section.id}
                        label={section.label}
                        note={locked ? `Locked at ${LEVEL_WORD[ceiling]}` : `Ceiling: ${LEVEL_WORD[ceiling]}`}
                        control={
                          locked ? (
                            <span title="Team & Permissions access is fixed for this role"><LevelBadge level={level} /></span>
                          ) : (
                            <Picker
                              label={`${ROLE_NAMES[role]} access to ${section.label}`}
                              value={level}
                              options={ACCESS_LEVELS.slice().reverse().filter((option) => canSetLevel(role, section.id, option)).map((option) => ({
                                value: option,
                                label: ACCESS_LEVEL_INFO[option].label,
                                hint: option === ceiling ? "Ceiling" : undefined,
                              }))}
                              onPick={(option) => pickLevel(section.id, option)}
                            >
                              <LevelBadge level={level} changed={level !== ceiling} />
                            </Picker>
                          )
                        }
                      />
                    );
                  })}
                </NavGroup>
              ))}
            </div>
          </section>
        )}

        {actions.length > 0 && (
          <section aria-labelledby="customize-actions" className="pt-5">
            <h3 id="customize-actions" className="text-[19px] font-semibold text-slate-900">Action permissions</h3>
            <p className="mt-1 text-[13px] text-slate-600">
              Platform-enforced action rules for {ROLE_NAMES[role]}. Toggle or tighten individual capabilities.
            </p>
            <ActionTable footnote={false}>
              {actions.map((action) => {
                const section = findSection(action.section);
                const blocked = !canOpen(effectiveAccess(role, action.section, draftOverrides));
                const ceiling = actionGrant(role, action.id).grant;
                const { grant } = effectiveActionGrant(role, action.id, draftOverrides);
                const options = actionGrantOptions(role, action.id);
                return (
                  <Row
                    key={action.id}
                    label={action.label}
                    note={blocked && ceiling !== "no" ? `Blocked: ${section.label} is set to No access` : undefined}
                    control={
                      blocked || options.length < 2 ? (
                        <GrantMark grant={blocked ? "no" : grant} variant="text" />
                      ) : (
                        <Picker
                          label={`${ROLE_NAMES[role]}: ${action.label}`}
                          value={grant}
                          options={options.map((option, index) => ({ value: option, label: GRANT_LABELS[option], hint: index === 0 ? "Ceiling" : undefined }))}
                          onPick={(option) => pickGrant(action.id, option)}
                        >
                          <GrantMark grant={grant} variant="pill" changed={grant !== ceiling} />
                        </Picker>
                      )
                    }
                  />
                );
              })}
            </ActionTable>
            <p className="mt-3 text-[12px] leading-relaxed text-slate-500">
              Initiating and approving financial transactions can&apos;t be granted to {ROLE_NAMES[role]}. Closing a section also blocks its actions.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── page pieces ───────────────────────────── */

function NavGroup({ title, forceOpen = false, children }: { title: string; forceOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const id = useId();
  const shown = open || forceOpen;
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dashdark:border-[#3e3e3e]">
      <button
        type="button"
        aria-expanded={shown}
        aria-controls={id}
        onClick={() => setOpen(!shown)}
        className={`flex w-full items-center justify-between bg-[#F6F7FB] px-4 py-3 text-left text-[12px] font-semibold uppercase tracking-wider text-slate-700 hover:bg-[#F0F2F9] dashdark:border-[#3e3e3e] dashdark:bg-[#333333] dashdark:text-[#d1d5db]! dashdark:hover:bg-[#3a3a3a] ${
          shown ? "rounded-t-xl border-b border-slate-200" : "rounded-xl"
        }`}
      >
        {title}
        <ChevronDown className={`h-4 w-4 text-slate-600 transition-transform dashdark:text-[#d1d5db]! ${shown ? "" : "-rotate-90"}`} />
      </button>
      {shown && (
        <ul id={id} className="divide-y divide-slate-100">
          {children}
        </ul>
      )}
    </div>
  );
}

function ActionTable({ footnote, children }: { footnote: boolean; children: React.ReactNode }) {
  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <ul className="divide-y divide-slate-100">{children}</ul>
      {footnote && (
        <p className="border-t border-slate-200 px-4 py-3 text-[12px] leading-relaxed text-slate-600">
          <span className="font-semibold text-[#0040DF]">*</span> {SAFEGUARD_NOTE}
        </p>
      )}
    </div>
  );
}

function Row({ label, note, control }: { label: string; note?: string; control: React.ReactNode }) {
  return (
    <li className="flex min-h-[46px] items-center justify-between gap-4 px-4 py-2">
      <div className="min-w-0">
        <p className="text-[14px] text-slate-800">{label}</p>
        {note && <p className="text-[12px] text-slate-600">{note}</p>}
      </div>
      <div className="shrink-0">{control}</div>
    </li>
  );
}

/** A pill that opens a short list of levels to pick from. */
function Picker<T extends string>({ label, value, options, onPick, children }: {
  label: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onPick: (value: T) => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [upward, setUpward] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setUpward(window.innerHeight - rect.bottom < 40 + options.length * 36);
    }
    setOpen(!open);
  };

  const moveFocus = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  const current = options.find((option) => option.value === value);
  return (
    <div ref={ref} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current?.label ?? value}. Change`}
        onClick={toggle}
        className="rounded-md p-0.5 transition-shadow hover:ring-2 hover:ring-[#0040DF]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0040DF]/50"
      >
        {children}
      </button>
      {open && (
        <ul
          ref={listRef}
          role="listbox"
          aria-label={label}
          onKeyDown={moveFocus}
          className={`absolute right-0 z-30 w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-lg ${upward ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
        >
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                  if (option.value !== value) onPick(option.value);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-slate-700 hover:bg-[#F1F3FD] focus:bg-[#F1F3FD] focus:outline-none"
              >
                <span className="flex-1">
                  {option.label}
                  {option.hint && <span className="ml-1.5 text-[11px] text-slate-400">{option.hint}</span>}
                </span>
                {option.value === value && <Check className="h-3.5 w-3.5 text-[#0040DF]" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
