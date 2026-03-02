"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { revalidatePath } from "next/cache";

export async function createRole(data: { name: string; permissions: string[] }) {
  const ctx = await requirePermission(PERMISSIONS.ROLES_MANAGE);

  await prisma.clubRole.create({
    data: {
      clubId: ctx.clubId,
      name: data.name,
      permissions: JSON.stringify(data.permissions),
      isDefault: false,
    },
  });

  revalidatePath("/settings/roles");
}

export async function updateRole(
  roleId: string,
  data: { name?: string; permissions?: string[] }
) {
  const ctx = await requirePermission(PERMISSIONS.ROLES_MANAGE);

  const role = await prisma.clubRole.findFirst({
    where: { id: roleId, clubId: ctx.clubId },
  });
  if (!role) throw new Error("Role not found");

  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.permissions !== undefined)
    updateData.permissions = JSON.stringify(data.permissions);

  await prisma.clubRole.update({
    where: { id: roleId },
    data: updateData,
  });

  revalidatePath("/settings/roles");
}

export async function deleteRole(roleId: string) {
  const ctx = await requirePermission(PERMISSIONS.ROLES_MANAGE);

  const role = await prisma.clubRole.findFirst({
    where: { id: roleId, clubId: ctx.clubId },
  });
  if (!role) throw new Error("Role not found");
  if (role.isDefault) throw new Error("Cannot delete default roles");

  // Check if any members are using this role
  const memberCount = await prisma.clubMembership.count({
    where: { clubRoleId: roleId },
  });
  if (memberCount > 0)
    throw new Error("Cannot delete a role that has members assigned to it");

  await prisma.clubRole.delete({ where: { id: roleId } });
  revalidatePath("/settings/roles");
}
