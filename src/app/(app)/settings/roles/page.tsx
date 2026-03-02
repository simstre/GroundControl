import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { RoleEditor } from "@/components/settings/role-editor";

export const dynamic = "force-dynamic";

export default async function RolesPage() {
  const ctx = await requirePermission(PERMISSIONS.ROLES_MANAGE);

  const roles = await prisma.clubRole.findMany({
    where: { clubId: ctx.clubId },
    include: { _count: { select: { memberships: true } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <RoleEditor
      roles={roles.map((r) => ({
        id: r.id,
        name: r.name,
        permissions: JSON.parse(r.permissions || "[]") as string[],
        isDefault: r.isDefault,
        memberCount: r._count.memberships,
      }))}
    />
  );
}
