import { ImportWizard } from "@/components/import/import-wizard";

export const dynamic = "force-dynamic";

export default function ImportGamesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Import Game Schedule</h1>
      <ImportWizard importType="game_schedule" />
    </div>
  );
}
