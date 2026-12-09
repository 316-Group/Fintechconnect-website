import { NextResponse } from "next/server";
import { createSessionToken, hashSessionToken, normalizeEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  AccessError, accessErrorResponse, getWorkspaceAccess, readJson, recordAuditEntry, requireAction, toDbRole,
} from "@/lib/authz";
import { Prisma } from "@/lib/generated/prisma/client";
import { ROLE_NAMES, assignableRoles, isRoleId } from "@/lib/permissions";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INVITATION_HOURS = 48;
const MESSAGE_LIMIT = 300;

/**
 * Invites someone with a role picked on purpose (spec §10E: no default role, never Moderator
 * from a Project Admin). Only the token's hash is stored.
 */
export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const access = await getWorkspaceAccess(typeof body.workspace === "string" ? body.workspace : null);
    requireAction(access, "manage-team");

    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    if (!EMAIL.test(email)) throw new AccessError(400, "Enter a valid email address.");
    if (!isRoleId(body.role)) throw new AccessError(400, "Choose a role for this member.");
    if (!assignableRoles(access.role).includes(body.role)) {
      throw new AccessError(403, `A ${ROLE_NAMES[access.role]} can't assign the ${ROLE_NAMES[body.role]} role.`);
    }
    const role = body.role;
    const message = typeof body.message === "string" ? body.message.trim().slice(0, MESSAGE_LIMIT) || null : null;

    const alreadyMember = await db.workspaceMembership.findFirst({
      where: { workspaceId: access.workspaceId, user: { email } },
    });
    if (alreadyMember) throw new AccessError(409, `${email} is already on your team.`);

    const token = createSessionToken();
    const invitation = await db.$transaction(async (tx) => {
      // A newer invitation replaces an open one for the same email.
      await tx.workspaceInvitation.updateMany({
        where: { workspaceId: access.workspaceId, email, acceptedAt: null, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      const created = await tx.workspaceInvitation.create({
        data: {
          workspaceId: access.workspaceId,
          email,
          role: toDbRole(role),
          message,
          tokenHash: hashSessionToken(token),
          invitedById: access.user.id,
          expiresAt: new Date(Date.now() + INVITATION_HOURS * 60 * 60 * 1000),
        },
      });
      await recordAuditEntry(tx, access, {
        action: "member.invited", targetType: "invitation", targetId: created.id, details: { email, role },
      });
      return created;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    // TODO: email `token` to the invitee as a link to /api/team/invitations/accept once
    // invitation emails are set up (lib/email.ts). It's never returned to the inviter.
    void token;

    return NextResponse.json(
      { invitation: { id: invitation.id, email, role, expiresAt: invitation.expiresAt } },
      { status: 201 },
    );
  } catch (error) {
    return accessErrorResponse(error);
  }
}
