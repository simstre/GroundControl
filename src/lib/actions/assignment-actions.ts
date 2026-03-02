"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function assignGame(
  gameId: string,
  allotmentId: string,
  zonePreset: string,
  assignedZones: string[],
  isPartial: boolean
) {
  const existing = await prisma.gameAssignment.findUnique({ where: { gameId } });
  if (existing) {
    throw new Error("Game is already assigned");
  }

  await prisma.gameAssignment.create({
    data: {
      gameId,
      allotmentId,
      isPartial,
      status: "draft",
      zonePreset,
      assignedZones: JSON.stringify(assignedZones),
    },
  });

  revalidatePath("/assignments");
  revalidatePath("/games");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function unassignGame(gameId: string) {
  await prisma.gameAssignment.delete({ where: { gameId } });
  revalidatePath("/assignments");
  revalidatePath("/games");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateAssignmentStatus(assignmentId: string, status: string) {
  await prisma.gameAssignment.update({
    where: { id: assignmentId },
    data: { status },
  });
  revalidatePath("/assignments");
  revalidatePath("/dashboard");
  return { success: true };
}
