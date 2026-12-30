import "server-only";

import { getCurrentUser, normalizeEmail } from "@/lib/auth";

export class CmsAuthorizationError extends Error {
  constructor(public readonly status: 401 | 403) {
    super(status === 401 ? "Sign in to access the CMS." : "You do not have CMS editor access.");
    this.name = "CmsAuthorizationError";
  }
}

export function isCmsEditorEmail(email: string): boolean {
  const allowedEmails = (process.env.CMS_ADMIN_EMAILS ?? "")
    .split(",")
    .map(normalizeEmail)
    .filter(Boolean);
  return allowedEmails.includes(normalizeEmail(email));
}

const DEV_CMS_EDITOR = {
  id: "local-dev-cms-editor",
  email: "dev@localhost",
};

function isDevCmsBypassEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

export async function getCmsAccess() {
  const user = await getCurrentUser();
  if (isDevCmsBypassEnabled()) {
    return { status: "allowed" as const, user: user ?? DEV_CMS_EDITOR };
  }
  if (!user) return { status: "signed-out" as const };
  if (!isCmsEditorEmail(user.email)) return { status: "forbidden" as const };
  return { status: "allowed" as const, user };
}

export async function requireCmsEditor() {
  const user = await getCurrentUser();
  if (isDevCmsBypassEnabled()) {
    return user ?? DEV_CMS_EDITOR;
  }
  if (!user) throw new CmsAuthorizationError(401);
  if (!isCmsEditorEmail(user.email)) throw new CmsAuthorizationError(403);
  return user;
}
