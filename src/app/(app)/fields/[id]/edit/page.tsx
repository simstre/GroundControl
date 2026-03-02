import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";
import { FieldForm } from "@/components/fields/field-form";

export const dynamic = "force-dynamic";

export default async function EditFieldPage({ params }: { params: Promise<{ id: string }> }) {
  const { clubId } = await requireClub();
  const { id } = await params;
  const field = await prisma.field.findFirst({
    where: { id, clubId },
  });

  if (!field) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Edit Field</h1>
      <FieldForm field={field} />
    </div>
  );
}
