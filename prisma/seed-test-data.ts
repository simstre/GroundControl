import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

const CLUB_ID = "cmm74rg2y001108j2egamrhm8"; // Burnaby FC

const FIELDS = [
  { name: "Burnaby Lake West #1", location: "Burnaby Lake Sports Complex", city: "Burnaby", fieldType: "grass", fieldSize: "full", lighted: true, covered: false },
  { name: "Burnaby Lake West #2", location: "Burnaby Lake Sports Complex", city: "Burnaby", fieldType: "grass", fieldSize: "full", lighted: true, covered: false },
  { name: "Burnaby Lake East", location: "Burnaby Lake Sports Complex", city: "Burnaby", fieldType: "grass", fieldSize: "full", lighted: false, covered: false },
  { name: "Swangard Stadium", location: "Central Park", city: "Burnaby", fieldType: "soccer_turf", fieldSize: "full", lighted: true, covered: false },
  { name: "Central Park Turf", location: "Central Park", city: "Burnaby", fieldType: "soccer_turf", fieldSize: "full", lighted: true, covered: false },
  { name: "Confederation Park #1", location: "Confederation Park", city: "Burnaby", fieldType: "grass", fieldSize: "full", lighted: false, covered: false },
  { name: "Confederation Park #2", location: "Confederation Park", city: "Burnaby", fieldType: "grass", fieldSize: "three_quarter", lighted: false, covered: false },
  { name: "Kensington Park", location: "Kensington Park", city: "Burnaby", fieldType: "grass", fieldSize: "full", lighted: true, covered: false },
  { name: "Byrne Creek Turf", location: "Byrne Creek Community School", city: "Burnaby", fieldType: "soccer_turf", fieldSize: "three_quarter", lighted: true, covered: false },
  { name: "Edmonds Gym", location: "Edmonds Community Centre", city: "Burnaby", fieldType: "school_gym", fieldSize: "half", lighted: true, covered: true },
];

const TEAMS = [
  { name: "Burnaby FC U10 Boys Blue", division: "Metro", ageBracket: "U10", gender: "boys", coachName: "Mike Chen", leagueType: "BCCSL" },
  { name: "Burnaby FC U10 Boys Red", division: "Div 1", ageBracket: "U10", gender: "boys", coachName: "Mike Chen", leagueType: "BCCSL" },
  { name: "Burnaby FC U12 Boys", division: "Metro", ageBracket: "U12", gender: "boys", coachName: "James Park", leagueType: "BCCSL" },
  { name: "Burnaby FC U14 Boys", division: "BCSPL", ageBracket: "U14", gender: "boys", coachName: "David Kim", leagueType: "BCSPL" },
  { name: "Burnaby FC U16 Boys", division: "BCSPL", ageBracket: "U16", gender: "boys", coachName: "David Kim", leagueType: "BCSPL" },
  { name: "Burnaby FC U10 Girls", division: "Div 1", ageBracket: "U10", gender: "girls", coachName: "Sarah Lee", leagueType: "BCCSL" },
  { name: "Burnaby FC U12 Girls", division: "Metro", ageBracket: "U12", gender: "girls", coachName: "Sarah Lee", leagueType: "BCCSL" },
  { name: "Burnaby FC U14 Girls", division: "BCSPL", ageBracket: "U14", gender: "girls", coachName: "Lisa Wang", leagueType: "BCSPL" },
];

// Generate dates: March 1 - April 12, 2026 (Saturdays and Sundays + some weekday evenings)
function generateDates(): string[] {
  const dates: string[] = [];
  const start = new Date(2026, 2, 1); // March 1
  const end = new Date(2026, 3, 12); // April 12
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const day = d.getDay();
    // Weekends: always. Weekdays: Tue, Thu only
    if (day === 0 || day === 6 || day === 2 || day === 4) {
      dates.push(d.toISOString().split("T")[0]);
    }
  }
  return dates;
}

