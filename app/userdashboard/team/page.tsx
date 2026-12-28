"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Ellipsis, Info, Lock, Plus, Search, TriangleAlert, UserPlus, Users, X } from "lucide-react";
import { ROLE_NAMES, assignableRoles, teamChangeBlocker, type TeamChange } from "@/lib/permissions";
import { ROLES, STATUSES, firstName, type Member, type MemberStatus, type RoleId } from "./team-data";
import { inviteMember, removeMember, resendInvitation, updateMember, useTeamMembers } from "./team-store";
import { recordAudit, useMyAccess } from "./access-store";
import { inviteByEmail, removeServerMember, updateServerMember } from "./team-server";
import { Avatar, Drawer, DrawerHeader, RolePill, StatusPill } from "./team-ui";
import { InvitePanel } from "./InvitePanel";
import { MemberPanel, type MemberBlockers } from "./MemberPanel";
import { PermissionsTab, useRoleRoute } from "./PermissionsTab";
import { ActivityTab } from "./ActivityTab";

type Notice = { text: string; tone: "success" | "error"; undo?: () => void };
type Panel = { kind: "invite" } | { kind: "roles" } | { kind: "member"; id: string; changeRole?: boolean } | null;

const STORAGE_ERROR = "Couldn't save this change. Browser storage may be full.";

/* ─────────────── the open tab, kept in the address (#permissions) so it can be linked ─────────────── */

type Tab = "members" | "permissions" | "activity";
const TABS: { id: Tab; label: string }[] = [
  { id: "members", label: "Members" },
  { id: "permissions", label: "Permissions" },
  { id: "activity", label: "Activity" },
];
const tabListeners = new Set<() => void>();
const readTab = (): Tab => {
  // "#permissions/<role>" is a role page inside the Permissions tab.
  const hash = window.location.hash.slice(1).split("/")[0];
  return hash === "permissions" || hash === "activity" ? hash : "members";
};
const subscribeTab = (listener: () => void) => {
  tabListeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    tabListeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
};
const openTab = (tab: Tab) => {
  window.history.replaceState(window.history.state, "", tab === "members" ? window.location.pathname + window.location.search : `#${tab}`);
  tabListeners.forEach((listener) => listener());
};

