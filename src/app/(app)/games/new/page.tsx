import { GameForm } from "@/components/games/game-form";
import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function NewGamePage() {
  const { clubId } = await requireClub();
  const teams = await prisma.team.findMany({
    where: { clubId },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">New Game</h1>
      <GameForm teams={teams} />
    </div>
  );
}
