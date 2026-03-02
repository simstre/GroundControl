import { FieldForm } from "@/components/fields/field-form";

export const dynamic = "force-dynamic";

export default function NewFieldPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">New Field</h1>
      <FieldForm />
    </div>
  );
}
