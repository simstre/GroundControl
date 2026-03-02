"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_ROLES, ALL_PERMISSIONS } from "@/lib/permissions";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 0;
  while (await prisma.club.findUnique({ where: { slug } })) {
    suffix++;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

export async function createClub(data: { name: string }): Promise<{ clubId: string }> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  // Verify user exists in DB before proceeding
  let user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  // Fallback: look up by email if ID doesn't match (can happen with OAuth provider IDs)
  if (!user && session.user.email) {
    user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
  }
  if (!user) throw new Error("User not found. Please sign out and sign back in.");

  const slug = await uniqueSlug(data.name);

  const club = await prisma.$transaction(async (tx) => {
    const club = await tx.club.create({
      data: { name: data.name, slug },
    });

    // Create default roles
    const masterRole = await tx.clubRole.create({
      data: {
        clubId: club.id,
        name: "master",
        permissions: JSON.stringify(ALL_PERMISSIONS),
        isDefault: true,
      },
    });

    await tx.clubRole.create({
      data: {
        clubId: club.id,
        name: "scheduler",
        permissions: JSON.stringify(DEFAULT_ROLES.scheduler.permissions),
        isDefault: true,
      },
    });

    await tx.clubRole.create({
      data: {
        clubId: club.id,
        name: "viewer",
        permissions: JSON.stringify(DEFAULT_ROLES.viewer.permissions),
        isDefault: true,
      },
    });

    // Create membership for the creator as master
    await tx.clubMembership.create({
      data: {
        clubId: club.id,
        userId: user.id,
        clubRoleId: masterRole.id,
        status: "active",
      },
    });

    return club;
  });

  // Set this as the user's active club
  await prisma.user.update({
    where: { id: user.id },
    data: { activeClubId: club.id },
  });

  return { clubId: club.id };
}

export async function updateClub(data: { name?: string; logoUrl?: string }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { activeClubId: true },
  });
  if (!user?.activeClubId) throw new Error("No active club");

  const updateData: Record<string, string> = {};
  if (data.name !== undefined) {
    updateData.name = data.name;
    updateData.slug = await uniqueSlug(data.name);
  }
  if (data.logoUrl !== undefined) updateData.logoUrl = data.logoUrl;

  await prisma.club.update({
    where: { id: user.activeClubId },
    data: updateData,
  });

  revalidatePath("/settings");
  revalidatePath("/dashboard");
}
