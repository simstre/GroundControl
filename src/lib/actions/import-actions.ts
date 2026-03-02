"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireClub } from "@/lib/auth-helpers";

interface ImportAllotmentRow {
  fieldName: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMin?: string;
}

interface ImportGameRow {
  title?: string;
  homeTeam?: string;
  awayTeam?: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMin?: string;
  gameType?: string;
  requiredFieldType?: string;
  requiredFieldSize?: string;
}

export async function importFieldAllotments(rows: ImportAllotmentRow[], fileName: string, fileType: string) {
  const { clubId } = await requireClub();
  const importBatch = `allot_${Date.now()}`;
  let recordCount = 0;
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    try {
      if (!row.fieldName || !row.date || !row.startTime) {
        errors.push(`Row ${i + 1}: Missing required fields (fieldName, date, startTime)`);
        continue;
      }

      // Find or create field within the club
      let field = await prisma.field.findFirst({
        where: { name: { equals: row.fieldName }, clubId },
      });

      if (!field) {
        field = await prisma.field.create({
          data: { name: row.fieldName, clubId },
        });
      }

      const date = normalizeDate(row.date);
      const startTime = normalizeTime(row.startTime);
      const endTime = row.endTime ? normalizeTime(row.endTime) : calculateEndTime(startTime, parseInt(row.durationMin || "60"));
      const durationMin = row.durationMin ? parseInt(row.durationMin) : timeDiffMinutes(startTime, endTime);

      await prisma.fieldAllotment.create({
        data: {
          clubId,
          fieldId: field.id,
          date,
          startTime,
          endTime,
          durationMin,
          source: fileType === "url" ? `URL: ${fileName}` : fileName,
          importBatch,
        },
      });
      recordCount++;
    } catch (err: any) {
      errors.push(`Row ${i + 1}: ${err.message}`);
    }
  }

  await prisma.importLog.create({
    data: {
      clubId,
      fileName,
      fileType,
      importType: "field_allotment",
      recordCount,
      errorCount: errors.length,
      errors: JSON.stringify(errors),
      importBatch,
    },
  });

  revalidatePath("/fields");
  revalidatePath("/assignments");
  return { recordCount, errorCount: errors.length, errors, importBatch };
}

export async function importGameSchedule(rows: ImportGameRow[], fileName: string, fileType: string) {
  const { clubId } = await requireClub();
  const importBatch = `game_${Date.now()}`;
  let recordCount = 0;
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    try {
      if (!row.date || !row.startTime) {
        errors.push(`Row ${i + 1}: Missing required fields (date, startTime)`);
        continue;
      }

      const homeTeam = row.homeTeam ? await findOrCreateTeam(row.homeTeam, clubId) : null;
      const awayTeam = row.awayTeam ? await findOrCreateTeam(row.awayTeam, clubId) : null;

      const date = normalizeDate(row.date);
      const startTime = normalizeTime(row.startTime);
      const endTime = row.endTime ? normalizeTime(row.endTime) : calculateEndTime(startTime, parseInt(row.durationMin || "60"));
      const durationMin = row.durationMin ? parseInt(row.durationMin) : timeDiffMinutes(startTime, endTime);

      await prisma.game.create({
        data: {
          clubId,
          title: row.title || "",
          homeTeamId: homeTeam?.id || null,
          awayTeamId: awayTeam?.id || null,
          date,
          startTime,
          endTime,
          durationMin,
          gameType: row.gameType || "match",
          requiredFieldType: row.requiredFieldType || "",
          requiredFieldSize: row.requiredFieldSize || "",
          source: fileType === "url" ? `URL: ${fileName}` : fileName,
          importBatch,
        },
      });
      recordCount++;
    } catch (err: any) {
      errors.push(`Row ${i + 1}: ${err.message}`);
    }
  }

  await prisma.importLog.create({
    data: {
      clubId,
      fileName,
      fileType,
      importType: "game_schedule",
      recordCount,
      errorCount: errors.length,
      errors: JSON.stringify(errors),
      importBatch,
    },
  });

  revalidatePath("/games");
  revalidatePath("/assignments");
  return { recordCount, errorCount: errors.length, errors, importBatch };
}

async function findOrCreateTeam(name: string, clubId: string) {
  let team = await prisma.team.findFirst({ where: { name, clubId } });
  if (!team) {
    team = await prisma.team.create({ data: { name, clubId } });
  }
  return team;
}

function normalizeDate(input: string): string {
  const d = new Date(input);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split("T")[0];
  }
  const parts = input.split(/[\/\-\.]/);
  if (parts.length === 3) {
    const [a, b, c] = parts;
    if (parseInt(a) > 12) return `${a}-${b.padStart(2, "0")}-${c.padStart(2, "0")}`;
    if (parseInt(c) > 31) return `${c}-${a.padStart(2, "0")}-${b.padStart(2, "0")}`;
  }
  return input;
}

function normalizeTime(input: string): string {
  const clean = input.trim().toUpperCase();
  const match = clean.match(/^(\d{1,2}):?(\d{2})?\s*(AM|PM)?$/);
  if (!match) return input;

  let hours = parseInt(match[1]);
  const mins = parseInt(match[2] || "0");
  const ampm = match[3];

  if (ampm === "PM" && hours < 12) hours += 12;
  if (ampm === "AM" && hours === 12) hours = 0;

  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
}

function calculateEndTime(startTime: string, durationMin: number): string {
  const [h, m] = startTime.split(":").map(Number);
  const totalMin = h * 60 + m + durationMin;
  return `${Math.floor(totalMin / 60).toString().padStart(2, "0")}:${(totalMin % 60).toString().padStart(2, "0")}`;
}

function timeDiffMinutes(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return (eh * 60 + em) - (sh * 60 + sm);
}
