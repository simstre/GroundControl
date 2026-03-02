import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { ClubProfileForm } from "@/components/settings/club-profile-form";

export const dynamic = "force-dynamic";

export default async function ClubProfilePage() {
  const ctx = await requirePermission(PERMISSIONS.CLUBS_MANAGE);

  const club = await prisma.club.findUnique({
    where: { id: ctx.clubId },
  });

  if (!club) throw new Error("Club not found");

  return (
    <ClubProfileForm
      club={{
        name: club.name,
        slug: club.slug,
        logoUrl: club.logoUrl,
      }}
    />
  );
}
