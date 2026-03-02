-- CreateTable
CREATE TABLE "LeagueSource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clubId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortCode" TEXT NOT NULL DEFAULT '',
    "url" TEXT NOT NULL,
    "scrapeSelector" TEXT NOT NULL DEFAULT '',
    "scrapeConfig" TEXT NOT NULL DEFAULT '{}',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "cadenceMinutes" INTEGER NOT NULL DEFAULT 5,
    "lastScrapedAt" DATETIME,
    "lastGameCount" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LeagueSource_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "Club" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LeagueScrapeLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leagueSourceId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "gamesFound" INTEGER NOT NULL DEFAULT 0,
    "gamesCreated" INTEGER NOT NULL DEFAULT 0,
    "gamesUpdated" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT NOT NULL DEFAULT '',
    "durationMs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeagueScrapeLog_leagueSourceId_fkey" FOREIGN KEY ("leagueSourceId") REFERENCES "LeagueSource" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Game" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clubId" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "homeTeamId" TEXT,
    "awayTeamId" TEXT,
    "date" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "durationMin" INTEGER NOT NULL DEFAULT 0,
    "gameType" TEXT NOT NULL DEFAULT 'match',
    "requiredFieldType" TEXT NOT NULL DEFAULT '',
    "requiredFieldSize" TEXT NOT NULL DEFAULT '',
    "requiresCovered" BOOLEAN NOT NULL DEFAULT false,
    "requiresLighted" BOOLEAN NOT NULL DEFAULT false,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "leagueSourceId" TEXT,
    "source" TEXT NOT NULL DEFAULT '',
    "importBatch" TEXT NOT NULL DEFAULT '',
    "externalId" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Game_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "Club" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Game_homeTeamId_fkey" FOREIGN KEY ("homeTeamId") REFERENCES "Team" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Game_awayTeamId_fkey" FOREIGN KEY ("awayTeamId") REFERENCES "Team" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Game" ("awayTeamId", "clubId", "createdAt", "date", "durationMin", "endTime", "gameType", "homeTeamId", "id", "importBatch", "requiredFieldSize", "requiredFieldType", "requiresCovered", "requiresLighted", "source", "startTime", "title", "updatedAt") SELECT "awayTeamId", "clubId", "createdAt", "date", "durationMin", "endTime", "gameType", "homeTeamId", "id", "importBatch", "requiredFieldSize", "requiredFieldType", "requiresCovered", "requiresLighted", "source", "startTime", "title", "updatedAt" FROM "Game";
DROP TABLE "Game";
ALTER TABLE "new_Game" RENAME TO "Game";
CREATE INDEX "Game_clubId_idx" ON "Game"("clubId");
CREATE INDEX "Game_date_idx" ON "Game"("date");
CREATE INDEX "Game_homeTeamId_idx" ON "Game"("homeTeamId");
CREATE INDEX "Game_awayTeamId_idx" ON "Game"("awayTeamId");
CREATE INDEX "Game_importBatch_idx" ON "Game"("importBatch");
CREATE INDEX "Game_externalId_idx" ON "Game"("externalId");
CREATE TABLE "new_Team" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clubId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "division" TEXT NOT NULL DEFAULT '',
    "ageBracket" TEXT NOT NULL DEFAULT '',
    "gender" TEXT NOT NULL DEFAULT '',
    "clubName" TEXT NOT NULL DEFAULT '',
    "coachName" TEXT NOT NULL DEFAULT '',
    "leagueType" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Team_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "Club" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Team" ("ageBracket", "clubId", "clubName", "createdAt", "division", "gender", "id", "name", "updatedAt") SELECT "ageBracket", "clubId", "clubName", "createdAt", "division", "gender", "id", "name", "updatedAt" FROM "Team";
DROP TABLE "Team";
ALTER TABLE "new_Team" RENAME TO "Team";
CREATE INDEX "Team_clubId_idx" ON "Team"("clubId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "LeagueSource_clubId_idx" ON "LeagueSource"("clubId");

-- CreateIndex
CREATE INDEX "LeagueSource_active_idx" ON "LeagueSource"("active");

-- CreateIndex
CREATE INDEX "LeagueScrapeLog_leagueSourceId_idx" ON "LeagueScrapeLog"("leagueSourceId");

-- CreateIndex
CREATE INDEX "LeagueScrapeLog_createdAt_idx" ON "LeagueScrapeLog"("createdAt");
