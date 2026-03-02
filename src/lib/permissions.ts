export const PERMISSIONS = {
  CLUBS_MANAGE: "clubs.manage",
  MEMBERS_MANAGE: "members.manage",
  ROLES_MANAGE: "roles.manage",
  FIELDS_MANAGE: "fields.manage",
  GAMES_MANAGE: "games.manage",
  ASSIGNMENTS_MANAGE: "assignments.manage",
  BILLING_MANAGE: "billing.manage",
  SCHEDULE_VIEW: "schedule.view",
  IMPORT_MANAGE: "import.manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: Permission[] = Object.values(PERMISSIONS);

export const DEFAULT_ROLES = {
  master: {
    name: "master",
    permissions: ALL_PERMISSIONS,
  },
  scheduler: {
    name: "scheduler",
    permissions: [
      PERMISSIONS.FIELDS_MANAGE,
      PERMISSIONS.GAMES_MANAGE,
      PERMISSIONS.ASSIGNMENTS_MANAGE,
      PERMISSIONS.SCHEDULE_VIEW,
      PERMISSIONS.IMPORT_MANAGE,
    ],
  },
  viewer: {
    name: "viewer",
    permissions: [PERMISSIONS.SCHEDULE_VIEW],
  },
} as const;

export const PERMISSION_LABELS: Record<Permission, string> = {
  "clubs.manage": "Manage Club Settings",
  "members.manage": "Manage Members",
  "roles.manage": "Manage Roles",
  "fields.manage": "Manage Fields",
  "games.manage": "Manage Games",
  "assignments.manage": "Manage Assignments",
  "billing.manage": "Manage Billing",
  "schedule.view": "View Schedule",
  "import.manage": "Import Data",
};

export function hasPermission(
  membershipPermissions: string[],
  permission: Permission
): boolean {
  return membershipPermissions.includes(permission);
}

export function hasAnyPermission(
  membershipPermissions: string[],
  permissions: Permission[]
): boolean {
  return permissions.some((p) => membershipPermissions.includes(p));
}
