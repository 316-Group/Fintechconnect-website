import { NextResponse } from "next/server";
import { accessErrorResponse, getWorkspaceAccess } from "@/lib/authz";
import { ACTIONS, SECTIONS, effectiveActionGrant } from "@/lib/permissions";

/**
 * The signed-in member's permissions in a workspace (?workspace=id, else their first), for the
 * dashboard to load after sign-in (spec §10A). It only shapes the UI: every other route checks
 * again on the server.
 */
export async function GET(request: Request) {
  try {
    const access = await getWorkspaceAccess(new URL(request.url).searchParams.get("workspace"));
    return NextResponse.json({
      workspaceId: access.workspaceId,
      role: access.role,
      sections: Object.fromEntries(SECTIONS.map((section) => [section.id, access.level(section.id)])),
      actions: Object.fromEntries(ACTIONS.map((action) => [action.id, { allowed: access.can(action.id), ...effectiveActionGrant(access.role, action.id, access.overrides) }])),
    });
  } catch (error) {
    return accessErrorResponse(error);
  }
}
