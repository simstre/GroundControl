import { ImportWizard } from "@/components/import/import-wizard";

export const dynamic = "force-dynamic";

export default function ImportFieldsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Import Field Allotments</h1>
      <ImportWizard importType="field_allotment" />
    </div>
  );
}
