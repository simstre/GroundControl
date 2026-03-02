import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, MapPin } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";

const fieldTypeLabels: Record<string, string> = {
  soccer_turf: "Soccer Turf",
  grass: "Grass",
  gravel: "Gravel",
  school_gym: "School Gym",
};

const fieldTypeColors: Record<string, string> = {
  soccer_turf: "bg-emerald-600",
  grass: "bg-green-500",
  gravel: "bg-amber-600",
  school_gym: "bg-blue-500",
};

export const dynamic = "force-dynamic";

export default async function FieldsPage() {
  const { clubId } = await requireClub();

  const fields = await prisma.field.findMany({
    where: { clubId },
    include: { _count: { select: { allotments: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Fields</h1>
        <Link href="/fields/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Field
          </Button>
        </Link>
      </div>
      {fields.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <MapPin className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold">No fields yet</h3>
            <p className="text-muted-foreground">Create your first field to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {fields.map((field) => (
            <Link key={field.id} href={`/fields/${field.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{field.name}</CardTitle>
                    <div className={`h-3 w-3 rounded-full ${fieldTypeColors[field.fieldType] || "bg-gray-400"}`} />
                  </div>
                  {field.location && (
                    <p className="text-sm text-muted-foreground">{field.location}{field.city ? `, ${field.city}` : ""}</p>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{fieldTypeLabels[field.fieldType] || field.fieldType}</Badge>
                    <Badge variant="outline">{field.fieldSize}</Badge>
                    {field.covered && <Badge variant="outline">Covered</Badge>}
                    {field.lighted && <Badge variant="outline">Lighted</Badge>}
                  </div>
                  <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                    <span>{field._count.allotments} allotments</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
