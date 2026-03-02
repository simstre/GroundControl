-- Add isTestData column to Field, FieldAllotment, Team, Game
ALTER TABLE "Field" ADD COLUMN "isTestData" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "FieldAllotment" ADD COLUMN "isTestData" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Team" ADD COLUMN "isTestData" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Game" ADD COLUMN "isTestData" BOOLEAN NOT NULL DEFAULT false;
