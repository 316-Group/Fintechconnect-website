import { NextResponse } from "next/server";
import { getCurrentUser, normalizeEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import { AccessError, accessErrorResponse, fromDbRole, readJson, recordAuditEntry } from "@/lib/authz";
import { MembershipStatus, TeamRole } from "@/lib/generated/prisma/client";
import { ROLE_NAMES } from "@/lib/permissions";

/**
 * The signed-in user's workspace (their first active membership), and any open invitations
 * to their email, so the dashboard knows whether to load the team, offer the invitations,
 * or set up a new workspace.
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AccessError(401, "Sign in to continue.");
    const [membership, invitations] = await Promise.all([
      db.workspaceMembership.findFirst({
        where: { userId: user.id, status: MembershipStatus.ACTIVE },
        orderBy: { createdAt: "asc" },
        include: { workspace: { select: { id: true, name: true } } },
      }),
      db.workspaceInvitation.findMany({
        where: { email: normalizeEmail(user.email), acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
        include: { workspace: { select: { name: true } }, invitedBy: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    const suspended = membership ? false : Boolean(await db.workspaceMembership.findFirst({ where: { userId: user.id } }));
    return NextResponse.json({
      workspace: membership ? { id: membership.workspace.id, name: membership.workspace.name, role: fromDbRole(membership.role) } : null,
      suspended,
      invitations: invitations.map((invitation) => {
        const role = fromDbRole(invitation.role);
        return {
          id: invitation.id,
          workspaceName: invitation.workspace.name,
          inviterName: invitation.invitedBy.fullName,
          role,
          roleName: ROLE_NAMES[role],
          expiresAt: invitation.expiresAt,
        };
      }),
    });
  } catch (error) {
    return accessErrorResponse(error);
  }
}

/**
 * Creates a workspace for a signed-in user who has none; they become its Moderator. Everyone
 * else joins a workspace only through an invitation, with a role picked for them (spec §10E).
 * Without a name, it's named after the business on their organisation forms, else after them.
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AccessError(401, "Sign in to continue.");
    const body = await readJson(request);
    const existing = await db.workspaceMembership.findFirst({ where: { userId: user.id } });
    if (existing) throw new AccessError(409, "You already belong to a workspace.");
    const name = (typeof body.name === "string" ? body.name.trim() : "") || (await defaultWorkspaceName(user.id, user.fullName));

    const workspace = await db.$transaction(async (tx) => {
      const created = await tx.workspace.create({ data: { name: name.slice(0, 120), createdById: user.id } });
      await tx.workspaceMembership.create({
        data: { workspaceId: created.id, userId: user.id, role: TeamRole.MODERATOR, status: MembershipStatus.ACTIVE },
      });
      await recordAuditEntry(tx, { workspaceId: created.id, user }, {
        action: "workspace.created", targetType: "workspace", targetId: created.id, details: { name: created.name },
      });
      return created;
    });
    return NextResponse.json({ workspace: { id: workspace.id, name: workspace.name } }, { status: 201 });
  } catch (error) {
    return accessErrorResponse(error);
  }
}

async function defaultWorkspaceName(userId: string, fullName: string) {
  // The organisation's legal name is a nicer default, but it is optional: if the
  // form-data lookup fails (e.g. the table hasn't been migrated yet), fall back
  // to the person's first name rather than failing workspace creation.
  try {
    const forms = await db.dashboardFormData.findUnique({ where: { userId }, select: { businessIdentity: true } });
    const identity = forms?.businessIdentity;
    const legalName = identity && typeof identity === "object" && !Array.isArray(identity) ? (identity as Record<string, unknown>).legalName : null;
    if (typeof legalName === "string" && legalName.trim()) return legalName.trim();
  } catch (error) {
    console.warn("Couldn't read organisation name for default workspace name:", error instanceof Error ? error.message : error);
  }
  const first = fullName.trim().split(/\s+/)[0];
  return first ? `${first}'s workspace` : "My workspace";
}
