import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  AccessError, accessErrorResponse, fromDbRole, getWorkspaceAccess, readJson, recordAuditEntry, requireAction, toDbRole,
} from "@/lib/authz";
import { MembershipStatus, Prisma, TeamRole } from "@/lib/generated/prisma/client";
import { ROLE_NAMES, isRoleId, teamChangeBlocker, type RoleId } from "@/lib/permissions";

/** The member and the workspace's active Moderator count, read in the same transaction as the change. */
async function loadTarget(tx: Prisma.TransactionClient, workspaceId: string, id: string) {
  const member = await tx.workspaceMembership.findFirst({ where: { id, workspaceId }, include: { user: { select: { fullName: true } } } });
  if (!member) throw new AccessError(404, "That member isn't in this workspace.");
  const activeModerators = await tx.workspaceMembership.count({
    where: { workspaceId, role: TeamRole.MODERATOR, status: MembershipStatus.ACTIVE },
  });
  return { member, activeModerators };
}

/** Changes a member's role or status (spec §9: role hierarchy, no self-promotion, never the last Moderator). */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await readJson(request);
    const access = await getWorkspaceAccess(typeof body.workspace === "string" ? body.workspace : null);
    requireAction(access, "manage-team");

    const nextRole = body.role === undefined ? undefined : body.role;
    const nextStatus = body.status === undefined ? undefined : body.status;
    if (nextRole !== undefined && !isRoleId(nextRole)) throw new AccessError(400, "Unknown role.");
    if (nextStatus !== undefined && nextStatus !== "active" && nextStatus !== "suspended") throw new AccessError(400, "Unknown status.");
    if (nextRole === undefined && nextStatus === undefined) throw new AccessError(400, "Nothing to change.");

    const updated = await db.$transaction(async (tx) => {
      const { member, activeModerators } = await loadTarget(tx, access.workspaceId, id);
      const actor = { id: access.membershipId, role: access.role };
      const target = { id: member.id, role: fromDbRole(member.role), status: member.status === "ACTIVE" ? "active" as const : "suspended" as const };
      if (nextRole !== undefined && nextRole !== target.role) {
        const refusal = teamChangeBlocker(actor, target, "role", activeModerators, nextRole as RoleId);
        if (refusal) throw new AccessError(403, refusal);
      }
      if (nextStatus !== undefined && nextStatus !== target.status) {
        const refusal = teamChangeBlocker(actor, target, "status", activeModerators);
        if (refusal) throw new AccessError(403, refusal);
      }
      const saved = await tx.workspaceMembership.update({
        where: { id: member.id },
        data: {
          ...(nextRole !== undefined ? { role: toDbRole(nextRole as RoleId) } : {}),
          ...(nextStatus !== undefined ? { status: nextStatus === "active" ? MembershipStatus.ACTIVE : MembershipStatus.SUSPENDED } : {}),
        },
      });
      if (nextRole !== undefined && nextRole !== target.role) {
        await recordAuditEntry(tx, access, {
          action: "member.role_changed", targetType: "membership", targetId: member.id,
          details: { name: member.user.fullName, from: target.role, to: nextRole, summary: `${ROLE_NAMES[target.role]} → ${ROLE_NAMES[nextRole as RoleId]}` },
        });
      }
      if (nextStatus !== undefined && nextStatus !== target.status) {
        await recordAuditEntry(tx, access, {
          action: nextStatus === "suspended" ? "member.suspended" : "member.restored", targetType: "membership", targetId: member.id,
          details: { name: member.user.fullName },
        });
      }
      return saved;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    return NextResponse.json({ member: { id: updated.id, role: fromDbRole(updated.role), status: updated.status === "ACTIVE" ? "active" : "suspended" } });
  } catch (error) {
    return accessErrorResponse(error);
  }
}

/** Removes a member: their access ends with this request (spec §10D). */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const access = await getWorkspaceAccess(new URL(request.url).searchParams.get("workspace"));
    requireAction(access, "manage-team");
    await db.$transaction(async (tx) => {
      const { member, activeModerators } = await loadTarget(tx, access.workspaceId, id);
      const target = { id: member.id, role: fromDbRole(member.role), status: member.status === "ACTIVE" ? "active" as const : "suspended" as const };
      const refusal = teamChangeBlocker({ id: access.membershipId, role: access.role }, target, "remove", activeModerators);
      if (refusal) throw new AccessError(403, refusal);
      await tx.workspaceMembership.delete({ where: { id: member.id } });
      await recordAuditEntry(tx, access, {
        action: "member.removed", targetType: "membership", targetId: member.id, details: { name: member.user.fullName, role: target.role, userId: member.userId },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return accessErrorResponse(error);
  }
}
