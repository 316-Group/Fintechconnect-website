import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { AccessError, accessErrorResponse, readJson, recordAuditEntry } from "@/lib/authz";
import { MembershipStatus, TeamRole } from "@/lib/generated/prisma/client";

/**
 * Creates a workspace for a signed-in user who has none; they become its Moderator. Everyone
 * else joins a workspace only through an invitation, with a role picked for them (spec §10E).
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AccessError(401, "Sign in to continue.");
    const body = await readJson(request);
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    if (!name) throw new AccessError(400, "Name the workspace.");
    const existing = await db.workspaceMembership.findFirst({ where: { userId: user.id } });
    if (existing) throw new AccessError(409, "You already belong to a workspace.");

    const workspace = await db.$transaction(async (tx) => {
      const created = await tx.workspace.create({ data: { name, createdById: user.id } });
      await tx.workspaceMembership.create({
        data: { workspaceId: created.id, userId: user.id, role: TeamRole.MODERATOR, status: MembershipStatus.ACTIVE },
      });
      await recordAuditEntry(tx, { workspaceId: created.id, user }, {
        action: "workspace.created", targetType: "workspace", targetId: created.id, details: { name },
      });
      return created;
    });
    return NextResponse.json({ workspace: { id: workspace.id, name: workspace.name } }, { status: 201 });
  } catch (error) {
    return accessErrorResponse(error);
  }
}
