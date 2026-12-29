import { NextResponse } from "next/server";
import { createSessionToken, hashSessionToken, normalizeEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendInvitationEmail } from "@/lib/email";
import {
  AccessError, accessErrorResponse, fromDbRole, getWorkspaceAccess, readJson, recordAuditEntry, requireAction, toDbRole,
} from "@/lib/authz";
import { Prisma } from "@/lib/generated/prisma/client";
import { ROLE_NAMES, assignableRoles, isRoleId } from "@/lib/permissions";
import { ROLE_GUIDES } from "@/app/userdashboard/team/role-guides";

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
    // A new invitation replaces the open one, so only a Moderator may replace a Moderator invitation.
    if (access.role !== "moderator") {
      const openModeratorInvite = await db.workspaceInvitation.findFirst({
        where: { workspaceId: access.workspaceId, email, acceptedAt: null, revokedAt: null, role: toDbRole("moderator") },
      });
      if (openModeratorInvite) throw new AccessError(403, "Only a Moderator can change a Moderator invitation.");
    }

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

    // The token goes only into the email's link: it's never returned to the inviter.
    const [workspace, invitee] = await Promise.all([
      db.workspace.findUnique({ where: { id: access.workspaceId }, select: { name: true } }),
      db.user.findUnique({ where: { email }, select: { fullName: true } }),
    ]);
    const email_ = await sendInvitationEmail({
      to: email,
      inviteeName: invitee?.fullName,
      inviterName: access.user.fullName,
      inviterEmail: access.user.email,
      workspaceName: workspace?.name ?? "a FintecConnect workspace",
      roleName: ROLE_NAMES[role],
      roleCapabilities: ROLE_GUIDES[role].can.slice(0, 3),
      message,
      link: invitationLink(request, token),
      expiresAt: invitation.expiresAt,
    });

    return NextResponse.json(
      { invitation: { id: invitation.id, email, role, expiresAt: invitation.expiresAt }, emailSent: email_.sent, emailError: email_.error },
      { status: 201 },
    );
  } catch (error) {
    return accessErrorResponse(error);
  }
}

/**
 * Withdraws an open invitation (?id=): its link stops working at once. Moderators can withdraw
 * any; a Project Admin can't withdraw a Moderator invitation (spec §9).
 */
export async function DELETE(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const access = await getWorkspaceAccess(params.get("workspace"));
    requireAction(access, "manage-team");
    const id = params.get("id") ?? "";
    const invitation = await db.workspaceInvitation.findFirst({
      where: { id, workspaceId: access.workspaceId, acceptedAt: null, revokedAt: null },
    });
    if (!invitation) throw new AccessError(404, "That invitation is no longer open.");
    if (access.role !== "moderator" && fromDbRole(invitation.role) === "moderator") {
      throw new AccessError(403, "Only a Moderator can withdraw a Moderator invitation.");
    }
    await db.$transaction(async (tx) => {
      await tx.workspaceInvitation.update({ where: { id: invitation.id }, data: { revokedAt: new Date() } });
      await recordAuditEntry(tx, access, {
        action: "member.invitation_revoked", targetType: "invitation", targetId: invitation.id,
        details: { email: invitation.email, role: fromDbRole(invitation.role) },
      });
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return accessErrorResponse(error);
  }
}

/** The accept page's address on this site (APP_URL when set, e.g. behind a proxy), with the token. */
function invitationLink(request: Request, token: string) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const origin = process.env.APP_URL?.replace(/\/+$/, "")
    || (forwardedHost ? `${request.headers.get("x-forwarded-proto") ?? "https"}://${forwardedHost}` : new URL(request.url).origin);
  return `${origin}/invite/?token=${encodeURIComponent(token)}`;
}
