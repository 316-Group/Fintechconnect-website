/**
 * Team roles and permissions: the policy from the "Team Roles & Permission Matrix" spec (v1.0).
 *
 * This file is the single source of truth for who can see and do what. It has no React or
 * database code, so the dashboard (to show and hide things) and the API routes (to allow or
 * refuse requests, see lib/authz.ts) read the same rules. The database stores only what a
 * workspace changes: each member's role, and any section or action a Moderator has tightened
 * for Project Admin (the only customisable role).
 *
 * Anything this file doesn't define is denied (spec §10E: "If a permission is undefined, deny
 * access by default").
 */

/* ───────────────────────────── roles ───────────────────────────── */

export const ROLE_IDS = [
  "moderator",
  "project-admin",
  "banking-architect",
  "studio-designer",
  "infrastructure-engineer",
  "compliance-auditor",
] as const;

export type RoleId = (typeof ROLE_IDS)[number];

export const ROLE_NAMES: Record<RoleId, string> = {
  moderator: "Moderator",
  "project-admin": "Project Admin",
  "banking-architect": "Banking & Ledger Architect",
  "studio-designer": "White-label Studio Designer",
  "infrastructure-engineer": "Infrastructure Engineer",
  "compliance-auditor": "Compliance & Risk Auditor",
};

/** Short column headings for the matrix. */
export const ROLE_SHORT_NAMES: Record<RoleId, string> = {
  moderator: "Moderator",
  "project-admin": "Project Admin",
  "banking-architect": "Banking Architect",
  "studio-designer": "Studio Designer",
  "infrastructure-engineer": "Infra Engineer",
  "compliance-auditor": "Risk Auditor",
};

/** The role's id as the database and API store it (lower-case TeamRole enum), shown as "Role ID". */
export const ROLE_KEYS: Record<RoleId, string> = {
  moderator: "moderator",
  "project-admin": "project_admin",
  "banking-architect": "banking_architect",
  "studio-designer": "studio_designer",
  "infrastructure-engineer": "infrastructure_engineer",
  "compliance-auditor": "compliance_auditor",
};

export function isRoleId(value: unknown): value is RoleId {
  return typeof value === "string" && (ROLE_IDS as readonly string[]).includes(value);
}

/* ───────────────────────────── access levels ───────────────────────────── */

/** Spec §3, from least to most access. */
export const ACCESS_LEVELS = ["none", "restricted", "view", "manage", "full"] as const;
export type AccessLevel = (typeof ACCESS_LEVELS)[number];

export const ACCESS_LEVEL_INFO: Record<AccessLevel, { label: string; short: string; meaning: string }> = {
  full: { label: "Full Access", short: "F", meaning: "Can view, create, edit, delete, configure and manage the section, subject to platform safeguards." },
  manage: { label: "Manage", short: "M", meaning: "Can create, edit, configure and manage assigned resources within the section." },
  view: { label: "View Only", short: "V", meaning: "Can access and view information but cannot make changes." },
  restricted: { label: "Restricted", short: "R", meaning: "Can access only specific information or actions relevant to their role." },
  none: { label: "No Access", short: "—", meaning: "Cannot access the section. It's hidden from their sidebar." },
};

export function isAccessLevel(value: unknown): value is AccessLevel {
  return typeof value === "string" && (ACCESS_LEVELS as readonly string[]).includes(value);
}

export const levelRank = (level: AccessLevel) => ACCESS_LEVELS.indexOf(level);

/** Whether a level lets someone make changes in a section (Manage or Full). */
export const canEdit = (level: AccessLevel) => level === "manage" || level === "full";

/** Whether the section appears at all (§8: No Access hides it). */
export const canOpen = (level: AccessLevel) => level !== "none";

/* ───────────────────────────── sections (spec §4) ───────────────────────────── */

export type SectionGroup = "Workspace" | "Operations" | "Risk & Infrastructure" | "Management";

export type SectionId =
  | "overview" | "product-builder" | "module-marketplace" | "my-products" | "studio" | "programs"
  | "customers" | "accounts" | "payments" | "cards" | "treasury" | "ledger" | "disputes" | "approvals"
  | "compliance" | "fraud" | "connectors" | "developers"
  | "analytics" | "team" | "audit" | "settings";

export type Section = {
  id: SectionId;
  label: string;
  group: SectionGroup;
  /** Dashboard routes that belong to the section (the first is its sidebar link). */
  paths: string[];
};

