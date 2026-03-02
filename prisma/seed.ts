import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

const ALL_PERMISSIONS = [
  "clubs.manage",
  "members.manage",
  "roles.manage",
  "fields.manage",
  "games.manage",
  "assignments.manage",
  "billing.manage",
  "schedule.view",
  "import.manage",
];

async function main() {
  const hashedPassword = await bcrypt.hash("Admin123!", 10);

  // Create admin user
  const user = await prisma.user.upsert({
    where: { email: "admin@club.local" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@club.local",
      hashedPassword,
    },
  });

  // Create default club
  const club = await prisma.club.upsert({
    where: { slug: "default-club" },
    update: {},
    create: {
      name: "Default Club",
      slug: "default-club",
    },
  });

  // Create default roles
  const masterRole = await prisma.clubRole.upsert({
    where: { id: "seed-master-role" },
    update: { permissions: JSON.stringify(ALL_PERMISSIONS) },
    create: {
      id: "seed-master-role",
      clubId: club.id,
      name: "master",
      permissions: JSON.stringify(ALL_PERMISSIONS),
      isDefault: true,
    },
  });

  await prisma.clubRole.upsert({
    where: { id: "seed-scheduler-role" },
    update: {},
    create: {
      id: "seed-scheduler-role",
      clubId: club.id,
      name: "scheduler",
      permissions: JSON.stringify([
        "fields.manage",
        "games.manage",
        "assignments.manage",
        "schedule.view",
        "import.manage",
      ]),
      isDefault: true,
    },
  });

  await prisma.clubRole.upsert({
    where: { id: "seed-viewer-role" },
    update: {},
    create: {
      id: "seed-viewer-role",
      clubId: club.id,
      name: "viewer",
      permissions: JSON.stringify(["schedule.view"]),
      isDefault: true,
    },
  });

  // Create membership
  await prisma.clubMembership.upsert({
    where: { clubId_userId: { clubId: club.id, userId: user.id } },
    update: {},
    create: {
      clubId: club.id,
      userId: user.id,
      clubRoleId: masterRole.id,
      status: "active",
    },
  });

  // Set active club
  await prisma.user.update({
    where: { id: user.id },
    data: { activeClubId: club.id },
  });

  console.log("Seed completed: admin@club.local / Admin123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
