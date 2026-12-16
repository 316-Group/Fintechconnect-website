import { NextResponse } from "next/server";
import { getCurrentUser, hashSessionToken, normalizeEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import { AccessError, accessErrorResponse, fromDbRole, readJson, recordAuditEntry } from "@/lib/authz";
import { MembershipStatus } from "@/lib/generated/prisma/client";
import { ROLE_NAMES } from "@/lib/permissions";

/**
 * What an invitation link is for, so the accept page can explain it before anyone signs in
 * (?token=). The token is the secret: only someone holding it learns about the invitation.
 */
export async function GET(request: Request) {
  try {
    const token = new URL(request.url).searchParams.get("token") ?? "";
    if (!token) throw new AccessError(400, "This invitation link is incomplete.");
    const invitation = await db.workspaceInvitation.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { workspace: { select: { name: true } }, invitedBy: { select: { fullName: true } } },
    });
    if (!invitation) throw new AccessError(404, "This invitation link isn't valid. Ask for a new one.");

    const state = invitation.acceptedAt ? "accepted" : invitation.revokedAt ? "revoked" : invitation.expiresAt <= new Date() ? "expired" : "open";
    const [user, account] = await Promise.all([
      getCurrentUser(),
      db.user.findUnique({ where: { email: normalizeEmail(invitation.email) }, select: { id: true } }),
    ]);
    const role = fromDbRole(invitation.role);
    return NextResponse.json({
      state,
      email: invitation.email,
      role,
      roleName: ROLE_NAMES[role],
      workspaceName: invitation.workspace.name,
      inviterName: invitation.invitedBy.fullName,
      expiresAt: invitation.expiresAt,
      accountExists: Boolean(account),
      signedInEmail: user?.email ?? null,
    });
  } catch (error) {
    return accessErrorResponse(error);
  }
}

/**
 * Accepts an invitation, by the link's { token }, or by { invitationId } for one addressed to
 * the signed-in account's own (verified) email. The account must use the invited email, and
 * joins with exactly the invited role: nothing is inherited from anyone else (spec §10E).
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AccessError(401, "Sign in to accept the invitation.");
    const body = await readJson(request);
    const token = typeof body.token === "string" ? body.token : "";
    const invitationId = typeof body.invitationId === "string" ? body.invitationId : "";
    if (!token && !invitationId) throw new AccessError(400, "This invitation link is incomplete.");

    const membership = await db.$transaction(async (tx) => {
      const invitation = token
        ? await tx.workspaceInvitation.findUnique({ where: { tokenHash: hashSessionToken(token) } })
        : await tx.workspaceInvitation.findUnique({ where: { id: invitationId } });
      if (!invitation || invitation.revokedAt || invitation.acceptedAt || invitation.expiresAt <= new Date()) {
        throw new AccessError(404, "This invitation has expired or was withdrawn. Ask for a new one.");
      }
      if (normalizeEmail(invitation.email) !== normalizeEmail(user.email)) {
        throw new AccessError(403, `This invitation is for ${invitation.email}. Sign in with that email to accept it.`);
      }
      if (!user.emailVerifiedAt) throw new AccessError(403, "Verify your email address first.");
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