export const SECTIONS: Section[] = [
  { id: "overview", label: "Overview", group: "Workspace", paths: ["/userdashboard"] },
  { id: "product-builder", label: "Product Builder", group: "Workspace", paths: ["/userdashboard/builder"] },
  { id: "module-marketplace", label: "Module Marketplace", group: "Workspace", paths: ["/userdashboard/marketplace"] },
  { id: "my-products", label: "My Products", group: "Workspace", paths: ["/userdashboard/products"] },
  { id: "studio", label: "White-label Studio", group: "Workspace", paths: ["/userdashboard/studio", "/userdashboard/templates"] },
  { id: "programs", label: "Programs", group: "Workspace", paths: ["/userdashboard/programs"] },
  { id: "customers", label: "Customers", group: "Operations", paths: ["/userdashboard/customers"] },
  { id: "accounts", label: "Accounts & Wallets", group: "Operations", paths: ["/userdashboard/accounts"] },
  { id: "payments", label: "Payments", group: "Operations", paths: ["/userdashboard/payments"] },
  { id: "cards", label: "Cards", group: "Operations", paths: ["/userdashboard/cards"] },
  { id: "treasury", label: "Treasury", group: "Operations", paths: ["/userdashboard/treasury"] },
  { id: "ledger", label: "Ledger", group: "Operations", paths: ["/userdashboard/ledger"] },
  { id: "disputes", label: "Dispute & Chargebacks", group: "Operations", paths: ["/userdashboard/disputes"] },
  { id: "approvals", label: "Approvals & Requests", group: "Operations", paths: ["/userdashboard/approvals"] },
  { id: "compliance", label: "Compliance", group: "Risk & Infrastructure", paths: ["/userdashboard/compliance"] },
  { id: "fraud", label: "Fraud Monitoring", group: "Risk & Infrastructure", paths: ["/userdashboard/fraud"] },
  { id: "connectors", label: "Connectors & Integrations", group: "Risk & Infrastructure", paths: ["/userdashboard/connectors", "/userdashboard/integrators"] },
  { id: "developers", label: "Developers", group: "Risk & Infrastructure", paths: ["/userdashboard/developers"] },
  { id: "analytics", label: "Analytics & Reports", group: "Management", paths: ["/userdashboard/analytics"] },
  { id: "team", label: "Team & Permissions", group: "Management", paths: ["/userdashboard/team"] },
  { id: "audit", label: "Audit Logs", group: "Management", paths: ["/userdashboard/audit"] },
  { id: "settings", label: "Settings", group: "Management", paths: ["/userdashboard/settings"] },
];

export const SECTION_GROUPS: SectionGroup[] = ["Workspace", "Operations", "Risk & Infrastructure", "Management"];

export function isSectionId(value: unknown): value is SectionId {
  return typeof value === "string" && SECTIONS.some((section) => section.id === value);
}

export function findSection(id: SectionId): Section {
  return SECTIONS.find((section) => section.id === id)!;
}

/**
 * The section a dashboard route belongs to, by its longest matching path, or null for routes
 * outside the matrix (which are then denied, see accessForPath).
 */
export function sectionForPath(pathname: string): Section | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  let best: { section: Section; length: number } | null = null;
  for (const section of SECTIONS) {
    for (const base of section.paths) {
      const matches = base === "/userdashboard" ? path === base : path === base || path.startsWith(`${base}/`);
      if (matches && (!best || base.length > best.length)) best = { section, length: base.length };
    }
  }
  return best?.section ?? null;
}

type Row = [AccessLevel, AccessLevel, AccessLevel, AccessLevel, AccessLevel, AccessLevel];
const F = "full", M = "manage", V = "view", R = "restricted", _ = "none";

/** Spec §4, columns in ROLE_IDS order: Moderator, Project Admin, Banking, Designer, Engineer, Auditor. */
const NAV_MATRIX: Record<SectionId, Row> = {
  overview:             [F, M, V, V, V, V],
  "product-builder":    [F, M, M, M, M, V],
  "module-marketplace": [F, M, M, V, V, V],
  "my-products":        [F, M, M, V, V, V],
  studio:               [F, M, V, M, V, _],
  programs:             [F, M, V, V, V, V],
  customers:            [F, R, V, _, _, R],
  accounts:             [F, V, M, _, R, R],
  payments:             [F, V, M, _, R, R],
  cards:                [F, V, M, _, R, R],
  treasury:             [F, V, M, _, R, R],
  ledger:               [F, V, M, _, R, R],
  disputes:             [F, V, M, _, R, V],
  approvals:            [F, M, M, _, R, V],
  compliance:           [F, V, V, _, R, M],
  fraud:                [F, V, V, _, R, M],
  connectors:           [F, M, V, _, M, V],
  developers:           [F, M, V, _, M, R],
  analytics:            [F, M, V, _, V, M],
  team:                 [F, M, _, _, _, _],
  audit:                [F, V, R, _, R, M],
  settings:             [F, M, R, R, R, R],
};