// Time slots for allotments
const WEEKEND_SLOTS = [
  { start: "08:00", end: "10:00" },
  { start: "10:00", end: "12:00" },
  { start: "12:00", end: "14:00" },
  { start: "14:00", end: "16:00" },
  { start: "16:00", end: "18:00" },
];

const WEEKDAY_SLOTS = [
  { start: "17:00", end: "19:00" },
  { start: "19:00", end: "21:00" },
];

async function main() {
  console.log("Creating fields...");
  const fieldIds: string[] = [];
  for (const f of FIELDS) {
    const field = await prisma.field.create({
      data: { clubId: CLUB_ID, isTestData: true, ...f },
    });
    fieldIds.push(field.id);
    console.log(`  Field: ${f.name} (${field.id})`);
  }

  console.log("\nCreating field allotments...");
  const dates = generateDates();
  let allotmentCount = 0;
  for (const date of dates) {
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const slots = isWeekend ? WEEKEND_SLOTS : WEEKDAY_SLOTS;

    for (let fi = 0; fi < fieldIds.length; fi++) {
      const fieldId = fieldIds[fi];
      // Not all fields available every day — skip some randomly but deterministically
      if ((fi + dayOfWeek) % 3 === 0 && !isWeekend) continue;
      // Indoor gym only on weekday evenings
      if (fi === FIELDS.length - 1 && isWeekend) continue;

      for (const slot of slots) {
        const duration = (parseInt(slot.end) - parseInt(slot.start)) * 60;
        await prisma.fieldAllotment.create({
          data: {
            clubId: CLUB_ID,
            fieldId,
            date,
            startTime: slot.start,
            endTime: slot.end,
            durationMin: duration,
            isTestData: true,
            source: "seed-data",
            importBatch: "seed_2026",
          },
        });
        allotmentCount++;
      }
    }
  }
  console.log(`  Created ${allotmentCount} allotments across ${dates.length} dates`);

  console.log("\nCreating teams...");
  const teamMap = new Map<string, string>();
  for (const t of TEAMS) {
    const team = await prisma.team.create({
      data: { clubId: CLUB_ID, isTestData: true, ...t },
    });
    teamMap.set(t.name, team.id);
    console.log(`  Team: ${t.name} (coach: ${t.coachName || "n/a"})`);
  }

  // Generate weekday practice sessions
  console.log("\nCreating practice schedules...");
  const burnabyTeams = TEAMS;
  const weekdayDates = dates.filter((d) => {
    const day = new Date(d).getDay();
    return day !== 0 && day !== 6;
  });

  let practiceCount = 0;
  for (let wi = 0; wi < Math.min(weekdayDates.length, 12); wi++) {
    const date = weekdayDates[wi];
    const bt = burnabyTeams[wi % burnabyTeams.length];
    const homeId = teamMap.get(bt.name)!;

    await prisma.game.create({
      data: {
        clubId: CLUB_ID,
        title: `${bt.name} Practice`,
        homeTeamId: homeId,
        date,
        startTime: "18:00",
        endTime: "19:30",
        durationMin: 90,
        gameType: "practice",
        requiredFieldType: "",
        requiredFieldSize: "",
        priority: 0,
        isTestData: true,
        source: "seed-data",
        importBatch: "seed_2026",
      },
    });
    practiceCount++;
  }

  console.log(`  Created ${practiceCount} practice sessions`);

  // Summary
  const totalFields = await prisma.field.count({ where: { clubId: CLUB_ID } });
  const totalAllotments = await prisma.fieldAllotment.count({ where: { clubId: CLUB_ID } });
  const totalTeams = await prisma.team.count({ where: { clubId: CLUB_ID } });
  const totalGames = await prisma.game.count({ where: { clubId: CLUB_ID } });

  console.log("\n--- Summary ---");
  console.log(`Fields: ${totalFields}`);
  console.log(`Allotments: ${totalAllotments}`);
  console.log(`Teams: ${totalTeams}`);
  console.log(`Practices: ${totalGames}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
