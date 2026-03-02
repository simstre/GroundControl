import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requirePermission(PERMISSIONS.CLUBS_MANAGE);
  redirect("/settings/club-profile");
}