/** The spec's level for a role in a section (before any workspace changes). */
export function defaultAccess(role: RoleId, section: SectionId): AccessLevel {
  const row = NAV_MATRIX[section];
  const index = ROLE_IDS.indexOf(role);
  return row && index >= 0 ? row[index] : "none";
}

/* ───────────────────────────── workspace changes ───────────────────────────── */

/**
 * The one role a workspace can customise. Every other role keeps exactly the spec's levels:
 * the Moderator is the locked baseline, and the specialist roles are fixed by the spec's
 * restrictions (e.g. "Designers cannot access customer financial records").
 */
export const CUSTOMIZABLE_ROLE = "project-admin" satisfies RoleId;
export const isCustomizableRole = (role: RoleId) => role === CUSTOMIZABLE_ROLE;

/** How an action's tightened grant is stored next to the section levels: "action:<id>". */
export type ActionKey = `action:${ActionId}`;
export type OverrideKey = SectionId | ActionKey;
export const actionKey = (action: ActionId): ActionKey => `action:${action}`;

/**
 * A workspace's changes: the sections and actions a Moderator has tightened for the
 * customisable role. Changes can only lower access, never raise it above the spec's level.
 * A tightened action is stored as the level it maps to (No → none, View → view, Restricted → restricted).
 */
export type AccessOverrides = Partial<Record<RoleId, Partial<Record<OverrideKey, AccessLevel>>>>;

/** Cells nobody can change: every role but Project Admin, and §9 fixes who manages the team. */
export function isLockedCell(role: RoleId, section: SectionId) {
  return !isCustomizableRole(role) || section === "team";
}

/** Whether a workspace may set `level` for a role in a section. */
export function canSetLevel(role: RoleId, section: SectionId, level: AccessLevel) {
  if (isLockedCell(role, section)) return level === defaultAccess(role, section);
  return levelRank(level) <= levelRank(defaultAccess(role, section));
}

/** A role's level in a section, with the workspace's changes (which can only lower it). */
export function effectiveAccess(role: RoleId, section: SectionId, overrides?: AccessOverrides): AccessLevel {
  const base = defaultAccess(role, section);
  const changed = overrides?.[role]?.[section];
  if (!changed || !isAccessLevel(changed) || !canSetLevel(role, section, changed)) return base;
  return changed;
}

/** Drops anything a stored overrides object shouldn't hold (unknown ids, raised levels, locked cells). */
export function cleanOverrides(raw: unknown): AccessOverrides {
  const clean: AccessOverrides = {};
  if (!raw || typeof raw !== "object") return clean;
  for (const [role, entries] of Object.entries(raw as Record<string, unknown>)) {
    if (!isRoleId(role) || !entries || typeof entries !== "object") continue;
    for (const [key, level] of Object.entries(entries as Record<string, unknown>)) {
      if (!isAccessLevel(level)) continue;
      if (isSectionId(key)) {
        if (level === defaultAccess(role, key) || !canSetLevel(role, key, level)) continue;
        (clean[role] ??= {})[key] = level;
      } else if (key.startsWith("action:")) {
        const action = key.slice("action:".length);
        if (!isActionId(action) || !grantFromLevel(role, action, level)) continue;
        (clean[role] ??= {})[actionKey(action)] = level;
      }
    }
  }
  return clean;
}

/** The level for a dashboard route; routes outside the matrix are denied. */
export function accessForPath(role: RoleId, pathname: string, overrides?: AccessOverrides): AccessLevel {
  const section = sectionForPath(pathname);
  return section ? effectiveAccess(role, section.id, overrides) : "none";
}

/* ───────────────────────────── actions (spec §6) ───────────────────────────── */

/**
 * What a role may do for an action. Anything but "no" allows it with the stated limit:
 * "view" read-only, "restricted"/"limited" a narrower scope, "masked" with sensitive values
 * hidden, "technical" technical parts only, "authorised" only with separate authorisation,
 * "design-settings"/"technical-settings" only those settings.
 */
export type Grant =
  | "yes" | "no" | "view" | "restricted" | "limited" | "masked"
  | "technical" | "authorised" | "design-settings" | "technical-settings";

