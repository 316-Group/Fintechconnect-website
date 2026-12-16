"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { CurrentUser } from "@/lib/current-user";
import {
  ACCESS_LEVEL_INFO, ACTIONS, GRANT_LABELS, ROLE_NAMES, canManageTeam, cleanOverrides, findSection, isAccessLevel,
  isRoleId, isSectionId, type AccessLevel, type AccessOverrides, type Grant, type OverrideKey, type RoleId,
} from "@/lib/permissions";
import { AVATAR_COLORS, nameFromEmail, type Member } from "./team-data";
import type { AuditEntry, AuditKind } from "./access-store";

/*
 * The signed-in user's team, from the database (app/api/team). Someone with no workspace and no
 * invitation gets a new workspace with themselves as its Moderator; someone invited is offered
 * the invitation instead. The sample team in team-store.ts is only for the static preview.
 */

export type PendingInvite = { id: string; workspaceName: string; inviterName: string; role: RoleId; roleName: string; expiresAt: string };

export type ServerTeam =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "invited"; invitations: PendingInvite[] }
  | { status: "suspended" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      workspace: { id: string; name: string };
      role: RoleId;
      /** The signed-in member's row. */
      me: Member;
      members: Member[];
      overrides: AccessOverrides;
      audit: AuditEntry[];
    };

const IDLE: ServerTeam = { status: "idle" };
let state: ServerTeam = IDLE;
let loadedFor: string | null = null;
const listeners = new Set<() => void>();

