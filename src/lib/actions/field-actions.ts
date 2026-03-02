"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireClub } from "@/lib/auth-helpers";

const fieldSchema = z.object({
  name: z.string().min(1, "Name is required"),
  location: z.string().optional().default(""),
  city: z.string().optional().default(""),
  fieldType: z.enum(["soccer_turf", "grass", "gravel", "school_gym", "box"]),
  fieldSize: z.enum(["full", "three_quarter", "half"]),
  floorType: z.string().optional().default(""),
  covered: z.boolean().optional().default(false),
  lighted: z.boolean().optional().default(false),
  amenities: z.string().optional().default("[]"),
  imageUrl: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

type FieldInput = z.infer<typeof fieldSchema>;

export async function createField(data: FieldInput) {
  const { clubId } = await requireClub();
  const parsed = fieldSchema.parse(data);

  const field = await prisma.field.create({
    data: {
      clubId,
      name: parsed.name,
      location: parsed.location || "",
      city: parsed.city || "",
      fieldType: parsed.fieldType,
      fieldSize: parsed.fieldSize,
      floorType: parsed.floorType || "",
      covered: parsed.covered || false,
      lighted: parsed.lighted || false,
      amenities: parsed.amenities || "[]",
      imageUrl: parsed.imageUrl || "",
      notes: parsed.notes || "",
    },
  });

  revalidatePath("/fields");
  redirect(`/fields/${field.id}`);
}

export async function updateField(id: string, data: FieldInput) {
  const { clubId } = await requireClub();
  const parsed = fieldSchema.parse(data);

  // Verify field belongs to club
  const field = await prisma.field.findFirst({ where: { id, clubId } });
  if (!field) throw new Error("Field not found");

  await prisma.field.update({
    where: { id },
    data: {
      name: parsed.name,
      location: parsed.location || "",
      city: parsed.city || "",
      fieldType: parsed.fieldType,
      fieldSize: parsed.fieldSize,
      floorType: parsed.floorType || "",
      covered: parsed.covered || false,
      lighted: parsed.lighted || false,
      amenities: parsed.amenities || "[]",
      imageUrl: parsed.imageUrl || "",
      notes: parsed.notes || "",
    },
  });

  revalidatePath("/fields");
  redirect(`/fields/${id}`);
}

export async function deleteField(id: string) {
  const { clubId } = await requireClub();
  const field = await prisma.field.findFirst({ where: { id, clubId } });
  if (!field) throw new Error("Field not found");

  await prisma.field.delete({ where: { id } });
  revalidatePath("/fields");
  redirect("/fields");
}
