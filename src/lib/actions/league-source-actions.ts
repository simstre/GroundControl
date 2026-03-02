"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { scrapeLeagueSource } from "@/lib/scraper";

interface LeagueSourceInput {
  name: string;
  shortCode?: string;
  url: string;
  scrapeSelector?: string;
  scrapeConfig?: string;
  active?: boolean;
  cadenceMinutes?: number;
}

export async function getLeagueSources() {
  const ctx = await requirePermission(PERMISSIONS.IMPORT_MANAGE);

  const sources = await prisma.leagueSource.findMany({
    where: { clubId: ctx.clubId },
    include: {
      scrapeLogs: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return sources;
}

export async function createLeagueSource(data: LeagueSourceInput) {
  const ctx = await requirePermission(PERMISSIONS.IMPORT_MANAGE);

  if (!data.name || !data.url) {
    throw new Error("Name and URL are required");
  }

  const source = await prisma.leagueSource.create({
    data: {
      clubId: ctx.clubId,
      name: data.name,
      shortCode: data.shortCode || "",
      url: data.url,
      scrapeSelector: data.scrapeSelector || "",
      scrapeConfig: data.scrapeConfig || "{}",
      active: data.active ?? true,
      cadenceMinutes: data.cadenceMinutes ?? 5,
    },
  });

  revalidatePath("/settings/league-sources");
  return source;
}

export async function updateLeagueSource(
  id: string,
  data: Partial<LeagueSourceInput>
) {
  const ctx = await requirePermission(PERMISSIONS.IMPORT_MANAGE);

  const source = await prisma.leagueSource.findFirst({
    where: { id, clubId: ctx.clubId },
  });
  if (!source) throw new Error("League source not found");

  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.shortCode !== undefined) updateData.shortCode = data.shortCode;
  if (data.url !== undefined) updateData.url = data.url;
  if (data.scrapeSelector !== undefined)
    updateData.scrapeSelector = data.scrapeSelector;
  if (data.scrapeConfig !== undefined)
    updateData.scrapeConfig = data.scrapeConfig;
  if (data.active !== undefined) updateData.active = data.active;
  if (data.cadenceMinutes !== undefined)
    updateData.cadenceMinutes = data.cadenceMinutes;

  await prisma.leagueSource.update({
    where: { id },
    data: updateData,
  });

  revalidatePath("/settings/league-sources");
}

export async function deleteLeagueSource(id: string) {
  const ctx = await requirePermission(PERMISSIONS.IMPORT_MANAGE);

  const source = await prisma.leagueSource.findFirst({
    where: { id, clubId: ctx.clubId },
  });
  if (!source) throw new Error("League source not found");

  await prisma.leagueSource.delete({ where: { id } });

  revalidatePath("/settings/league-sources");
}

export async function triggerScrape(id: string) {
  const ctx = await requirePermission(PERMISSIONS.IMPORT_MANAGE);

  const source = await prisma.leagueSource.findFirst({
    where: { id, clubId: ctx.clubId },
  });
  if (!source) throw new Error("League source not found");

  const result = await scrapeLeagueSource({
    id: source.id,
    clubId: source.clubId,
    url: source.url,
    name: source.name,
    scrapeSelector: source.scrapeSelector,
    scrapeConfig: source.scrapeConfig,
  });

  revalidatePath("/settings/league-sources");
  revalidatePath("/games");
  return result;
}