export const GRANT_LABELS: Record<Grant, string> = {
  yes: "Yes",
  no: "No",
  view: "View",
  restricted: "Restricted",
  limited: "Limited",
  masked: "Masked",
  technical: "Technical only",
  authorised: "Authorised only",
  "design-settings": "Design settings only",
  "technical-settings": "Technical settings only",
};

export type ActionId =
  | "create-products" | "edit-product-config" | "create-design-screens" | "edit-themes-components"
  | "configure-banking-modules" | "configure-ledger" | "view-transactions" | "initiate-transactions"
  | "approve-transactions" | "manage-api-config" | "access-api-secrets" | "review-compliance"
  | "modify-compliance-rules" | "review-fraud-alerts" | "manage-team" | "assign-roles"
  | "view-audit-logs" | "modify-workspace-settings";

type Cell = Grant | { grant: Grant; workflow: true };
type ActionRow = [Cell, Cell, Cell, Cell, Cell, Cell];

/** Marks a cell the spec stars: allowed only through the maker-checker approval workflow. */
const wf = (grant: Grant): Cell => ({ grant, workflow: true });

export const ACTIONS: { id: ActionId; label: string; section: SectionId; row: ActionRow }[] = [
  { id: "create-products", label: "Create products", section: "my-products", row: ["yes", "yes", "yes", "no", "no", "no"] },
  { id: "edit-product-config", label: "Edit product configuration", section: "my-products", row: ["yes", "yes", "yes", "no", "technical", "no"] },
  { id: "create-design-screens", label: "Create design screens", section: "studio", row: ["yes", "yes", "no", "yes", "no", "no"] },
  { id: "edit-themes-components", label: "Edit themes and components", section: "studio", row: ["yes", "yes", "no", "yes", "no", "no"] },
  { id: "configure-banking-modules", label: "Configure banking modules", section: "module-marketplace", row: ["yes", "yes", "yes", "no", "technical", "no"] },
  { id: "configure-ledger", label: "Configure ledger structure", section: "ledger", row: ["yes", "restricted", "yes", "no", "technical", "no"] },
  { id: "view-transactions", label: "View transaction records", section: "payments", row: ["yes", "restricted", "yes", "no", "masked", "restricted"] },
  { id: "initiate-transactions", label: "Initiate financial transactions", section: "payments", row: [wf("yes"), "no", wf("no"), "no", "no", "no"] },
  { id: "approve-transactions", label: "Approve financial transactions", section: "approvals", row: [wf("yes"), "no", wf("no"), "no", "no", "no"] },
  { id: "manage-api-config", label: "Manage API configurations", section: "developers", row: ["yes", "yes", "view", "no", "yes", "view"] },
  { id: "access-api-secrets", label: "Access API secrets", section: "developers", row: ["yes", "restricted", "no", "no", "authorised", "no"] },
  { id: "review-compliance", label: "Review compliance records", section: "compliance", row: ["yes", "view", "view", "no", "restricted", "yes"] },
  { id: "modify-compliance-rules", label: "Modify compliance rules", section: "compliance", row: ["yes", "no", "no", "no", "no", "no"] },
  { id: "review-fraud-alerts", label: "Review fraud alerts", section: "fraud", row: ["yes", "view", "view", "no", "restricted", "yes"] },
  { id: "manage-team", label: "Manage team members", section: "team", row: ["yes", "yes", "no", "no", "no", "no"] },
  { id: "assign-roles", label: "Assign roles", section: "team", row: ["yes", "limited", "no", "no", "no", "no"] },
  { id: "view-audit-logs", label: "View audit logs", section: "audit", row: ["yes", "yes", "restricted", "no", "technical", "yes"] },
  { id: "modify-workspace-settings", label: "Modify workspace settings", section: "settings", row: ["yes", "yes", "limited", "design-settings", "technical-settings", "no"] },
];

/** A role's grant for an action, and whether it must go through the approval workflow. */
export function actionGrant(role: RoleId, action: ActionId): { grant: Grant; workflow: boolean } {
  const row = ACTIONS.find((item) => item.id === action)?.row;
  const cell = row?.[ROLE_IDS.indexOf(role)];
  if (!cell) return { grant: "no", workflow: false };
  return typeof cell === "string" ? { grant: cell, workflow: false } : { grant: cell.grant, workflow: true };
}

export function isActionId(value: unknown): value is ActionId {
  return typeof value === "string" && ACTIONS.some((action) => action.id === value);
}

