/**
 * Server-side permission checks for the team and permissions API (spec §8, §10B: "Enforce
 * permissions on the backend, not just the frontend").
 *
 * Every protected route handler starts with getWorkspaceAccess() and then checks a section or
 * an action before touching data, so the rules in lib/permissions.ts hold even for requests that
 * don't come from the dashboard. Use only from route handlers and server code.
 */

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  AccessLevel as DbAccessLevel,
  MembershipStatus as DbMembershipStatus,
  TeamRole as DbTeamRole,
  type Prisma,
} from "@/lib/generated/prisma/client";
import {
  canOpen, canPerform, cleanOverrides, effectiveAccess, levelRank,
  type AccessLevel, type AccessOverrides, type ActionId, type RoleId, type SectionId,
} from "@/lib/permissions";

/* ───────────────────────────── app ids ⇄ database enums ───────────────────────────── */

const ROLE_TO_DB: Record<RoleId, DbTeamRole> = {
  moderator: DbTeamRole.MODERATOR,
  "project-admin": DbTeamRole.PROJECT_ADMIN,
  "banking-architect": DbTeamRole.BANKING_ARCHITECT,
  "studio-designer": DbTeamRole.STUDIO_DESIGNER,
  "infrastructure-engineer": DbTeamRole.INFRASTRUCTURE_ENGINEER,
  "compliance-auditor": DbTeamRole.COMPLIANCE_AUDITOR,
};
const ROLE_FROM_DB = Object.fromEntries(Object.entries(ROLE_TO_DB).map(([app, dbRole]) => [dbRole, app])) as Record<DbTeamRole, RoleId>;

const LEVEL_TO_DB: Record<AccessLevel, DbAccessLevel> = {
  none: DbAccessLevel.NONE,
  restricted: DbAccessLevel.RESTRICTED,
  view: DbAccessLevel.VIEW,
  manage: DbAccessLevel.MANAGE,
  full: DbAccessLevel.FULL,
};
const LEVEL_FROM_DB = Object.fromEntries(Object.entries(LEVEL_TO_DB).map(([app, dbLevel]) => [dbLevel, app])) as Record<DbAccessLevel, AccessLevel>;

export const toDbRole = (role: RoleId) => ROLE_TO_DB[role];
export const fromDbRole = (role: DbTeamRole) => ROLE_FROM_DB[role];
export const toDbLevel = (level: AccessLevel) => LEVEL_TO_DB[level];
export const fromDbLevel = (level: DbAccessLevel) => LEVEL_FROM_DB[level];

/* ───────────────────────────── the caller's access ───────────────────────────── */

export type WorkspaceAccess = {
  user: { id: string; fullName: string; email: string };
  workspaceId: string;
  membershipId: string;
  role: RoleId;
  overrides: AccessOverrides;
  level: (section: SectionId) => AccessLevel;
  can: (action: ActionId) => boolean;
};

/** A refusal to send back as-is: 401 when signed out, 403 when the role doesn't allow it. */
export class AccessError extends Error {
  constructor(public status: 400 | 401 | 403 | 404 | 409, message: string) {
    super(message);
  }
}

/** Turns a thrown AccessError into its response, and anything else into a 500. */
export function accessErrorResponse(error: unknown) {
  if (error instanceof AccessError) return NextResponse.json({ error: error.message }, { status: error.status });
  console.error("Team API error:", error);
  return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
}

export async function readOverrides(workspaceId: string, client: Prisma.TransactionClient = db): Promise<AccessOverrides> {
  const rows = await client.roleAccessOverride.findMany({ where: { workspaceId } });
  const raw: Record<string, Record<string, AccessLevel>> = {};
  for (const row of rows) (raw[fromDbRole(row.role)] ??= {})[row.section] = fromDbLevel(row.level);
  // Anything the rules wouldn't accept (e.g. a level above the spec's) is dropped, never trusted.
  return cleanOverrides(raw);
}

/**
 * The signed-in user's access in a workspace (their first active one when none is named).
 * Loaded from the database on every request, so a role change or suspension applies at once
 * (spec §10D). Throws AccessError when they're signed out or not an active member.
 */
export async function getWorkspaceAccess(workspaceId?: string | null): Promise<WorkspaceAccess> {
  const user = await getCurrentUser();
  if (!user) throw new AccessError(401, "Sign in to continue.");
  const membership = await db.workspaceMembership.findFirst({
    where: { userId: user.id, status: DbMembershipStatus.ACTIVE, ...(workspaceId ? { workspaceId } : {}) },
    orderBy: { createdAt: "asc" },
  });
  if (!membership) throw new AccessError(403, "You're not an active member of this workspace.");
  const role = fromDbRole(membership.role);
  const overrides = await readOverrides(membership.workspaceId);
  return {
    user: { id: user.id, fullName: user.fullName, email: user.email },
    workspaceId: membership.workspaceId,
    membershipId: membership.id,
    role,
    overrides,
    level: (section) => effectiveAccess(role, section, overrides),
    can: (action) => canPerform(role, action, overrides),
  };
}

/** Refuses unless the caller's level in a section is at least `minimum`. */
export function requireSection(access: WorkspaceAccess, section: SectionId, minimum: AccessLevel = "view") {
  const level = access.level(section);
  if (!canOpen(level) || levelRank(level) < levelRank(minimum)) {
    throw new AccessError(403, "Your role doesn't allow this.");
  }
}

/** Refuses unless the caller's role may perform an action (spec §6). */
export function requireAction(access: WorkspaceAccess, action: ActionId) {
  if (!access.can(action)) throw new AccessError(403, "Your role doesn't allow this.");
}

/* ───────────────────────────── the audit trail ───────────────────────────── */

/** Records a change (spec §10D). Call inside the same transaction as the change itself. */
export function recordAuditEntry(
  client: Prisma.TransactionClient,
  access: Pick<WorkspaceAccess, "workspaceId" | "user">,
  entry: { action: string; targetType: string; targetId?: string | null; details?: Prisma.InputJsonValue },
) {
  return client.auditLogEntry.create({
    data: {
      workspaceId: access.workspaceId,
      actorId: access.user.id,
      actorName: access.user.fullName,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId ?? null,
      details: entry.details,
    },
  });
}

/** Reads a JSON body, or throws a 400. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = (await request.json()) as unknown;
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    /* falls through */
  }
  throw new AccessError(400, "Send a JSON object.");
}
