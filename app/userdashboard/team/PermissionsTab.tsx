"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Eye, Info, Lock, RotateCcw, X } from "lucide-react";
import {
  ACCESS_LEVELS, ACCESS_LEVEL_INFO, ACTIONS, GRANT_LABELS, ROLE_IDS, ROLE_NAMES, ROLE_SHORT_NAMES, SECTIONS,
  SECTION_GROUPS, actionGrant, canSetLevel, defaultAccess, effectiveAccess, findSection, isLockedCell,
  type AccessLevel, type Grant, type RoleId, type SectionId,
} from "@/lib/permissions";
import { findRole, type Member } from "./team-data";
import { recordAudit, resetRoleAccess, setPreviewRole, setSectionAccess, type MyAccess } from "./access-store";
import { ROLE_GUIDES } from "./role-guides";

const card = "rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_4px_24px_-12px_rgba(15,23,42,0.12)] sm:p-5";

const LEVEL_STYLE: Record<AccessLevel, string> = {
  full: "bg-[#0040DF] text-white",
  manage: "bg-[#DDE4FB] text-[#0040DF]",
  view: "bg-white text-slate-700 ring-1 ring-inset ring-slate-200",
  restricted: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200",
  none: "text-slate-300",
};
const LEVEL_WORD: Record<AccessLevel, string> = { full: "Full", manage: "Manage", view: "View", restricted: "Restricted", none: "—" };

export function LevelBadge({ level, changed = false }: { level: AccessLevel; changed?: boolean }) {
  return (
    <span
      className={`relative inline-flex min-w-[64px] items-center justify-center rounded-md px-2 py-1 text-[10.5px] font-semibold leading-none ${LEVEL_STYLE[level]}`}
    >
      {LEVEL_WORD[level]}
      {changed && <span aria-hidden className="absolute -right-1 -top-1 h-2 w-2 rounded-full border border-white bg-orange-500" />}
    </span>
  );
}

function GrantPill({ grant, workflow }: { grant: Grant; workflow: boolean }) {
  const style = grant === "yes"
    ? "bg-emerald-50 text-emerald-700"
    : grant === "no"
      ? "text-slate-300"
      : grant === "view"
        ? "bg-slate-100 text-slate-700"
        : "bg-amber-50 text-amber-800";
  return (
    <span
      title={workflow ? "Only through the maker-checker approval workflow" : undefined}
      className={`inline-flex items-center rounded-md px-2 py-1 text-[10.5px] font-semibold leading-none ${style}`}
    >
      {grant === "no" ? "No" : GRANT_LABELS[grant]}
      {workflow && <span className="ml-0.5 text-[#0040DF]">*</span>}
    </span>
  );
}

