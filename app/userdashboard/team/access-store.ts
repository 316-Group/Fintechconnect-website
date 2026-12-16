"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  accessForPath, canManagePermissions, canManageTeam, canPerform, cleanOverrides, effectiveAccess, isRoleId,
  type AccessLevel, type AccessOverrides, type ActionId, type OverrideKey, type RoleId, type SectionId,
} from "@/lib/permissions";
import { CURRENT_MEMBER_ID, type Member } from "./team-data";
import { useTeamMembers } from "./team-store";
import { useServerTeam, type ServerTeam } from "./team-server";
import { useCurrentUser } from "@/lib/current-user";

/*
 * The workspace's permission state in this browser: the Moderator's changes to the matrix, the
 * access activity log, and "preview as role". Until the team API is connected (see
 * app/api/team and lib/authz.ts) these live in localStorage; the rules come from
 * lib/permissions.ts either way.
 */

/* ───────────────────────────── a tiny store helper ───────────────────────────── */

function createStore<T>(key: string, read: (raw: unknown) => T, empty: T, storage: () => Storage = () => window.localStorage) {
  // `loaded`, not a null check: null is a real value here (no preview role).
  let value: T = empty;
  let loaded = false;
  const listeners = new Set<() => void>();
  const load = (): T => {
    try {
      const raw = storage().getItem(key);
      return raw ? read(JSON.parse(raw)) : empty;
    } catch {
      return empty;
    }
  };
  const get = () => {
    if (!loaded) {
      value = load();
      loaded = true;
    }
    return value;
  };
  return {
    get,
    subscribe(listener: () => void) {
      listeners.add(listener);
      const onStorage = (event: StorageEvent) => {
        if (event.key !== key) return;
        value = load();
        loaded = true;
        listener();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    /** Returns false when the browser refused to store it (it still applies for this visit). */
    set(next: T): boolean {
      value = next;
      loaded = true;
      let saved = true;
      try {
        storage().setItem(key, JSON.stringify(next));
      } catch {
        saved = false;
      }
      listeners.forEach((listener) => listener());
      return saved;
    },
    empty,
  };
}

/* ───────────────────────────── the matrix changes ───────────────────────────── */

const overridesStore = createStore<AccessOverrides>("fintechconnect:team:access:v1", cleanOverrides, {});

export function useAccessOverrides(): AccessOverrides {
  return useSyncExternalStore(overridesStore.subscribe, overridesStore.get, () => overridesStore.empty);
}

/** Sets (or, with null, resets to the spec's level) a role's access to a section. */
export function setSectionAccess(role: RoleId, section: SectionId, level: AccessLevel | null): boolean {
  const current = overridesStore.get();
  const next: AccessOverrides = { ...current, [role]: { ...current[role] } };
  if (level === null) delete next[role]![section];
  else next[role]![section] = level;
  return overridesStore.set(cleanOverrides(next));
}

/** Replaces all of a role's changes at once (the customise page's "Save changes"). */
export function saveRoleOverrides(role: RoleId, entries: Partial<Record<OverrideKey, AccessLevel>>): boolean {
  return overridesStore.set(cleanOverrides({ ...overridesStore.get(), [role]: entries }));
}

export function resetRoleAccess(role: RoleId): boolean {
  const next = { ...overridesStore.get() };
  delete next[role];
  return overridesStore.set(next);
}

/* ───────────────────────────── the activity log ───────────────────────────── */

export type AuditKind = "invite" | "role" | "status" | "remove" | "restore" | "details" | "resend" | "permission";

export type AuditEntry = {
  id: string;
  at: number;
  kind: AuditKind;
  actorName: string;
  /** What happened, in a sentence: "changed Elena Rostova's role from … to …". */
  summary: string;
};

const AUDIT_LIMIT = 300;

function readAudit(raw: unknown): AuditEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((entry): entry is AuditEntry =>
    !!entry && typeof entry === "object" && typeof entry.id === "string" && typeof entry.at === "number"
    && typeof entry.summary === "string" && typeof entry.actorName === "string" && typeof entry.kind === "string");
}

const auditStore = createStore<AuditEntry[]>("fintechconnect:team:audit:v1", readAudit, []);

export function useAuditLog(): AuditEntry[] {
  return useSyncExternalStore(auditStore.subscribe, auditStore.get, () => auditStore.empty);
}

/**
 * Adds an entry. The log is append-only: there's no way to edit or delete an entry
 * (spec §10C, "Audit logs must be immutable to ordinary users"); the oldest drop off past the limit.
 */
export function recordAudit(kind: AuditKind, actor: Pick<Member, "name">, summary: string) {
  const entry: AuditEntry = {
    id: `audit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    at: Date.now(),
    kind,
    actorName: actor.name,
    summary,
  };
  auditStore.set([entry, ...auditStore.get()].slice(0, AUDIT_LIMIT));
}

/* ───────────────────────────── preview as role ───────────────────────────── */

/** For this tab only, so a preview never sticks around in another tab or after closing it. */
const previewStore = createStore<RoleId | null>(
  "fintechconnect:team:preview-role",
  (raw) => (isRoleId(raw) ? raw : null),
  null,
  () => window.sessionStorage,
);

export function usePreviewRole(): RoleId | null {
  return useSyncExternalStore(previewStore.subscribe, previewStore.get, () => null);
}

export function setPreviewRole(role: RoleId | null) {
  previewStore.set(role);
}

/* ───────────────────────────── the signed-in member's access ───────────────────────────── */

export type MyAccess = {
  /** "server": the signed-in user's workspace from the database. "local": the static preview's sample team. */
  mode: "server" | "local";
  /** The workspace is still loading: show nothing yet rather than "no access". */
  loading: boolean;
  /** The database team's state (idle in local mode): also "invited", "suspended" or "error". */
  team: ServerTeam;
  /** The signed-in member's row (with their name), if they're on the team. */
  me: Member | undefined;
  /** The role the dashboard is shown for: the preview role while previewing, else theirs. */
  role: RoleId | null;
  /** Their own role, while previewing another. */
  actualRole: RoleId | null;
  previewing: boolean;
  overrides: AccessOverrides;
  level: (section: SectionId) => AccessLevel;
  levelForPath: (pathname: string) => AccessLevel;
  can: (action: ActionId) => boolean;
  canManageTeam: boolean;
  canManagePermissions: boolean;
};

/**
 * What the signed-in member can see and do. Signed in, that's their role in their workspace
 * (from the database); without an auth server (the static preview) the sample team is shown
 * and the visitor is its Moderator. Only an active member has a role: anyone else gets nothing,
 * since undefined access is denied. Hiding things in the browser is a convenience, not
 * security: the API checks every request again (lib/authz.ts).
 */
export function useMyAccess(): MyAccess {
  const current = useCurrentUser();
  const user = current.status === "signed-in" ? current.user : null;
  const team = useServerTeam(user);
  const localMembers = useTeamMembers();
  const localOverrides = useAccessOverrides();
  const preview = usePreviewRole();
  return useMemo(() => {
    // The static preview (no auth server) and signed-out visitors get the sample team.
    const mode: MyAccess["mode"] = current.status === "signed-in" ? "server" : current.status === "loading" ? "server" : "local";
    const ready = team.status === "ready" ? team : null;
    const loading = current.status === "loading" || (mode === "server" && (team.status === "idle" || team.status === "loading"));
    const me = mode === "server" ? ready?.me : localMembers.find((member) => member.id === CURRENT_MEMBER_ID);
    const overrides = mode === "server" ? ready?.overrides ?? {} : localOverrides;
    const actualRole: RoleId | null = mode === "server" ? ready?.role ?? null : "moderator";
    // Only someone who manages permissions can preview another role.
    const previewing = !!preview && !!actualRole && canManagePermissions(actualRole) && preview !== actualRole;
    const role = previewing ? preview : actualRole;
    return {
      mode,
      loading,
      team,
      me,
      role,
      actualRole,
      previewing,
      overrides,
      level: (section) => (role ? effectiveAccess(role, section, overrides) : "none"),
      levelForPath: (pathname) => (role ? accessForPath(role, pathname, overrides) : "none"),
      can: (action) => (role ? canPerform(role, action, overrides) : false),
      canManageTeam: !!role && canManageTeam(role),
      canManagePermissions: !!role && canManagePermissions(role),
    };
  }, [current.status, team, localMembers, localOverrides, preview]);
}
