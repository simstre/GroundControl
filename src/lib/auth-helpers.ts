import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { type Permission, hasPermission } from "@/lib/permissions";

export interface ClubContext {
  clubId: string;
  clubName: string;
  clubSlug: string;
  clubLogoUrl: string;
  membershipId: string;
  roleName: string;
  permissions: string[];
  userId: string;
}

export async function getActiveClubMembership(): Promise<ClubContext | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  let user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, activeClubId: true },
  });
  // Fallback: look up by email if ID doesn't match (OAuth provider IDs)
  if (!user && session.user.email) {
    user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, activeClubId: true },
    });
  }

  if (!user?.activeClubId) return null;

  const membership = await prisma.clubMembership.findUnique({
    where: {
      clubId_userId: {
        clubId: user.activeClubId,
        userId: user.id,
      },
    },
    include: {
      club: { select: { id: true, name: true, slug: true, logoUrl: true } },
      clubRole: { select: { name: true, permissions: true } },
    },
  });

  if (!membership || membership.status !== "active") return null;

  return {
    clubId: membership.club.id,
    clubName: membership.club.name,
    clubSlug: membership.club.slug,
    clubLogoUrl: membership.club.logoUrl,
    membershipId: membership.id,
    roleName: membership.clubRole.name,
    permissions: JSON.parse(membership.clubRole.permissions || "[]"),
    userId: user.id,
  };
}

export async function requireClub(): Promise<ClubContext> {
  const ctx = await getActiveClubMembership();
  if (!ctx) redirect("/onboarding");
  return ctx;
}

export async function requirePermission(permission: Permission): Promise<ClubContext> {
  const ctx = await requireClub();
  if (!hasPermission(ctx.permissions, permission)) {
    redirect("/");
  }
  return ctx;
}

export async function getUserClubs(userId: string) {
  return prisma.clubMembership.findMany({
    where: { userId, status: "active" },
    include: {
      club: { select: { id: true, name: true, slug: true, logoUrl: true } },
      clubRole: { select: { name: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}