/** "Permissions": what each role can access, the navigation matrix (editable by Moderators) and the action rules. */
export function PermissionsTab({
  members,
  access,
  onNotify,
}: {
  members: Member[];
  access: MyAccess;
  onNotify: (text: string, tone?: "success" | "error") => void;
}) {
  const [selected, setSelected] = useState<RoleId>(access.role && access.role !== "moderator" ? access.role : "project-admin");
  const [editing, setEditing] = useState<{ role: RoleId; section: SectionId } | null>(null);
  const { overrides, canManagePermissions: editable } = access;
  const me = access.me ?? { name: "A Moderator" };
  const changedCount = Object.values(overrides).reduce((total, sections) => total + Object.keys(sections ?? {}).length, 0);

  const changeLevel = (role: RoleId, section: SectionId, level: AccessLevel) => {
    setEditing(null);
    const before = effectiveAccess(role, section, overrides);
    if (level === before) return;
    const ok = setSectionAccess(role, section, level === defaultAccess(role, section) ? null : level);
    if (!ok) {
      onNotify("Couldn't save this change. Browser storage may be full.", "error");
      return;
    }
    const sectionName = findSection(section).label;
    recordAudit("permission", me, `changed ${ROLE_NAMES[role]} access to ${sectionName} from ${ACCESS_LEVEL_INFO[before].label} to ${ACCESS_LEVEL_INFO[level].label}`);
    onNotify(`${ROLE_NAMES[role]}: ${sectionName} is now ${ACCESS_LEVEL_INFO[level].label}.`);
  };

  const resetRole = (role: RoleId) => {
    if (!resetRoleAccess(role)) {
      onNotify("Couldn't save this change. Browser storage may be full.", "error");
      return;
    }
    recordAudit("permission", me, `reset ${ROLE_NAMES[role]} access to the default matrix`);
    onNotify(`${ROLE_NAMES[role]} access is back to the defaults.`);
  };

  const guide = ROLE_GUIDES[selected];
  const role = findRole(selected);
  const roleChanges = Object.keys(overrides[selected] ?? {}).length;
  const counts = ACCESS_LEVELS.slice().reverse().map((level) => ({
    level,
    count: SECTIONS.filter((section) => effectiveAccess(selected, section.id, overrides) === level).length,
  }));

  return (
    <div className="space-y-5">
      {/* Roles */}
      <section className={card} aria-labelledby="roles-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="roles-heading" className="text-[17px] font-semibold text-slate-900">Roles</h2>
          <p className="text-[12px] text-slate-500">Every member has one role. Pick a role to see what it can access.</p>
        </div>
        <div role="radiogroup" aria-label="Role" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ROLE_IDS.map((id) => {
            const item = findRole(id);
            const count = members.filter((member) => member.role === id).length;
            const active = id === selected;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  active ? "border-[#0040DF] bg-[#F1F4FF] ring-1 ring-[#0040DF]" : "border-slate-100 bg-[#F8F9FE] hover:border-slate-200"
                }`}
              >
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${active ? "bg-[#0040DF] text-white" : "bg-[#E3E8FA] text-[#0040DF]"}`}>
                  <item.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-slate-900">{item.name}</span>
                  <span className="block truncate text-[11px] text-slate-500">
                    {ROLE_GUIDES[id].accessLevel} · {count} {count === 1 ? "member" : "members"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* The selected role */}
      <section className={card} aria-labelledby="role-detail-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E3E8FA] text-[#0040DF]">
              <role.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id="role-detail-heading" className="text-[17px] font-semibold text-slate-900">{role.name}</h2>
              <p className="text-[12px] font-medium text-[#0040DF]">{guide.accessLevel}</p>
              <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-slate-600">{role.description}</p>
            </div>
          </div>
          {access.canManagePermissions && selected !== access.actualRole && (
            <button
              type="button"
              onClick={() => {
                setPreviewRole(selected);
                onNotify(`Previewing the dashboard as ${role.name}.`);
              }}
              className="flex h-9 shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5" /> Preview as this role
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {counts.filter(({ count }) => count > 0).map(({ level, count }) => (
            <span key={level} className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F6FC] px-2.5 py-1 text-[11px] text-slate-600">
              <span className={`h-2 w-2 rounded-full ${level === "full" ? "bg-[#0040DF]" : level === "manage" ? "bg-[#7C9BF2]" : level === "view" ? "bg-slate-400" : level === "restricted" ? "bg-amber-400" : "bg-slate-200"}`} />
              {count} {ACCESS_LEVEL_INFO[level].label.toLowerCase()}
            </span>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-[#F6FBF8] p-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">Can</h3>
            <ul className="mt-2 space-y-1.5">
              {guide.can.map((item) => (
                <li key={item} className="flex gap-2 text-[12px] leading-snug text-slate-700">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-[#FDF7F7] p-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-rose-800">Restrictions</h3>
            <ul className="mt-2 space-y-1.5">
              {guide.cannot.map((item) => (
                <li key={item} className="flex gap-2 text-[12px] leading-snug text-slate-700">
                  <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        {guide.note && (
          <p className="mt-3 flex gap-2 text-[11.5px] leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0040DF]" /> {guide.note}
          </p>
        )}
      </section>

      {/* Navigation access */}
      <section className={card} aria-labelledby="matrix-heading">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="matrix-heading" className="text-[17px] font-semibold text-slate-900">Navigation access</h2>
            <p className="mt-0.5 max-w-2xl text-[12px] leading-relaxed text-slate-500">
              Which sidebar sections each role sees, and what they can do there. Sections with no access are hidden from the
              sidebar and blocked by direct link.
            </p>
          </div>
          {editable && (roleChanges > 0 || changedCount > 0) && (
            <button
              type="button"
              onClick={() => resetRole(selected)}
              disabled={roleChanges === 0}
              className="flex h-8 shrink-0 items-center gap-1.5 self-start rounded-lg px-2.5 text-[12px] font-semibold text-[#0040DF] hover:bg-[#F1F4FF] disabled:text-slate-400 disabled:hover:bg-transparent"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset {ROLE_SHORT_NAMES[selected]} to defaults
            </button>
          )}
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-slate-500">
          {ACCESS_LEVELS.slice().reverse().map((level) => (
            <span key={level} className="flex items-center gap-1.5" title={ACCESS_LEVEL_INFO[level].meaning}>
              <LevelBadge level={level} /> {level === "none" ? "No access" : ""}
            </span>
          ))}
          {changedCount > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500" /> Changed for this workspace
            </span>
          )}
        </div>

        <p className={`mb-3 flex gap-2 rounded-lg px-3 py-2.5 text-[11.5px] leading-relaxed ${editable ? "bg-[#EEF2FF] text-slate-600" : "bg-slate-50 text-slate-500"}`}>
          {editable ? <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0040DF]" /> : <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
          {editable
            ? "Click a level to change it. You can tighten a role's access, but not raise it above its standard level. The Moderator column and Team & Permissions can't be changed."
            : "Only a Moderator can change access levels."}
        </p>

        <div className="-mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-[1] bg-white py-2 pr-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Section
                </th>
                {ROLE_IDS.map((id) => (
                  <th
                    key={id}
                    scope="col"
                    className={`px-1 py-2 text-center text-[10px] font-semibold uppercase tracking-wider ${id === selected ? "rounded-t-lg bg-[#F1F4FF] text-[#0040DF]" : "text-slate-500"}`}
                  >
                    <button type="button" onClick={() => setSelected(id)} className="w-full uppercase hover:underline">
                      {ROLE_SHORT_NAMES[id]}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            {SECTION_GROUPS.map((group) => (
              <tbody key={group}>
                <tr>
                  <th colSpan={ROLE_IDS.length + 1} scope="colgroup" className="sticky left-0 bg-white pb-1.5 pt-4 text-[11px] font-semibold text-slate-900">
                    {group}
                  </th>
                </tr>
                {SECTIONS.filter((section) => section.group === group).map((section) => (
                  <tr key={section.id} className="group/row">
                    <th scope="row" className="sticky left-0 z-[1] border-t border-slate-100 bg-white py-2 pr-3 text-[12px] font-medium text-slate-700 group-hover/row:bg-[#FAFBFF]">
                      {section.label}
                    </th>
                    {ROLE_IDS.map((id) => (
                      <MatrixCell
                        key={id}
                        role={id}
                        section={section.id}
                        level={effectiveAccess(id, section.id, overrides)}
                        changed={overrides[id]?.[section.id] !== undefined}
                        highlighted={id === selected}
                        editable={editable}
                        open={editing?.role === id && editing.section === section.id}
                        onOpen={(open) => setEditing(open ? { role: id, section: section.id } : null)}
                        onChange={(level) => changeLevel(id, section.id, level)}
                      />
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      {/* Actions */}
      <section className={card} aria-labelledby="actions-heading">
        <h2 id="actions-heading" className="text-[17px] font-semibold text-slate-900">Action permissions</h2>
        <p className="mt-0.5 max-w-2xl text-[12px] leading-relaxed text-slate-500">
          Seeing a section isn&apos;t enough: each action inside it is checked too. These rules are set by the platform and
          apply in every workspace.
        </p>
        <div className="-mx-4 mt-3 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-[1] bg-white py-2 pr-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Action
                </th>
                {ROLE_IDS.map((id) => (
                  <th
                    key={id}
                    scope="col"
                    className={`px-1 py-2 text-center text-[10px] font-semibold uppercase tracking-wider ${id === selected ? "rounded-t-lg bg-[#F1F4FF] text-[#0040DF]" : "text-slate-500"}`}
                  >
                    {ROLE_SHORT_NAMES[id]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ACTIONS.map((action) => (
                <tr key={action.id}>
                  <th scope="row" className="sticky left-0 z-[1] border-t border-slate-100 bg-white py-2 pr-3 text-[12px] font-medium text-slate-700">
                    {action.label}
                  </th>
                  {ROLE_IDS.map((id) => {
                    const { grant, workflow } = actionGrant(id, action.id);
                    return (
                      <td key={id} className={`border-t border-slate-100 px-1 py-2 text-center ${id === selected ? "bg-[#F1F4FF]" : ""}`}>
                        <GrantPill grant={grant} workflow={workflow} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
          <span className="font-semibold text-[#0040DF]">*</span> Financial transactions are initiated and approved only through
          the organisation&apos;s maker-checker approval workflow. No role bypasses it, including full access.
        </p>
      </section>
    </div>
  );
}

/** One role's level in one section; a Moderator can click it to pick another level. */
function MatrixCell({
  role,
  section,
  level,
  changed,
  highlighted,
  editable,
  open,
  onOpen,
  onChange,
}: {
  role: RoleId;
  section: SectionId;
  level: AccessLevel;
  changed: boolean;
  highlighted: boolean;
  editable: boolean;
  open: boolean;
  onOpen: (open: boolean) => void;
  onChange: (level: AccessLevel) => void;
}) {
  const ref = useRef<HTMLTableCellElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  // The menu is placed against the window, so the scrolling table around it can't clip it.
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const locked = isLockedCell(role, section);
  const standard = defaultAccess(role, section);
  const sectionName = findSection(section).label;

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) onOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpen(false);
    };
    const onScroll = (event: Event) => {
      if (!menuRef.current?.contains(event.target as Node)) onOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [open, onOpen]);

  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (open) {
      onOpen(false);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const width = 208;
    const height = 172;
    const below = rect.bottom + 4 + height <= window.innerHeight;
    setPos({
      top: below ? rect.bottom + 4 : Math.max(8, rect.top - 4 - height),
      left: Math.min(Math.max(8, rect.left + rect.width / 2 - width / 2), window.innerWidth - width - 8),
    });
    onOpen(true);
  };

  const title = `${ROLE_NAMES[role]} · ${sectionName}: ${ACCESS_LEVEL_INFO[level].label}${changed ? ` (standard: ${ACCESS_LEVEL_INFO[standard].label})` : ""}`;

  return (
    <td ref={ref} className={`relative border-t border-slate-100 px-1 py-1.5 text-center ${highlighted ? "bg-[#F1F4FF]" : ""}`}>
      {editable && !locked ? (
        <button
          type="button"
          title={title}
          aria-label={`${title}. Change`}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={toggle}
          className="rounded-md p-0.5 hover:ring-2 hover:ring-[#0040DF]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0040DF]/40"
        >
          <LevelBadge level={level} changed={changed} />
        </button>
      ) : (
        <span title={locked && editable ? `${title}. This can't be changed.` : title} className="inline-flex p-0.5">
          <LevelBadge level={level} changed={changed} />
        </span>
      )}
      {open && pos && (
        <ul
          ref={menuRef}
          role="listbox"
          style={{ top: pos.top, left: pos.left }}
          aria-label={`${ROLE_NAMES[role]} access to ${sectionName}`}
          className="fixed z-50 w-52 rounded-lg border border-slate-200 bg-white py-1 text-left shadow-lg"
        >
          {ACCESS_LEVELS.slice().reverse().map((option) => {
            const allowed = canSetLevel(role, section, option);
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option === level}
                  disabled={!allowed}
                  title={allowed ? ACCESS_LEVEL_INFO[option].meaning : "Above this role's standard level"}
                  onClick={() => onChange(option)}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-[12px] text-slate-700 hover:bg-[#F1F3FD] disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                >
                  <span className="flex-1">
                    {ACCESS_LEVEL_INFO[option].label}
                    {option === standard && <span className="ml-1 text-[10px] text-slate-400">(standard)</span>}
                  </span>
                  {option === level && <Check className="h-3.5 w-3.5 text-[#0040DF]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </td>
  );
}