function publish(next: ServerTeam) {
  state = next;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The team for `user` (null when signed out or there's no auth server: then it stays idle). */
export function useServerTeam(user: CurrentUser | null): ServerTeam {
  const snapshot = useSyncExternalStore(subscribe, () => state, () => IDLE);
  const userId = user?.id ?? null;
  useEffect(() => {
    if (user && loadedFor !== user.id) void load(user);
    // Only a different account means a different team.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
  return user ? snapshot : IDLE;
}

let currentUser: CurrentUser | null = null;

function load(user: CurrentUser, quiet = false): Promise<void> {
  currentUser = user;
  loadedFor = user.id;
  if (!quiet) publish({ status: "loading" });
  const mine = fetchTeam(user).then((next) => {
    if (loadedFor === user.id) publish(next);
  });
  return mine;
}

/** Loads the team again (after a change), keeping the current one on screen meanwhile. */
export function refreshTeam(): Promise<void> {
  return currentUser ? load(currentUser, state.status === "ready") : Promise.resolve();
}

/* ───────────────────────────── requests ───────────────────────────── */

type Reply = { ok: boolean; status: number; data: Record<string, unknown> | null; error: string };

async function api(path: string, init?: { method?: string; body?: unknown }): Promise<Reply> {
  try {
    const response = await fetch(path, {
      method: init?.method ?? "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    const data = response.status === 204 ? null : ((await response.json().catch(() => null)) as Record<string, unknown> | null);
    const error = typeof data?.error === "string" ? data.error : response.ok ? "" : "Something went wrong. Please try again.";
    return { ok: response.ok, status: response.status, data, error };
  } catch {
    return { ok: false, status: 0, data: null, error: "Couldn't reach the server. Check your connection and try again." };
  }
}

const workspaceQuery = () => (state.status === "ready" ? `workspace=${encodeURIComponent(state.workspace.id)}` : "");
const colorFor = (id: string) => [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_COLORS.length;

async function fetchTeam(user: CurrentUser): Promise<ServerTeam> {
  let info = await api("/api/team/workspace");
  if (!info.ok) return { status: "error", message: info.error };
  let workspace = info.data?.workspace as { id: string; name: string; role: string } | null;
  if (!workspace) {
    const invitations = (info.data?.invitations ?? []) as PendingInvite[];
    if (invitations.length) return { status: "invited", invitations };
    if (info.data?.suspended) return { status: "suspended" };
    // Nobody has invited them: they get their own workspace, as its Moderator.
    const created = await api("/api/team/workspace", { method: "POST", body: {} });
    if (!created.ok && created.status !== 409) return { status: "error", message: created.error };
    info = await api("/api/team/workspace");
    workspace = (info.data?.workspace as typeof workspace) ?? null;
    if (!workspace) return { status: "error", message: info.error || "Couldn't set up your workspace." };
  }
  if (!isRoleId(workspace.role)) return { status: "error", message: "Your role in this workspace isn't recognised." };
  const role = workspace.role;
  const query = `?workspace=${encodeURIComponent(workspace.id)}`;

  const self: Member = { id: "me", name: user.fullName, email: user.email, role, status: "active", addedAt: Date.now(), color: colorFor(user.id) };
  if (!canManageTeam(role)) {
    // Only Moderators and Project Admins see the team (spec §9), and only Project Admin's access can change.
    return { status: "ready", workspace, role, me: self, members: [self], overrides: {}, audit: [] };
  }

  const [team, permissions, audit] = await Promise.all([
    api(`/api/team/members${query}`),
    api(`/api/team/permissions${query}`),
    api(`/api/team/audit${query}`),
  ]);
  if (!team.ok) return { status: "error", message: team.error };

  type ApiMember = { id: string; userId: string; name: string; email: string; role: RoleId; status: "active" | "suspended"; addedAt: string; invitedBy: string | null; isYou: boolean };
  type ApiInvitation = { id: string; email: string; role: RoleId; invitedAt: string; invitedBy: string };
  const apiMembers = (team.data?.members ?? []) as ApiMember[];
  const apiInvitations = (team.data?.invitations ?? []) as ApiInvitation[];
  // Invitations name the inviting user; the team lists memberships.
  const membershipOfUser = new Map(apiMembers.map((m) => [m.userId, m.id]));

  const members: Member[] = [
    ...apiMembers.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      role: m.role,
      status: m.status,
      addedAt: Date.parse(m.addedAt),
      invitedBy: m.invitedBy ? membershipOfUser.get(m.invitedBy) ?? "former" : undefined,
      color: colorFor(m.id),
    })),
    ...apiInvitations.map((i) => ({
      id: `inv:${i.id}`,
      name: nameFromEmail(i.email),
      email: i.email,
      role: i.role,
      status: "invited" as const,
      addedAt: Date.parse(i.invitedAt),
      invitedBy: membershipOfUser.get(i.invitedBy) ?? "former",
      color: colorFor(i.id),
    })),
  ];
  const me = members.find((m) => m.id === apiMembers.find((a) => a.isYou)?.id) ?? self;
  const names = new Map(members.map((m) => [m.id, m.name]));

  return {
    status: "ready",
    workspace: { id: workspace.id, name: workspace.name },
    role,
    me,
    members,
    overrides: permissions.ok ? cleanOverrides(permissions.data?.overrides) : {},
    audit: audit.ok ? ((audit.data?.entries ?? []) as ApiAuditEntry[]).map((entry) => toAuditEntry(entry, names)) : [],
  };
}

/* ───────────────────────────── the activity log ───────────────────────────── */

type ApiAuditEntry = { id: string; at: string; actorName: string; action: string; targetId: string | null; details: Record<string, unknown> | null };

const roleName = (value: unknown) => (isRoleId(value) ? ROLE_NAMES[value] : "a role");

function toAuditEntry(entry: ApiAuditEntry, names: Map<string, string>): AuditEntry {
  const d = entry.details ?? {};
  const who = typeof d.name === "string" ? d.name : (entry.targetId && names.get(entry.targetId)) || "a member";
  const kinds: Record<string, [AuditKind, string]> = {
    "member.invited": ["invite", `invited ${d.email} as ${roleName(d.role)}`],
    "member.joined": ["invite", `joined as ${roleName(d.role)}`],
    "member.invitation_revoked": ["remove", `withdrew ${d.email}'s invitation`],
    "member.role_changed": ["role", `changed ${who}'s role from ${roleName(d.from)} to ${roleName(d.to)}`],
    "member.suspended": ["status", `suspended ${who}'s access`],
    "member.restored": ["status", `restored ${who}'s access`],
    "member.removed": ["remove", `removed ${who}${isRoleId(d.role) ? ` (${ROLE_NAMES[d.role]})` : ""} from the team`],
    "workspace.created": ["details", `created the workspace ${typeof d.name === "string" ? d.name : ""}`.trim()],
  };
  let kind: AuditKind = "details";
  let summary = entry.action;
  if (entry.action === "permission.changed") {
    kind = "permission";
    const target = roleName(entry.targetId);
    if (isSectionId(d.section) && isAccessLevel(d.from) && isAccessLevel(d.to)) {
      summary = `changed ${target} access to ${findSection(d.section).label} from ${ACCESS_LEVEL_INFO[d.from].label} to ${ACCESS_LEVEL_INFO[d.to].label}`;
    } else {
      const action = ACTIONS.find((item) => item.id === d.action);
      const label = (grant: unknown) => GRANT_LABELS[grant as Grant] ?? String(grant);
      summary = `changed ${target}'s "${action?.label ?? d.action}" permission from ${label(d.from)} to ${label(d.to)}`;
    }
  } else if (kinds[entry.action]) {
    [kind, summary] = kinds[entry.action];
  }
  return { id: entry.id, at: Date.parse(entry.at), kind, actorName: entry.actorName, summary };
}

/* ───────────────────────────── changes ───────────────────────────── */

export type Result = { ok: true; note?: string } | { ok: false; error: string };

async function done(reply: Reply): Promise<Result> {
  if (!reply.ok) return { ok: false, error: reply.error };
  await refreshTeam();
  return { ok: true };
}

/** Invites someone (or re-invites: a new invitation replaces their open one and is emailed again). */
export async function inviteByEmail(email: string, role: RoleId, message: string): Promise<Result & { emailSent?: boolean }> {
  const reply = await api(`/api/team/invitations?${workspaceQuery()}`, {
    method: "POST",
    body: { workspace: state.status === "ready" ? state.workspace.id : undefined, email, role, message },
  });
  if (!reply.ok) return { ok: false, error: reply.error };
  await refreshTeam();
  const emailSent = reply.data?.emailSent === true;
  return { ok: true, emailSent, note: emailSent ? undefined : String(reply.data?.emailError ?? "") };
}

export function updateServerMember(id: string, patch: { role?: RoleId; status?: "active" | "suspended" }) {
  return api(`/api/team/members/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { workspace: state.status === "ready" ? state.workspace.id : undefined, ...patch },
  }).then(done);
}

/** Removes a member, or withdraws an invitation. */
export function removeServerMember(member: Member) {
  const path = member.id.startsWith("inv:")
    ? `/api/team/invitations?id=${encodeURIComponent(member.id.slice(4))}&${workspaceQuery()}`
    : `/api/team/members/${encodeURIComponent(member.id)}?${workspaceQuery()}`;
  return api(path, { method: "DELETE" }).then(done);
}

/** Saves a role's changed sections and actions, one request each, then reloads. */
export async function saveServerOverrides(role: RoleId, changes: { key: OverrideKey; level: AccessLevel | null; grant?: Grant | null }[]): Promise<Result> {
  const workspace = state.status === "ready" ? state.workspace.id : undefined;
  for (const change of changes) {
    const body = change.key.startsWith("action:")
      ? { workspace, role, action: change.key.slice("action:".length), grant: change.grant ?? null }
      : { workspace, role, section: change.key, level: change.level };
    const reply = await api("/api/team/permissions", { method: "PUT", body });
    if (!reply.ok) {
      await refreshTeam();
      return { ok: false, error: reply.error };
    }
  }
  await refreshTeam();
  return { ok: true };
}

/** Accepts an invitation to the signed-in user's own email, then loads that workspace. */
export async function acceptInvitation(invitationId: string): Promise<Result> {
  const reply = await api("/api/team/invitations/accept", { method: "POST", body: { invitationId } });
  if (!reply.ok) return { ok: false, error: reply.error };
  if (currentUser) await load(currentUser);
  return { ok: true };
}

/** Sets up their own workspace instead of waiting on an invitation. */
export async function createOwnWorkspace(): Promise<Result> {
  const reply = await api("/api/team/workspace", { method: "POST", body: {} });
  if (!reply.ok) return { ok: false, error: reply.error };
  if (currentUser) await load(currentUser);
  return { ok: true };
}
