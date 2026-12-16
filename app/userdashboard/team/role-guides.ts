import type { RoleId } from "@/lib/permissions";

/** Spec §5: each role's access level, what it can do, and its restrictions. */
export const ROLE_GUIDES: Record<RoleId, { accessLevel: string; can: string[]; cannot: string[]; note?: string }> = {
  moderator: {
    accessLevel: "Full Platform Access",
    can: [
      "Access every navigation section",
      "Create, edit and delete products and modules",
      "Configure banking products and infrastructure",
      "Manage customers, accounts, wallets and transactions",
      "Manage treasury, ledger, cards and payment configurations",
      "Access compliance and fraud monitoring",
      "Manage integrations, APIs and developer configurations",
      "Invite and remove team members",
      "Assign, change and revoke roles",
      "Configure workspace settings",
      "Access all reports and audit logs",
    ],
    cannot: [
      "Bypass transaction approval rules, authentication requirements or platform safeguards for sensitive financial operations",
    ],
  },
  "project-admin": {
    accessLevel: "Workspace Administration",
    can: [
      "Access the workspace overview",
      "Create and configure products",
      "Manage module selection and product setup",
      "Manage project settings",
      "Access the White-label Studio",
      "Invite and manage team members",
      "Assign roles within the permitted role hierarchy",
      "Configure integrations",
      "Access analytics and reports",
      "View operational information where required",
    ],
    cannot: [
      "Access or execute sensitive financial transactions automatically",
      "Modify ledger entries",
      "Initiate or approve treasury movements",
      "Change fraud or compliance decisions",
      "Access developer secrets or production credentials by default",
      "Assign the Moderator role or grant permissions above their own authority",
    ],
  },
  "banking-architect": {
    accessLevel: "Banking Infrastructure Management",
    can: [
      "Build and configure banking products",
      "Select and configure financial modules",
      "Manage account and wallet configurations",
      "Configure payment rails and card products",
      "Configure treasury and liquidity structures",
      "Configure ledger accounts and transaction rules",
      "Access financial product analytics",
      "Review operational information on banking infrastructure",
      "Access relevant approval requests",
    ],
    cannot: [
      "Manage team members or assign roles",
      "Access White-label Studio design assets",
      "Modify workspace-wide administrative settings",
      "Manage developer secrets",
      "Override compliance controls or risk decisions",
    ],
    note: "Financial execution is permissioned separately from infrastructure configuration.",
  },
  "studio-designer": {
    accessLevel: "Visual Product Design",
    can: [
      "Access the White-label Studio",
      "Create and edit application screens",
      "Manage whiteboards and prototypes",
      "Create and edit components",
      "Manage themes, colours, typography and design assets",
      "Configure layouts and visual application settings",
      "Use the Product Builder for design work",
      "View assigned products and preview product experiences",
      "Access relevant program resources",
    ],
    cannot: [
      "Access customer financial records, balances or transaction details",
      "Initiate, modify or approve payments",
      "Manage cards, treasury or ledger operations",
      "Access compliance or fraud monitoring",
      "Access developer credentials or API secrets",
      "Invite users or change team permissions",
      "Modify core banking configurations",
    ],
    note: "Designers preview product experiences with test or sandbox data, never real customer financial information.",
  },
  "infrastructure-engineer": {
    accessLevel: "Technical Infrastructure Management",
    can: [
      "Access Developers",
      "Manage API configurations",
      "Manage webhooks and endpoints",
      "Configure integrations and connectors",
      "Manage technical workflows",
      "Access relevant product configurations",
      "View technical information on accounts, payments and financial modules",
      "Access relevant technical logs",
      "Configure technical infrastructure settings",
    ],
    cannot: [
      "Manage team members or assign roles",
      "Manage White-label Studio designs",
      "Approve financial transactions or initiate treasury movements",
      "Modify ledger balances or entries",
      "Access unrestricted customer information",
      "Override compliance or risk decisions",
      "View or export sensitive customer data unless explicitly authorised",
    ],
    note: "API keys, secret credentials and production access need separate authorisation, even for this role.",
  },
  "compliance-auditor": {
    accessLevel: "Compliance, Monitoring & Audit",
    can: [
      "Access Compliance and review KYC and AML records",
      "Access Fraud Monitoring and review suspicious transaction alerts",
      "Review risk configurations",
      "Access relevant customer verification records",
      "Review dispute and chargeback information",
      "Access audit logs",
      "Generate and export permitted compliance reports",
      "Review relevant operational analytics",
    ],
    cannot: [
      "Create or modify banking products",
      "Initiate or execute financial transactions",
      "Modify account balances or edit ledger entries",
      "Configure payment rails",
      "Manage team members or change workspace settings",
      "Modify fraud detection rules or compliance policies by default",
      "Delete or alter audit records",
    ],
    note: "Access to sensitive customer records is limited to what compliance work needs.",
  },
};

