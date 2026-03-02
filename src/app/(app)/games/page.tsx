import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, Upload, Calendar } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";
import { Card, CardContent } from "@/components/ui/card";
import { GamesTable } from "@/components/games/games-table";

export const dynamic = "force-dynamic";

export default async function GamesPage() {
  const { clubId } = await requireClub();
  const club = await prisma.club.findUniqueOrThrow({ where: { id: clubId }, select: { name: true } });

  const games = await prisma.game.findMany({
    where: {
      clubId,
      OR: [
        { leagueSourceId: null },
        { homeTeam: { name: { startsWith: club.name } } },
      ],
    },
    include: {
      homeTeam: true,
      awayTeam: true,
      assignment: { include: { allotment: { include: { field: true } } } },
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Games</h1>
        <div className="flex gap-2">
          <Link href="/games/import">
            <Button variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Import
            </Button>
          </Link>
          <Link href="/games/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Game
            </Button>
          </Link>
        </div>
      </div>
      {games.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Calendar className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold">No games yet</h3>
            <p className="text-muted-foreground">Import a schedule or create a game manually.</p>
          </CardContent>
        </Card>
      ) : (
        <GamesTable games={games} />
      )}
    </div>
  );
}
