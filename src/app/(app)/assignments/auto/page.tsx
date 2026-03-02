import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { AutoAssignWizard } from "@/components/assignments/auto-assign-wizard";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AutoAssignPage() {
  await requirePermission(PERMISSIONS.ASSIGNMENTS_MANAGE);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/assignments">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Auto-Assign</h1>
      </div>
      <AutoAssignWizard />
    </div>
  );
}
