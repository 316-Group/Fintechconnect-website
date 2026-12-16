import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { accessErrorResponse, fromDbRole, getWorkspaceAccess, requireSection } from "@/lib/authz";

/** The team: members and open invitations. Only Moderators and Project Admins (spec §9). */
export async function GET(request: Request) {
  try {
    const access = await getWorkspaceAccess(new URL(request.url).searchParams.get("workspace"));
    requireSection(access, "team", "view");
    const [memberships, invitations] = await Promise.all([
      db.workspaceMembership.findMany({
        where: { workspaceId: access.workspaceId },
        include: { user: { select: { fullName: true, email: true } } },
        orderBy: { createdAt: "asc" },
      }),
      db.workspaceInvitation.findMany({
        where: { workspaceId: access.workspaceId, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: "asc" },
      }),
    ]);
    return NextResponse.json({
      members: memberships.map((m) => ({
        id: m.id,
        userId: m.userId,
        name: m.user.fullName,
        email: m.user.email,
        role: fromDbRole(m.role),
        status: m.status === "ACTIVE" ? "active" : "suspended",
        addedAt: m.createdAt,
        invitedBy: m.invitedById,
        isYou: m.id === access.membershipId,
      })),
      // The token is never sent back: only its hash is stored.
      invitations: invitations.map((i) => ({
        id: i.id, email: i.email, role: fromDbRole(i.role), invitedAt: i.createdAt, expiresAt: i.expiresAt, invitedBy: i.invitedById,
      })),
    });
  } catch (error) {
    return accessErrorResponse(error);
  }
}
