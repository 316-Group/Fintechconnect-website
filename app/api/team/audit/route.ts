import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { AccessError, accessErrorResponse, getWorkspaceAccess } from "@/lib/authz";
import { effectiveActionGrant } from "@/lib/permissions";

const PAGE = 50;

/**
 * Team and permission activity, newest first (?before=ISO date for older pages). Read-only:
 * there's no way to change or delete an entry, and the database refuses it too.
 */
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const access = await getWorkspaceAccess(params.get("workspace"));
    // Team changes are for roles with full audit access (not the "restricted"/"technical only" ones).
    if (!access.can("view-audit-logs") || effectiveActionGrant(access.role, "view-audit-logs", access.overrides).grant !== "yes") {
      throw new AccessError(403, "Your role can't view team activity.");
    }
    const before = params.get("before");
    const beforeDate = before ? new Date(before) : null;
    const entries = await db.auditLogEntry.findMany({
      where: {
        workspaceId: access.workspaceId,
        OR: [{ action: { startsWith: "member." } }, { action: { startsWith: "permission." } }, { action: { startsWith: "workspace." } }],
        ...(beforeDate && !Number.isNaN(beforeDate.getTime()) ? { createdAt: { lt: beforeDate } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: PAGE,
    });
    return NextResponse.json({
      entries: entries.map((e) => ({
        id: e.id, at: e.createdAt, actorName: e.actorName, action: e.action, targetType: e.targetType, targetId: e.targetId, details: e.details,
      })),
    });
  } catch (error) {
    return accessErrorResponse(error);
  }
}
