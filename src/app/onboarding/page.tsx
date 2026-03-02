"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Building2, LogOut, UserPlus } from "lucide-react";
import { signOut } from "next-auth/react";
import { FieldLogo } from "@/components/field-logo";
import { createClub } from "@/lib/actions/club-actions";
import { acceptInvite } from "@/lib/actions/invite-actions";

export default function OnboardingPage() {
  const [mode, setMode] = useState<"choose" | "create" | "join">("choose");
  const [clubName, setClubName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { update } = useSession();

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await createClub({ name: clubName });
      await update({ activeClubId: result.clubId });
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "Failed to create club");
      setLoading(false);
    }
  };

  const handleJoinClub = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await acceptInvite(inviteCode);
      await update({ activeClubId: result.clubId });
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "Invalid or expired invite code");
      setLoading(false);
    }
  };

  if (mode === "choose") {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-muted/40">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center">
              <FieldLogo className="h-12 w-12" />
            </div>
            <h1 className="text-2xl font-bold">Welcome to GroundControl</h1>
            <p className="text-muted-foreground">
              Get started by creating a new club or joining an existing one.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-4 right-4 text-muted-foreground"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setMode("create")}
            >
              <CardContent className="flex flex-col items-center py-8 text-center">
                <Building2 className="mb-3 h-10 w-10 text-primary" />
                <h3 className="font-semibold">Create a Club</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Start a new organization and invite your team.
                </p>
              </CardContent>
            </Card>
            <Card
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setMode("join")}
            >
              <CardContent className="flex flex-col items-center py-8 text-center">
                <UserPlus className="mb-3 h-10 w-10 text-primary" />
                <h3 className="font-semibold">Join a Club</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter an invite code to join an existing club.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>
            {mode === "create" ? "Create a Club" : "Join a Club"}
          </CardTitle>
          <CardDescription>
            {mode === "create"
              ? "Set up your new club organization."
              : "Enter the invite code you received."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={mode === "create" ? handleCreateClub : handleJoinClub}
            className="space-y-4"
          >
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            {mode === "create" ? (
              <div className="space-y-2">
                <Label htmlFor="clubName">Club Name</Label>
                <Input
                  id="clubName"
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  placeholder="My Sports Club"
                  required
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="inviteCode">Invite Code</Label>
                <Input
                  id="inviteCode"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Paste your invite code"
                  required
                />
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? mode === "create"
                  ? "Creating..."
                  : "Joining..."
                : mode === "create"
                  ? "Create Club"
                  : "Join Club"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => {
                setMode("choose");
                setError("");
              }}
            >
              Back
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
