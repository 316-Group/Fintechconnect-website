import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  AccessError, accessErrorResponse, getWorkspaceAccess, readJson, readOverrides, recordAuditEntry, requireSection,
  toDbLevel, toDbRole,
} from "@/lib/authz";
import {
  ROLE_NAMES, actionGrant, actionGrantOptions, actionKey, canManagePermissions, canSetLevel, defaultAccess,
  effectiveAccess, effectiveActionGrant, findSection, grantLevel, isAccessLevel, isActionId, isCustomizableRole,
  isRoleId, isSectionId, type AccessLevel, type Grant, type RoleId,
} from "@/lib/permissions";

/** The workspace's changes to the permission matrix. Moderators and Project Admins can read them. */
export async function GET(request: Request) {
  try {
    const access = await getWorkspaceAccess(new URL(request.url).searchParams.get("workspace"));
    requireSection(access, "team", "view");
    return NextResponse.json({ overrides: access.overrides });
  } catch (error) {
    return accessErrorResponse(error);
  }
}

/**
 * Tightens Project Admin's access (the only customisable role), Moderators only. Either a
 * section level, { role, section, level }, or an action grant, { role, action, grant }; null
 * resets it to the spec. Nothing can go above the spec's level, and locked cells can't change.
 */
export async function PUT(request: Request) {
  try {
    const body = await readJson(request);
    const access = await getWorkspaceAccess(typeof body.workspace === "string" ? body.workspace : null);
    if (!canManagePermissions(access.role)) throw new AccessError(403, "Only a Moderator can change permissions.");

    const { role } = body;
    if (!isRoleId(role)) throw new AccessError(400, "Unknown role.");
    if (!isCustomizableRole(role)) throw new AccessError(403, `${ROLE_NAMES[role]} access is fixed and can't be customised.`);

    const change = isSectionId(body.section) ? sectionChange(role, body.section, body.level) : actionChange(role, body.action, body.grant);

    const overrides = await db.$transaction(async (tx) => {
      const before = change.current(await readOverrides(access.workspaceId, tx));
      const where = { workspaceId_role_section: { workspaceId: access.workspaceId, role: toDbRole(role), section: change.key } };
      if (change.level === null) {
        await tx.roleAccessOverride.deleteMany({ where: where.workspaceId_role_section });
      } else {
        await tx.roleAccessOverride.upsert({
          where,
          create: { workspaceId: access.workspaceId, role: toDbRole(role), section: change.key, level: toDbLevel(change.level), updatedById: access.user.id },
          update: { level: toDbLevel(change.level), updatedById: access.user.id },
        });
      }
      if (change.after !== before) {
        await recordAuditEntry(tx, access, {
          action: "permission.changed", targetType: "role", targetId: role, details: { ...change.target, from: before, to: change.after },
        });
      }
      return readOverrides(access.workspaceId, tx);
    });
    return NextResponse.json({ overrides });
  } catch (error) {
    return accessErrorResponse(error);
  }
}

type Change = {
  /** The override row's key: the section id, or "action:<id>". */
  key: string;
  /** The level to store, or null to delete the row (back to the spec). */
  level: AccessLevel | null;
  after: string;
  current: (overrides: Awaited<ReturnType<typeof readOverrides>>) => string;
  target: Record<string, string>;
};

function sectionChange(role: RoleId, section: Parameters<typeof defaultAccess>[1], level: unknown): Change {
  if (level !== null && !isAccessLevel(level)) throw new AccessError(400, "Unknown access level.");
  if (level !== null && !canSetLevel(role, section, level)) {
    throw new AccessError(403, `${ROLE_NAMES[role]} can't have more than ${defaultAccess(role, section)} access to ${findSection(section).label}.`);
  }
  const standard = defaultAccess(role, section);
  return {
    key: section,
    level: level === null || level === standard ? null : level,
    after: level ?? standard,
    current: (overrides) => effectiveAccess(role, section, overrides),
    target: { section },
  };
}

function actionChange(role: RoleId, action: unknown, grant: unknown): Change {
  if (!isActionId(action)) throw new AccessError(400, "Unknown section or action.");
  const options = actionGrantOptions(role, action);
  if (grant !== null && !options.includes(grant as Grant)) {
    throw new AccessError(403, `${ROLE_NAMES[role]} can't be given that permission for this action.`);
  }
  const standard = actionGrant(role, action).grant;
  return {
    key: actionKey(action),
    level: grant === null || grant === standard ? null : grantLevel(grant as Grant),
    after: (grant as Grant | null) ?? standard,
    current: (overrides) => effectiveActionGrant(role, action, overrides).grant,
    target: { action },
  };
}
