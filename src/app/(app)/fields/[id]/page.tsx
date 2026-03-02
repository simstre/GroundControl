import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pencil } from "lucide-react";

const fieldTypeLabels: Record<string, string> = {
  soccer_turf: "Soccer Turf",
  grass: "Grass",
  gravel: "Gravel",
  school_gym: "School Gym",
};

export const dynamic = "force-dynamic";

export default async function FieldDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { clubId } = await requireClub();
  const { id } = await params;
  const field = await prisma.field.findFirst({
    where: { id, clubId },
    include: { allotments: { orderBy: { date: "asc" }, take: 20 } },
  });

  if (!field) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{field.name}</h1>
          {field.location && (
            <p className="text-muted-foreground">{field.location}{field.city ? `, ${field.city}` : ""}</p>
          )}
        </div>
        <Link href={`/fields/${field.id}/edit`}>
          <Button variant="outline">
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge>{fieldTypeLabels[field.fieldType] || field.fieldType}</Badge>
            <Badge variant="outline">{field.fieldSize}</Badge>
            {field.covered && <Badge variant="secondary">Covered</Badge>}
            {field.lighted && <Badge variant="secondary">Lighted</Badge>}
          </div>
          {field.notes && <p className="text-sm text-muted-foreground">{field.notes}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Allotments</CardTitle>
        </CardHeader>
        <CardContent>
          {field.allotments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No allotments imported yet.</p>
          ) : (
            <div className="space-y-2">
              {field.allotments.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                  <span className="font-medium">{a.date}</span>
                  <span>{a.startTime} - {a.endTime}</span>
                  <span className="text-muted-foreground">{a.durationMin} min</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
