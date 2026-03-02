import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wand2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";
import { AssignmentBoard } from "@/components/assignments/assignment-board";

export const dynamic = "force-dynamic";

export default async function AssignmentsPage() {
  const { clubId } = await requireClub();
  const club = await prisma.club.findUniqueOrThrow({ where: { id: clubId }, select: { name: true } });

  const [unassignedGames, fields, allotments] = await Promise.all([
    prisma.game.findMany({
      where: {
        clubId,
        assignment: { is: null },
        OR: [
          { leagueSourceId: null },
          { homeTeam: { name: { startsWith: club.name } } },
        ],
      },
      include: { homeTeam: true, awayTeam: true },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    }),
    prisma.field.findMany({
      where: { clubId },
      orderBy: { name: "asc" },
    }),
    prisma.fieldAllotment.findMany({
      where: { clubId },
      include: {
        field: true,
        assignments: { include: { game: { include: { homeTeam: true, awayTeam: true } } } },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Assignment Board</h1>
        <Link href="/assignments/auto">
          <Button>
            <Wand2 className="mr-2 h-4 w-4" />
            Auto Assign
          </Button>
        </Link>
      </div>
      <AssignmentBoard
        unassignedGames={unassignedGames}
        fields={fields}
        allotments={allotments}
      />
    </div>
  );
}
