"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { acceptInvite } from "@/lib/actions/invite-actions";

export function AcceptInviteButton({ token }: { token: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { update } = useSession();

  const handleAccept = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await acceptInvite(token);
      await update({ activeClubId: result.clubId });
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to accept invite");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      <Button onClick={handleAccept} className="w-full" disabled={loading}>
        {loading ? "Joining..." : "Accept Invite"}
      </Button>
    </div>
  );
}
