"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least 1 uppercase letter")
    .regex(/[a-z]/, "Must contain at least 1 lowercase letter")
    .regex(/[0-9]/, "Must contain at least 1 number")
    .regex(/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/, "Must contain at least 1 special character"),
});

export async function updateProfile(data: { name: string; email: string }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const parsed = profileSchema.parse(data);

  // Check email uniqueness if changed
  const existing = await prisma.user.findUnique({ where: { email: parsed.email } });
  if (existing && existing.id !== session.user.id) {
    throw new Error("Email already in use");
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: parsed.name,
      email: parsed.email,
    },
  });

  revalidatePath("/profile");
  return { success: true };
}

export async function changePassword(data: { currentPassword: string; newPassword: string }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const parsed = passwordSchema.parse(data);

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) throw new Error("User not found");

  if (!user.hashedPassword) {
    throw new Error("Account uses OAuth sign-in. Password cannot be changed here.");
  }

  const isValid = await bcrypt.compare(parsed.currentPassword, user.hashedPassword);
  if (!isValid) {
    throw new Error("Current password is incorrect");
  }

  const hashedPassword = await bcrypt.hash(parsed.newPassword, 10);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { hashedPassword },
  });

  return { success: true };
}
