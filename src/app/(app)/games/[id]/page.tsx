import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { gameDisplayLabel } from "@/lib/game-utils";

export const dynamic = "force-dynamic";

export default async function GameDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { clubId } = await requireClub();
  const { id } = await params;
  const game = await prisma.game.findFirst({
    where: { id, clubId },
    include: {
      homeTeam: true,
      awayTeam: true,
      assignment: {
        include: {
          allotment: { include: { field: true } },
        },
      },
    },
  });

  if (!game) notFound();

  const assignedZones: string[] = game.assignment
    ? JSON.parse(game.assignment.assignedZones || "[]")
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">
        {gameDisplayLabel(game)}
      </h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge>{game.gameType}</Badge>
              <Badge variant="outline">{game.date}</Badge>
              <Badge variant="outline">{game.startTime} - {game.endTime}</Badge>
            </div>
            {game.title && (
              <p className="text-sm"><span className="font-medium">Title:</span> {game.title}</p>
            )}
            {game.homeTeam && (
              <p className="text-sm"><span className="font-medium">Home:</span> {game.homeTeam.name}</p>
            )}
            {game.awayTeam && (
              <p className="text-sm"><span className="font-medium">Away:</span> {game.awayTeam.name}</p>
            )}
            {game.requiredFieldType && (
              <p className="text-sm"><span className="font-medium">Required field:</span> {game.requiredFieldType}</p>
            )}
            {game.requiredFieldSize && (
              <p className="text-sm"><span className="font-medium">Required size:</span> {game.requiredFieldSize}</p>
            )}
            {game.requiresCovered && <Badge variant="secondary">Requires covered</Badge>}
            {game.requiresLighted && <Badge variant="secondary">Requires lighted</Badge>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            {game.assignment ? (
              <div className="space-y-2">
                <p className="font-medium">{game.assignment.allotment.field.name}</p>
                <Badge>{game.assignment.status}</Badge>
                {assignedZones.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {assignedZones.map((label) => (
                      <Badge key={label} variant="outline">{label}</Badge>
                    ))}
                  </div>
                )}
                {game.assignment.zonePreset && (
                  <p className="text-xs text-muted-foreground">
                    Preset: {game.assignment.zonePreset}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Not yet assigned to a field.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