/** Yes, then the scoped grants (Restricted, Limited, Technical only, …), then View, then No. */
const grantRank = (grant: Grant) => (grant === "yes" ? 3 : grant === "no" ? 0 : grant === "view" ? 1 : 2);

/** The level a tightened grant is stored as. */
export const grantLevel = (grant: Grant): AccessLevel => (grant === "no" ? "none" : grant === "view" ? "view" : "restricted");

/**
 * The grants a workspace may set for a role's action: its spec grant (the ceiling) first, then
 * each tighter one. Only Project Admin can be tightened, never a starred (maker-checker) action,
 * and nothing is below No.
 */
export function actionGrantOptions(role: RoleId, action: ActionId): Grant[] {
  const { grant, workflow } = actionGrant(role, action);
  if (!isCustomizableRole(role) || workflow || grant === "no") return [grant];
  const tighter = (["restricted", "view", "no"] as Grant[]).filter((option) => grantRank(option) < grantRank(grant));
  return [grant, ...tighter];
}

/** The tightened grant a stored level stands for, or null when it isn't one the role may be given. */
function grantFromLevel(role: RoleId, action: ActionId, level: AccessLevel): Grant | null {
  return actionGrantOptions(role, action).slice(1).find((grant) => grantLevel(grant) === level) ?? null;
}

/** A role's grant for an action with the workspace's changes (which can only tighten it). */
export function effectiveActionGrant(role: RoleId, action: ActionId, overrides?: AccessOverrides): { grant: Grant; workflow: boolean } {
  const base = actionGrant(role, action);
  const stored = overrides?.[role]?.[actionKey(action)];
  const tightened = stored ? grantFromLevel(role, action, stored) : null;
  return tightened ? { grant: tightened, workflow: base.workflow } : base;
}

/**
 * Whether a role may perform an action at all. "Starred" actions (financial execution and
 * approval) also need the maker-checker workflow, which having the role never bypasses.
 * A section the workspace has closed to the role closes its actions too.
 */
export function canPerform(role: RoleId, action: ActionId, overrides?: AccessOverrides): boolean {
  const entry = ACTIONS.find((item) => item.id === action);
  if (!entry || !canOpen(effectiveAccess(role, entry.section, overrides))) return false;
  return effectiveActionGrant(role, action, overrides).grant !== "no";
}

/* ───────────────────────────── team management (spec §9) ───────────────────────────── */

export type MemberStatus = "active" | "invited" | "suspended";

/** Only Moderators and Project Admins manage the team. */
export const canManageTeam = (role: RoleId) => role === "moderator" || role === "project-admin";

/** Only a Moderator changes permissions ("Manage permissions"), and only Project Admin's (see CUSTOMIZABLE_ROLE). */
export const canManagePermissions = (role: RoleId) => role === "moderator";

/** The roles an actor may give someone: a Project Admin can't make anyone a Moderator. */
export function assignableRoles(actor: RoleId): RoleId[] {
  if (actor === "moderator") return [...ROLE_IDS];
  if (actor === "project-admin") return ROLE_IDS.filter((role) => role !== "moderator");
  return [];
}

export type TeamChange = "role" | "status" | "remove" | "details" | "resend";

/**
 * Why `actor` can't make a change to `target`'s membership, or null when they can.
 * `activeModerators` is how many active Moderators the workspace has, so the last one is
 * never demoted, suspended or removed (the workspace would have nobody in full control).
 */
export function teamChangeBlocker(
  actor: { id: string; role: RoleId },
  target: { id: string; role: RoleId; status: MemberStatus },
  change: TeamChange,
  activeModerators: number,
  nextRole?: RoleId,
): string | null {
  if (!canManageTeam(actor.role)) return "Only Moderators and Project Admins can manage the team.";
  if (actor.id === target.id && change !== "details") return "You can't change your own access. Ask another Moderator.";
  if (actor.role === "project-admin" && target.role === "moderator") return "Only a Moderator can change another Moderator's access.";
  if (change === "role" && nextRole && !assignableRoles(actor.role).includes(nextRole)) {
    return `A ${ROLE_NAMES[actor.role]} can't assign the ${ROLE_NAMES[nextRole]} role.`;
  }
  const lastModerator = target.role === "moderator" && target.status === "active" && activeModerators <= 1;
  if (lastModerator && (change === "remove" || change === "status" || (change === "role" && nextRole !== "moderator"))) {
    return "This is the workspace's only active Moderator. Make someone else a Moderator first.";
  }
  return null;
}