export default function TeamPage() {
  const localMembers = useTeamMembers();
  const access = useMyAccess();
  // Signed in: the workspace's real team from the database. Otherwise (the static preview): the sample team.
  const server = access.mode === "server";
  const members = server ? (access.team.status === "ready" ? access.team.members : []) : localMembers;
  const tab = useSyncExternalStore(subscribeTab, readTab, () => "members" as Tab);
  // A role page (#permissions/<role>) has its own breadcrumb header instead of the page header and tabs.
  const roleRoute = useRoleRoute();
  const rolePage = tab === "permissions" && roleRoute !== null;
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<MemberStatus | "all">("all");
  const [panel, setPanel] = useState<Panel>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Who is acting: the signed-in member with the role the page is shown for (a previewed one too).
  const me = access.me;
  const actor = access.role ? { id: me?.id ?? "", role: access.role } : null;
  const actorName = { name: me?.name ?? "Someone" };
  const activeModerators = members.filter((m) => m.role === "moderator" && m.status === "active").length;
  const assignable = actor ? assignableRoles(actor.role) : [];

  const blocker = (target: Member, change: TeamChange, nextRole?: RoleId) => {
    if (!actor) return "You don't have access to manage the team.";
    // Names and emails belong to each person's own account once the team is real.
    if (server && change === "details") return "Names and emails come from each person's own FintecConnect account.";
    if (server && change === "status" && target.status === "invited") return "Invitations can be resent or withdrawn.";
    return teamChangeBlocker(actor, target, change, activeModerators, nextRole);
  };
  const blockersFor = (target: Member): MemberBlockers => ({
    role: blocker(target, "role", target.role),
    status: blocker(target, "status"),
    remove: blocker(target, "remove"),
    details: blocker(target, "details"),
    resend: blocker(target, "resend"),
  });

  const notify = (next: Notice) => {
    setNotice(next);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), next.undo ? 6000 : 3000);
  };
  const say = (text: string, tone: "success" | "error" = "success") => notify({ text, tone });

  const closePanel = React.useCallback(() => setPanel(null), []);

  const invite = async (email: string, role: RoleId, message: string) => {
    if (!actor || !access.canManageTeam || !assignable.includes(role)) {
      say(`You can't invite someone as ${ROLE_NAMES[role]}.`, "error");
      return;
    }
    setPanel(null);
    const address = email.trim().toLowerCase();
    if (server) {
      say(`Sending an invitation to ${address}…`);
      const result = await inviteByEmail(address, role, message);
      if (!result.ok) say(result.error, "error");
      else if (!result.emailSent) {
        say(
          `Invitation saved, but the email to ${address} couldn't be sent. ${result.note || "Check the server email configuration."} Try Resend invitation.`,
          "error",
        );
      }
      else say(`Invitation emailed to ${address}.`);
      return;
    }
    const { ok } = inviteMember(address, role, message);
    if (ok) recordAudit("invite", actorName, `invited ${address} as ${ROLE_NAMES[role]}`);
    notify(ok ? { text: `Invitation sent to ${address}.`, tone: "success" } : { text: STORAGE_ERROR, tone: "error" });
  };

  const update = async (member: Member, patch: Partial<Omit<Member, "id">>, what: string) => {
    // Checked again here, so a stale panel or menu can't make a change the rules refuse.
    const refusal = patch.role !== undefined && patch.role !== member.role
      ? blocker(member, "role", patch.role)
      : patch.status !== undefined && patch.status !== member.status
        ? blocker(member, "status")
        : blocker(member, "details");
    if (refusal) {
      say(refusal, "error");
      return;
    }
    if (server) {
      const roleChange = patch.role !== undefined && patch.role !== member.role ? patch.role : undefined;
      const statusChange = patch.status !== undefined && patch.status !== member.status && patch.status !== "invited" ? patch.status : undefined;
      // An invitation's role can't be edited: a new invitation with the new role replaces it (and is emailed).
      const result = member.status === "invited"
        ? roleChange ? await inviteByEmail(member.email, roleChange, member.message ?? "") : { ok: true as const }
        : roleChange || statusChange ? await updateServerMember(member.id, { role: roleChange, status: statusChange }) : { ok: true as const };
      if (!result.ok) say(result.error, "error");
      else if (member.status === "invited" && roleChange && "emailSent" in result && !result.emailSent) {
        say(
          `The new invitation was saved, but the email to ${member.email} couldn't be sent. ${result.note || "Check the server email configuration."}`,
          "error",
        );
      } else {
        say(member.status === "invited" && roleChange ? `A new invitation as ${ROLE_NAMES[roleChange]} was emailed to ${member.email}.` : what);
      }
      return;
    }
    if (!updateMember(member.id, patch)) {
      say(STORAGE_ERROR, "error");
      return;
    }
    if (patch.role !== undefined && patch.role !== member.role) {
      recordAudit("role", actorName, `changed ${member.name}'s role from ${ROLE_NAMES[member.role]} to ${ROLE_NAMES[patch.role]}`);
    }
    if (patch.status !== undefined && patch.status !== member.status) {
      recordAudit("status", actorName, patch.status === "suspended" ? `suspended ${member.name}'s access` : `restored ${member.name}'s access`);
    }
    if ((patch.name !== undefined && patch.name !== member.name) || (patch.email !== undefined && patch.email !== member.email)) {
      recordAudit("details", actorName, `updated ${patch.name ?? member.name}'s details`);
    }
    say(what);
  };

  const remove = async (member: Member) => {
    setMenuFor(null);
    const refusal = blocker(member, "remove");
    if (refusal) {
      say(refusal, "error");
      return;
    }
    setPanel((p) => (p?.kind === "member" && p.id === member.id ? null : p));
    if (server) {
      const result = await removeServerMember(member);
      if (!result.ok) say(result.error, "error");
      else say(member.status === "invited" ? `The invitation to ${member.email} was withdrawn.` : `${member.name} was removed from the team.`);
      return;
    }
    const { ok, restore } = removeMember(member.id);
    if (!ok) {
      say(STORAGE_ERROR, "error");
      return;
    }
    recordAudit("remove", actorName, `removed ${member.name} (${ROLE_NAMES[member.role]}) from the team`);
    notify({
      text: `${member.name} was removed from the team.`,
      tone: "success",
      undo: () => {
        restore();
        recordAudit("restore", actorName, `undid removing ${member.name}`);
        setNotice(null);
      },
    });
  };

  const resend = async (member: Member) => {
    setMenuFor(null);
    const refusal = blocker(member, "resend");
    if (refusal) {
      say(refusal, "error");
      return;
    }
    if (server) {
      // A fresh invitation (new link, new 48 hours) replaces the open one.
      const result = await inviteByEmail(member.email, member.role, member.message ?? "");
      if (!result.ok) say(result.error, "error");
      else if (!result.emailSent) {
        say(
          `The email to ${member.email} couldn't be sent. ${result.note || "Check the server email configuration."}`,
          "error",
        );
      }
      else say(`Invitation resent to ${member.email}.`);
      return;
    }
    const ok = resendInvitation(member.id);
    if (ok) recordAudit("resend", actorName, `resent ${member.email}'s invitation`);
    notify(ok ? { text: `Invitation resent to ${member.email}.`, tone: "success" } : { text: STORAGE_ERROR, tone: "error" });
  };

  const q = query.trim().toLowerCase();
  const visible = members.filter((m) => {
    if (roleFilter !== "all" && m.role !== roleFilter) return false;
    if (statusFilter !== "all" && m.status !== statusFilter) return false;
    return !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  });
  const filtered = q !== "" || roleFilter !== "all" || statusFilter !== "all";
  const clearFilters = () => {
    setQuery("");
    setRoleFilter("all");
    setStatusFilter("all");
  };

  const openMember = panel?.kind === "member" ? members.find((m) => m.id === panel.id) : undefined;
  const columns = "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_96px_64px]";

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* Header */}
      {!rolePage && (
      <>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold leading-tight text-slate-900">Team &amp; Access</h1>
          <p className="mt-1 text-[13px] text-slate-600">
            Manage your organisation&apos;s members and control what they can access across FintecConnect.
          </p>
        </div>
        {access.canManageTeam && (
          <button
            type="button"
            onClick={() => {
              openTab("members");
              setPanel({ kind: "invite" });
            }}
            className="flex h-10 shrink-0 items-center gap-2 self-start rounded-lg bg-[#0040DF] px-4 text-[13px] font-medium text-white shadow-sm hover:bg-[#0035b8]"
          >
            <UserPlus className="h-4 w-4" /> Invite member
          </button>
        )}
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Team and access" className="mb-5 flex gap-6 border-b border-slate-200">
        {TABS.map((item) => (
          <button
            key={item.id}
            id={`team-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-controls={`team-panel-${item.id}`}
            onClick={() => openTab(item.id)}
            className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-[13px] transition-colors ${
              tab === item.id ? "border-[#0040DF] font-semibold text-[#0040DF]" : "border-transparent font-medium text-slate-500 hover:text-slate-800"
            }`}
          >
            {item.label}
            {item.id === "members" && (
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${tab === item.id ? "bg-[#E3E8FA] text-[#0040DF]" : "bg-slate-100 text-slate-500"}`}>
                {members.length}
              </span>
            )}
          </button>
        ))}
      </div>
      </>
      )}

      {tab === "permissions" && (
        <div role="tabpanel" id="team-panel-permissions" aria-labelledby="team-tab-permissions">
          <PermissionsTab members={members} access={access} onNotify={say} />
        </div>
      )}

      {tab === "activity" && (
        <div role="tabpanel" id="team-panel-activity" aria-labelledby="team-tab-activity">
          <ActivityTab />
        </div>
      )}

      {/* Team members card */}
      {tab === "members" && (
      <section role="tabpanel" id="team-panel-members" aria-labelledby="team-tab-members" className="relative rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_4px_24px_-12px_rgba(15,23,42,0.12)] sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex items-center gap-2.5 whitespace-nowrap">
            <h2 className="text-[17px] font-semibold text-slate-900">Team members</h2>
            <span className="rounded-full bg-[#E3E8FA] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#3A4A7A]">
              {members.length} {members.length === 1 ? "member" : "members"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPanel({ kind: "roles" })}
            aria-haspopup="dialog"
            className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-[#0040DF] hover:underline"
          >
            <Info className="h-3.5 w-3.5" /> View Role Info
          </button>
        </div>

        {/* Search + filters */}
        <div className="mb-3 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search by name or email"
              className="h-10 w-full rounded-lg border border-slate-200 bg-[#F5F6FC] pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-500 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex gap-2">
            <FilterSelect label="Filter by role" value={roleFilter} onChange={(v) => setRoleFilter(v as RoleId | "all")} className="flex-1 sm:w-[170px]">
              <option value="all">All roles</option>
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect label="Filter by status" value={statusFilter} onChange={(v) => setStatusFilter(v as MemberStatus | "all")} className="flex-1 sm:w-[96px]">
              <option value="all">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </FilterSelect>
          </div>
        </div>

        {/* Table */}
        <div role="table" aria-label="Team members">
          <div role="row" className={`grid grid-cols-[minmax(0,1fr)_64px] items-center rounded-lg bg-[#EEF1FD] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 ${columns}`}>
            <span role="columnheader">Member</span>
            <span role="columnheader" className="hidden md:block">Role</span>
            <span role="columnheader" className="hidden md:block">Status</span>
            <span role="columnheader" className="text-right">Actions</span>
          </div>

          {members.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-b-lg bg-[#F8F9FE] px-6 py-12 text-center">
              <Users className="h-7 w-7 text-slate-800" strokeWidth={1.6} />
              <p className="mt-3 text-[13px] italic text-slate-600">No collaborators yet.</p>
              <p className="mt-1 max-w-sm text-[10px] text-slate-400">
                You have not invited anyone to your team yet. Invite a member to view and manage them here.
              </p>
              {access.canManageTeam && (
                <button
                  type="button"
                  onClick={() => setPanel({ kind: "invite" })}
                  className="mt-3 flex items-center gap-1.5 text-[13px] font-medium text-[#0040DF] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add a team member
                </button>
              )}
            </div>
          ) : visible.length === 0 ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-b-lg bg-[#F8F9FE] px-6 py-10 text-center">
              <p className="text-[13px] font-semibold text-slate-800">No members match your filters</p>
              <p className="mt-1 text-[12px] text-slate-500">Try a different name, role or status.</p>
              {filtered && (
                <button type="button" onClick={clearFilters} className="mt-3 text-[12px] font-semibold text-[#0040DF] hover:underline">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div role="rowgroup">
              {visible.map((m) => (
                <div
                  key={m.id}
                  role="row"
                  tabIndex={0}
                  onClick={() => setPanel({ kind: "member", id: m.id })}
                  onKeyDown={(e) => {
                    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      setPanel({ kind: "member", id: m.id });
                    }
                  }}
                  className={`relative grid cursor-pointer grid-cols-[minmax(0,1fr)_64px] items-center gap-y-2 rounded-lg px-3 py-3 transition-colors hover:bg-[#F7F8FE] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 ${columns}`}
                >
                  <div role="cell" className="flex min-w-0 items-center gap-3">
                    <Avatar member={m} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-900">
                        {m.name}
                        {m.id === me?.id && <span className="ml-1.5 text-[11px] font-medium text-slate-500">(you)</span>}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{m.email}</p>
                      {/* On small screens the role and status sit under the name. */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 md:hidden">
                        <RolePill role={m.role} />
                        <StatusPill status={m.status} />
                      </div>
                    </div>
                  </div>
                  <div role="cell" className="hidden min-w-0 md:block">
                    <RolePill role={m.role} />
                  </div>
                  <div role="cell" className="hidden md:block">
                    <StatusPill status={m.status} />
                  </div>
                  <div role="cell" className="flex justify-end">
                    <RowActions
                      member={m}
                      blockers={blockersFor(m)}
                      open={menuFor === m.id}
                      onToggle={(open) => setMenuFor(open ? m.id : null)}
                      onView={() => {
                        setMenuFor(null);
                        setPanel({ kind: "member", id: m.id });
                      }}
                      onChangeRole={() => {
                        setMenuFor(null);
                        setPanel({ kind: "member", id: m.id, changeRole: true });
                      }}
                      onResend={() => resend(m)}
                      onToggleSuspend={() => {
                        setMenuFor(null);
                        const suspend = m.status === "active";
                        update(m, { status: suspend ? "suspended" : "active" }, suspend ? `${m.name}'s access is suspended.` : `${m.name}'s access is restored.`);
                      }}
                      onRemove={() => remove(m)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-5 flex items-center gap-1.5 text-[11px] text-slate-600">
          <Info className="h-3.5 w-3.5 shrink-0" /> Click any member to view details or manage their access.
        </p>
      </section>
      )}

      {panel?.kind === "invite" && (
        <InvitePanel members={members} assignable={assignable} onClose={closePanel} onInvite={invite} />
      )}
      {panel?.kind === "roles" && (
        <RolesPanel
          members={members}
          canInvite={access.canManageTeam}
          onClose={closePanel}
          onInvite={() => setPanel({ kind: "invite" })}
          onOpenPermissions={() => {
            setPanel(null);
            openTab("permissions");
          }}
        />
      )}
      {openMember && panel?.kind === "member" && (
        <MemberPanel
          key={openMember.id}
          member={openMember}
          members={members}
          isYou={openMember.id === me?.id}
          blockers={blockersFor(openMember)}
          assignable={assignable}
          overrides={access.overrides}
          startWithRoleChange={!!panel.changeRole}
          onClose={closePanel}
          onUpdate={(patch, what) => update(openMember, patch, what)}
          onRemove={() => remove(openMember)}
          onResend={() => resend(openMember)}
          onViewPermissions={() => {
            setPanel(null);
            window.location.hash = `permissions/${openMember.role}`;
          }}
        />
      )}

      {notice && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 z-[60] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl border px-4 py-3 text-[13px] shadow-lg ${
            notice.tone === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-slate-200 bg-white text-slate-800"
          }`}
        >
          {notice.tone === "error" ? <TriangleAlert className="h-4 w-4 shrink-0" /> : <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
          <span>{notice.text}</span>
          {notice.undo && (
            <button type="button" onClick={notice.undo} className="ml-1 font-semibold text-[#0040DF] hover:underline">
              Undo
            </button>
          )}
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)} className="ml-1 text-slate-400 hover:text-slate-700">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Filters -------------------------------- */

function FilterSelect({
  label,
  value,
  onChange,
  className = "",
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`relative ${className}`}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full appearance-none truncate rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-[12px] text-slate-700 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </div>
  );
}

/* ------------------------- Roles & permissions ------------------------- */

/** "View Role Info": what each role can access, in the same side panel as "Invite member". */
function RolesPanel({
  members,
  canInvite,
  onClose,
  onInvite,
  onOpenPermissions,
}: {
  members: Member[];
  canInvite: boolean;
  onClose: () => void;
  onInvite: () => void;
  onOpenPermissions: () => void;
}) {
  return (
    <Drawer label="Roles and permissions" onClose={onClose}>
      <DrawerHeader title="Roles & permissions" subtitle="Understand what each role can access." onClose={onClose} />
      <ul className="flex-1 space-y-2.5 overflow-y-auto px-5 py-5">
        {ROLES.map((r) => {
          const count = members.filter((m) => m.role === r.id).length;
          return (
            <li key={r.id} className="rounded-xl border border-slate-100 bg-[#F8F9FE] p-3.5 dashdark:bg-[#333333]">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#E3E8FA] text-[#0040DF] dashdark:bg-blue-950/50 dashdark:text-[#a9c7ff]">
                  <r.icon className="h-4 w-4" />
                </span>
                <p className="min-w-0 flex-1 text-[13px] font-semibold text-slate-900">{r.name}</p>
                <span className="shrink-0 text-[10.5px] font-medium text-slate-500">
                  {count} {count === 1 ? "member" : "members"}
                </span>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-slate-600">{r.description}</p>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onOpenPermissions} className="text-[12px] font-semibold text-[#0040DF] hover:underline">
            See the full permission matrix →
          </button>
        </li>
      </ul>
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-5 py-4">
        <button type="button" onClick={onClose} className="h-9 rounded-lg px-3 text-[12px] font-medium text-slate-700 hover:bg-slate-100">
          Close
        </button>
        {canInvite && (
          <button
            type="button"
            onClick={onInvite}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#0040DF] px-4 text-[12px] font-semibold text-white shadow-sm hover:bg-[#0035b8]"
          >
            <UserPlus className="h-3.5 w-3.5" /> Invite member
          </button>
        )}
      </div>
    </Drawer>
  );
}

/* ----------------------------- Row actions ----------------------------- */

function RowActions({
  member,
  blockers,
  open,
  onToggle,
  onView,
  onChangeRole,
  onResend,
  onToggleSuspend,
  onRemove,
}: {
  member: Member;
  blockers: MemberBlockers;
  open: boolean;
  onToggle: (open: boolean) => void;
  onView: () => void;
  onChangeRole: () => void;
  onResend: () => void;
  onToggleSuspend: () => void;
  onRemove: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onToggle(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onToggle(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onToggle]);

  const item = "flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-slate-700 hover:bg-[#F1F3FD] disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent dashdark:hover:bg-[#3a3a3a]";
  // Changes the rules refuse stay in the menu, greyed, with the reason on hover.
  const guarded = (reason: string | null, label: React.ReactNode, onClick: () => void, extra = "") => (
    <button type="button" role="menuitem" className={`${item} ${extra}`} onClick={onClick} disabled={!!reason} title={reason ?? undefined}>
      <span className="flex-1">{label}</span>
      {reason && <Lock className="h-3 w-3 shrink-0" />}
    </button>
  );
  const anyAllowed = !blockers.role || !blockers.status || !blockers.remove;

  return (
    // Clicks here never open the member panel underneath.
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={`Actions for ${member.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => onToggle(!open)}
        className="grid h-7 w-7 place-items-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      >
        <Ellipsis className="h-4 w-4" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dashdark:bg-[#2c2c2c]">
          <button type="button" role="menuitem" className={item} onClick={onView}>
            View details
          </button>
          {guarded(blockers.role, "Change role", onChangeRole)}
          {member.status === "invited"
            ? guarded(blockers.resend, "Resend invitation", onResend)
            : guarded(blockers.status, member.status === "active" ? "Suspend access" : "Restore access", onToggleSuspend)}
          <div className="my-1 border-t border-slate-100" />
          {guarded(blockers.remove, `Remove ${firstName(member.name)}`, onRemove, blockers.remove ? "" : "text-rose-600 hover:bg-rose-50")}
          {!anyAllowed && (
            <p className="border-t border-slate-100 px-3 pb-1.5 pt-2 text-[10.5px] leading-snug text-slate-500">{blockers.role}</p>
          )}
        </div>
      )}
    </div>
  );
}
