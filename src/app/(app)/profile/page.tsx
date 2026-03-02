import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { ProfileForm } from "@/components/profile/profile-form";
import { getActiveClubMembership } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      hashedPassword: true,
      createdAt: true,
    },
  });

  if (!user) redirect("/login");

  const clubCtx = await getActiveClubMembership();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Profile</h1>
      <ProfileForm
        user={{
          name: user.name,
          email: user.email,
          role: clubCtx?.roleName ?? "member",
          image: user.image,
          hasPassword: !!user.hashedPassword,
          createdAt: user.createdAt.toISOString(),
        }}
      />
    </div>
  );
}
