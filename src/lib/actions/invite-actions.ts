"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";

export async function createInvite(data: {
  email: string;
  name: string;
  clubRoleId: string;
}) {
  const ctx = await requirePermission(PERMISSIONS.MEMBERS_MANAGE);

  // Verify role belongs to this club
  const role = await prisma.clubRole.findFirst({
    where: { id: data.clubRoleId, clubId: ctx.clubId },
  });
  if (!role) throw new Error("Role not found");

  // Check if user is already a member
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });
  if (existingUser) {
    const existingMembership = await prisma.clubMembership.findUnique({
      where: {
        clubId_userId: { clubId: ctx.clubId, userId: existingUser.id },
      },
    });
    if (existingMembership) throw new Error("User is already a member of this club");
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const invite = await prisma.clubInvite.create({
    data: {
      clubId: ctx.clubId,
      email: data.email,
      name: data.name,
      clubRoleId: data.clubRoleId,
      token,
      expiresAt,
    },
  });

  revalidatePath("/settings/members");
  return { token: invite.token };
}

export async function acceptInvite(token: string): Promise<{ clubId: string }> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const invite = await prisma.clubInvite.findUnique({
    where: { token },
    include: { club: true, clubRole: true },
  });

  if (!invite) throw new Error("Invalid invite code");
  if (invite.acceptedAt) throw new Error("Invite has already been used");
  if (invite.expiresAt < new Date()) throw new Error("Invite has expired");

  // Check if already a member
  const existingMembership = await prisma.clubMembership.findUnique({
    where: {
      clubId_userId: { clubId: invite.clubId, userId: session.user.id },
    },
  });
  if (existingMembership) throw new Error("Already a member of this club");

  // Create membership
  await prisma.clubMembership.create({
    data: {
      clubId: invite.clubId,
      userId: session.user.id,
      clubRoleId: invite.clubRoleId,
      status: "active",
    },
  });

  // Mark invite as accepted
  await prisma.clubInvite.update({
    where: { id: invite.id },
    data: { acceptedAt: new Date() },
  });

  // Set active club
  await prisma.user.update({
    where: { id: session.user.id },
    data: { activeClubId: invite.clubId },
  });

  // Update user name from invite if name was provided and user has no name
  if (invite.name) {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (user && !user.name) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { name: invite.name },
      });
    }
  }

  return { clubId: invite.clubId };
}

export async function revokeInvite(inviteId: string) {
  const ctx = await requirePermission(PERMISSIONS.MEMBERS_MANAGE);

  const invite = await prisma.clubInvite.findFirst({
    where: { id: inviteId, clubId: ctx.clubId },
  });
  if (!invite) throw new Error("Invite not found");

  await prisma.clubInvite.delete({ where: { id: inviteId } });
  revalidatePath("/settings/members");
}

export async function updateMemberRole(membershipId: string, clubRoleId: string) {
  const ctx = await requirePermission(PERMISSIONS.MEMBERS_MANAGE);

  const membership = await prisma.clubMembership.findFirst({
    where: { id: membershipId, clubId: ctx.clubId },
  });
  if (!membership) throw new Error("Membership not found");

  const role = await prisma.clubRole.findFirst({
    where: { id: clubRoleId, clubId: ctx.clubId },
  });
  if (!role) throw new Error("Role not found");

  await prisma.clubMembership.update({
    where: { id: membershipId },
    data: { clubRoleId },
  });

  revalidatePath("/settings/members");
}

export async function suspendMember(membershipId: string) {
  const ctx = await requirePermission(PERMISSIONS.MEMBERS_MANAGE);

  const membership = await prisma.clubMembership.findFirst({
    where: { id: membershipId, clubId: ctx.clubId },
  });
  if (!membership) throw new Error("Membership not found");
  if (membership.userId === ctx.userId) throw new Error("Cannot suspend yourself");

  await prisma.clubMembership.update({
    where: { id: membershipId },
    data: { status: membership.status === "active" ? "suspended" : "active" },
  });

  revalidatePath("/settings/members");
}

export async function removeMember(membershipId: string) {
  const ctx = await requirePermission(PERMISSIONS.MEMBERS_MANAGE);

  const membership = await prisma.clubMembership.findFirst({
    where: { id: membershipId, clubId: ctx.clubId },
  });
  if (!membership) throw new Error("Membership not found");
  if (membership.userId === ctx.userId) throw new Error("Cannot remove yourself");

  await prisma.clubMembership.delete({ where: { id: membershipId } });
  revalidatePath("/settings/members");
}
