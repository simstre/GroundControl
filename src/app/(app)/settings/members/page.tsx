import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { MembersManagement } from "@/components/settings/members-management";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const ctx = await requirePermission(PERMISSIONS.MEMBERS_MANAGE);

  const [members, roles] = await Promise.all([
    prisma.clubMembership.findMany({
      where: { clubId: ctx.clubId },
      include: {
        user: { select: { name: true, email: true } },
        clubRole: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.clubRole.findMany({
      where: { clubId: ctx.clubId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <MembersManagement
      members={members.map((m) => ({
        id: m.id,
        userId: m.userId,
        status: m.status,
        user: m.user,
        clubRole: m.clubRole,
      }))}
      roles={roles}
      currentUserId={ctx.userId}
    />
  );
}
