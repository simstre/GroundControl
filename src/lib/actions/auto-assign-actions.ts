"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { runAutoAssign, type AutoAssignConfig, type AutoAssignResult } from "@/lib/auto-assign";

function homeGameFilter(clubName: string) {
  return {
    OR: [
      { leagueSourceId: null },
      { homeTeam: { name: { startsWith: clubName } } },
    ],
  };
}

export async function previewAutoAssignment(
  config: AutoAssignConfig
): Promise<AutoAssignResult> {
  const ctx = await requirePermission(PERMISSIONS.ASSIGNMENTS_MANAGE);
  const club = await prisma.club.findUniqueOrThrow({ where: { id: ctx.clubId }, select: { name: true } });

  const [games, allotments] = await Promise.all([
    prisma.game.findMany({
      where: {
        clubId: ctx.clubId,
        assignment: { is: null },
        date: { gte: config.dateRange.from, lte: config.dateRange.to },
        ...homeGameFilter(club.name),
      },
      select: {
        id: true,
        date: true,
        startTime: true,
        endTime: true,
        gameType: true,
        requiredFieldType: true,
        requiredFieldSize: true,
        requiresCovered: true,
        requiresLighted: true,
        priority: true,
        homeTeam: { select: { coachName: true } },
        awayTeam: { select: { coachName: true } },
      },
    }),
    prisma.fieldAllotment.findMany({
      where: {
        clubId: ctx.clubId,
        date: { gte: config.dateRange.from, lte: config.dateRange.to },
      },
      include: {
        field: {
          select: {
            id: true,
            name: true,
            fieldType: true,
            fieldSize: true,
            covered: true,
            lighted: true,
          },
        },
        assignments: {
          include: {
            game: { select: { startTime: true, endTime: true } },
          },
        },
      },
    }),
  ]);

  const gamesWithCoaches = games.map((g) => ({
    ...g,
    priority: g.priority ?? 0,
    homeTeamCoach: g.homeTeam?.coachName ?? "",
    awayTeamCoach: g.awayTeam?.coachName ?? "",
  }));

  return runAutoAssign(gamesWithCoaches, allotments, config);
}

export async function applyAutoAssignment(
  config: AutoAssignConfig
): Promise<{ assignedCount: number; unassignedCount: number }> {
  const ctx = await requirePermission(PERMISSIONS.ASSIGNMENTS_MANAGE);
  const club = await prisma.club.findUniqueOrThrow({ where: { id: ctx.clubId }, select: { name: true } });

  const [games, allotments] = await Promise.all([
    prisma.game.findMany({
      where: {
        clubId: ctx.clubId,
        assignment: { is: null },
        date: { gte: config.dateRange.from, lte: config.dateRange.to },
        ...homeGameFilter(club.name),
      },
      select: {
        id: true,
        date: true,
        startTime: true,
        endTime: true,
        gameType: true,
        requiredFieldType: true,
        requiredFieldSize: true,
        requiresCovered: true,
        requiresLighted: true,
        priority: true,
        homeTeam: { select: { coachName: true } },
        awayTeam: { select: { coachName: true } },
      },
    }),
    prisma.fieldAllotment.findMany({
      where: {
        clubId: ctx.clubId,
        date: { gte: config.dateRange.from, lte: config.dateRange.to },
      },
      include: {
        field: {
          select: {
            id: true,
            name: true,
            fieldType: true,
            fieldSize: true,
            covered: true,
            lighted: true,
          },
        },
        assignments: {
          include: {
            game: { select: { startTime: true, endTime: true } },
          },
        },
      },
    }),
  ]);

  const gamesWithCoaches = games.map((g) => ({
    ...g,
    priority: g.priority ?? 0,
    homeTeamCoach: g.homeTeam?.coachName ?? "",
    awayTeamCoach: g.awayTeam?.coachName ?? "",
  }));

  const result = runAutoAssign(gamesWithCoaches, allotments, config);

  // Create all assignments in a transaction
  await prisma.$transaction(
    result.assigned.map((a) =>
      prisma.gameAssignment.create({
        data: {
          gameId: a.gameId,
          allotmentId: a.allotmentId,
          zonePreset: a.zonePreset,
          assignedZones: JSON.stringify(a.assignedZones),
          isPartial: false,
          status: "draft",
        },
      })
    )
  );

  // Log the run
  await prisma.autoAssignRun.create({
    data: {
      clubId: ctx.clubId,
      config: JSON.stringify(config),
      resultSummary: JSON.stringify({
        assigned: result.assigned.length,
        unassigned: result.unassigned.length,
        conflicts: result.conflicts.length,
      }),
      gameCount: games.length,
      assignedCount: result.assigned.length,
    },
  });

  revalidatePath("/assignments");
  revalidatePath("/games");
  revalidatePath("/dashboard");

  return {
    assignedCount: result.assigned.length,
    unassignedCount: result.unassigned.length,
  };
}
