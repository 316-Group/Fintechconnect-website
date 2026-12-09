import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  AccessError, accessErrorResponse, getWorkspaceAccess, readJson, readOverrides, recordAuditEntry, requireSection,
  toDbLevel, toDbRole,
} from "@/lib/authz";
import {
  ROLE_NAMES, canManagePermissions, canSetLevel, defaultAccess, effectiveAccess, findSection, isAccessLevel, isRoleId,
  isSectionId,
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
 * Sets one role's level in one section ({ role, section, level }), or resets it with level
 * null. Moderators only, and only at or below the spec's level; locked cells can't change.
 */
export async function PUT(request: Request) {
  try {
    const body = await readJson(request);
    const access = await getWorkspaceAccess(typeof body.workspace === "string" ? body.workspace : null);
    if (!canManagePermissions(access.role)) throw new AccessError(403, "Only a Moderator can change permissions.");

    const { role, section, level } = body;
    if (!isRoleId(role) || !isSectionId(section)) throw new AccessError(400, "Unknown role or section.");
    if (level !== null && !isAccessLevel(level)) throw new AccessError(400, "Unknown access level.");
    if (level !== null && !canSetLevel(role, section, level)) {
      throw new AccessError(403, `${ROLE_NAMES[role]} can't have more than ${defaultAccess(role, section)} access to ${findSection(section).label}.`);
    }

    const overrides = await db.$transaction(async (tx) => {
      const before = effectiveAccess(role, section, await readOverrides(access.workspaceId, tx));
      const where = { workspaceId_role_section: { workspaceId: access.workspaceId, role: toDbRole(role), section } };
      if (level === null || level === defaultAccess(role, section)) {
        await tx.roleAccessOverride.deleteMany({ where: where.workspaceId_role_section });
      } else {
        await tx.roleAccessOverride.upsert({
          where,
          create: { workspaceId: access.workspaceId, role: toDbRole(role), section, level: toDbLevel(level), updatedById: access.user.id },
          update: { level: toDbLevel(level), updatedById: access.user.id },
        });
      }
      const after = level ?? defaultAccess(role, section);
      if (after !== before) {
        await recordAuditEntry(tx, access, {
          action: "permission.changed", targetType: "role", targetId: role, details: { section, from: before, to: after },
        });
      }
      return readOverrides(access.workspaceId, tx);
    });
    return NextResponse.json({ overrides });
  } catch (error) {
    return accessErrorResponse(error);
  }
}
