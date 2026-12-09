import { NextResponse } from "next/server";
import { getCurrentUser, hashSessionToken, normalizeEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import { AccessError, accessErrorResponse, fromDbRole, readJson, recordAuditEntry } from "@/lib/authz";
import { MembershipStatus } from "@/lib/generated/prisma/client";

/**
 * Accepts an invitation. The signed-in account must use the invited email, and joins with
 * exactly the invited role: nothing is inherited from anyone else (spec §10E).
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AccessError(401, "Sign in to accept the invitation.");
    const body = await readJson(request);
    const token = typeof body.token === "string" ? body.token : "";
    if (!token) throw new AccessError(400, "This invitation link is incomplete.");

    const membership = await db.$transaction(async (tx) => {
      const invitation = await tx.workspaceInvitation.findUnique({ where: { tokenHash: hashSessionToken(token) } });
      if (!invitation || invitation.revokedAt || invitation.acceptedAt || invitation.expiresAt <= new Date()) {
        throw new AccessError(404, "This invitation has expired or was withdrawn. Ask for a new one.");
      }
      if (normalizeEmail(invitation.email) !== normalizeEmail(user.email)) {
        throw new AccessError(403, "This invitation is for a different email address.");
      }
      const existing = await tx.workspaceMembership.findUnique({
        where: { workspaceId_userId: { workspaceId: invitation.workspaceId, userId: user.id } },
      });
      if (existing) throw new AccessError(409, "You're already a member of this workspace.");
      const created = await tx.workspaceMembership.create({
        data: {
          workspaceId: invitation.workspaceId,
          userId: user.id,
          role: invitation.role,
          status: MembershipStatus.ACTIVE,
          invitedById: invitation.invitedById,
        },
      });
      await tx.workspaceInvitation.update({ where: { id: invitation.id }, data: { acceptedAt: new Date() } });
      await recordAuditEntry(tx, { workspaceId: invitation.workspaceId, user }, {
        action: "member.joined", targetType: "membership", targetId: created.id, details: { role: fromDbRole(invitation.role) },
      });
      return created;
    });
    return NextResponse.json({ workspaceId: membership.workspaceId, role: fromDbRole(membership.role) });
  } catch (error) {
    return accessErrorResponse(error);
  }
}
