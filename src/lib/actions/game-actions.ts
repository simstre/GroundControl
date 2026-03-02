"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireClub } from "@/lib/auth-helpers";

interface GameInput {
  title: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string;
  startTime: string;
  endTime: string;
  gameType: string;
  requiredFieldType: string;
  requiredFieldSize: string;
  requiresCovered: boolean;
  requiresLighted: boolean;
}

export async function createGame(data: GameInput) {
  const { clubId } = await requireClub();

  const [sh, sm] = data.startTime.split(":").map(Number);
  const [eh, em] = data.endTime.split(":").map(Number);
  const durationMin = (eh * 60 + em) - (sh * 60 + sm);

  const game = await prisma.game.create({
    data: {
      clubId,
      title: data.title || "",
      homeTeamId: data.homeTeamId || null,
      awayTeamId: data.awayTeamId || null,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      durationMin: durationMin > 0 ? durationMin : 60,
      gameType: data.gameType,
      requiredFieldType: data.requiredFieldType,
      requiredFieldSize: data.requiredFieldSize,
      requiresCovered: data.requiresCovered,
      requiresLighted: data.requiresLighted,
    },
  });

  revalidatePath("/games");
  redirect(`/games/${game.id}`);
}

export async function deleteGame(id: string) {
  const { clubId } = await requireClub();
  const game = await prisma.game.findFirst({ where: { id, clubId } });
  if (!game) throw new Error("Game not found");

  await prisma.game.delete({ where: { id } });
  revalidatePath("/games");
  redirect("/games");
}