/* ───────────────────────────── the Permissions tab's role directory ───────────────────────────── */

export type RoleCategory = { id: string; title: string; nav: string; description: string; roles: RoleId[] };

/** The groups the role directory is split into, in order. */
export const ROLE_CATEGORIES: RoleCategory[] = [
  {
    id: "workspace-admin",
    title: "Workspace & Admin roles",
    nav: "Workspace & Admin",
    description: "Core roles for workspace governance, member management, and full platform oversight.",
    roles: ["moderator", "project-admin"],
  },
  {
    id: "banking-product",
    title: "Banking & Product roles",
    nav: "Banking & Product",
    description: "Specialized roles for configuring financial rails, ledger structures, and white-label interfaces.",
    roles: ["banking-architect", "studio-designer"],
  },
  {
    id: "infrastructure-risk",
    title: "Infrastructure & Risk roles",
    nav: "Infrastructure & Risk",
    description: "Technical integration, API key governance, compliance review, and fraud monitoring roles.",
    roles: ["infrastructure-engineer", "compliance-auditor"],
  },
];

/** Each role's card in the directory: one line on what it does, one on what it can't, and an optional note. */
export const ROLE_CARDS: Record<RoleId, { subtitle: string; does: string; doesNot: string; note?: string }> = {
  moderator: {
    subtitle: "Full Platform Access",
    does: "Full access across all 22 navigation sections, product builders, treasury, ledger, compliance, API keys, and member role assignments.",
    doesNot: "Cannot bypass maker-checker transaction approval rules, authentication requirements, or platform safeguards.",
    note: "Baseline safeguard: Moderator permissions are locked at Full access and cannot be downgraded.",
  },
  "project-admin": {
    subtitle: "Workspace Administration",
    does: "Manages workspace settings, team members, product builders, connectors, and approvals with read-only visibility into financial operations.",
    doesNot: "Cannot initiate or approve financial transactions, modify compliance rules, or access unrestricted customer PII.",
  },
  "banking-architect": {
    subtitle: "Banking Infrastructure",
    does: "Configures banking modules, ledger structures, accounts, payments, cards, treasury, and dispute workflows.",
    doesNot: "Cannot manage team members, assign roles, access API secrets, or edit white-label design themes.",
    note: "Financial transactions are permissioned separately and always go through maker-checker approval.",
  },
  "studio-designer": {
    subtitle: "Visual Product Design",
    does: "Creates design screens, edits white-label themes and components, and manages Product Builder visual layouts.",
    doesNot: "No access to customer records, accounts, payments, compliance, fraud monitoring, or audit logs.",
  },
  "infrastructure-engineer": {
    subtitle: "Technical Infrastructure",
    does: "Manages connectors, integrations, API configurations, developer tooling, and technical product setup.",
    doesNot: "Cannot initiate or approve financial transactions, invite team members, or view unmasked transaction records.",
  },
  "compliance-auditor": {
    subtitle: "Compliance, Monitoring & Audit",
    does: "Manages compliance reviews, fraud monitoring, analytics reports, and full audit log inspection.",
    doesNot: "Cannot modify compliance rules, create products, manage team members, or initiate/approve financial transactions.",
  },
};
