import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FieldLogo } from "@/components/field-logo";
import { AcceptInviteButton } from "./accept-button";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const invite = await prisma.clubInvite.findUnique({
    where: { token },
    include: { club: true, clubRole: true },
  });

  if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <Card className="w-full max-w-sm">
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              This invite link is invalid or has expired.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const session = await auth();

  if (!session?.user) {
    // Not logged in — redirect to login with callback
    redirect(`/login?callbackUrl=/invite/${token}`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary">
            <FieldLogo className="h-6 w-6" />
          </div>
          <CardTitle>Join {invite.club.name}</CardTitle>
          <CardDescription>
            You&apos;ve been invited to join as <strong>{invite.clubRole.name}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AcceptInviteButton token={token} />
        </CardContent>
      </Card>
    </div>
  );
}
