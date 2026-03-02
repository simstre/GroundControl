"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, UserMinus, Copy, Check } from "lucide-react";
import {
  createInvite,
  updateMemberRole,
  suspendMember,
  removeMember,
} from "@/lib/actions/invite-actions";

interface Member {
  id: string;
  userId: string;
  status: string;
  user: { name: string; email: string };
  clubRole: { id: string; name: string };
}

interface Role {
  id: string;
  name: string;
}

interface MembersManagementProps {
  members: Member[];
  roles: Role[];
  currentUserId: string;
}

export function MembersManagement({
  members,
  roles,
  currentUserId,
}: MembersManagementProps) {
  const router = useRouter();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [roleId, setRoleId] = useState(roles[0]?.id || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInviteLink("");

    try {
      const result = await createInvite({ email, name, clubRoleId: roleId });
      const link = `${window.location.origin}/invite/${result.token}`;
      setInviteLink(link);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to create invite");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRoleChange = async (membershipId: string, newRoleId: string) => {
    try {
      await updateMemberRole(membershipId, newRoleId);
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSuspend = async (membershipId: string) => {
    try {
      await suspendMember(membershipId);
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemove = async (membershipId: string) => {
    if (!confirm("Remove this member from the club?")) return;
    try {
      await removeMember(membershipId);
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const roleBadgeVariant = (roleName: string) => {
    switch (roleName) {
      case "master":
        return "default" as const;
      case "scheduler":
        return "secondary" as const;
      default:
        return "outline" as const;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Members</CardTitle>
        <Dialog
          open={inviteOpen}
          onOpenChange={(open) => {
            setInviteOpen(open);
            if (!open) {
              setEmail("");
              setName("");
              setError("");
              setInviteLink("");
            }
          }}
        >
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite a Member</DialogTitle>
            </DialogHeader>
            {inviteLink ? (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Share this invite link with the new member:
                </p>
                <div className="flex items-center gap-2">
                  <Input value={inviteLink} readOnly className="text-xs" />
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setInviteLink("");
                    setEmail("");
                    setName("");
                  }}
                >
                  Invite Another
                </Button>
              </div>
            ) : (
              <form onSubmit={handleInvite} className="space-y-4">
                {error && (
                  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Name (optional)</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <select
                    value={roleId}
                    onChange={(e) => setRoleId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating invite..." : "Create Invite"}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Email</th>
                <th className="px-4 py-3 text-left font-medium">Role</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b">
                  <td className="px-4 py-3 font-medium">
                    {member.user.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {member.user.email}
                  </td>
                  <td className="px-4 py-3">
                    {member.userId === currentUserId ? (
                      <Badge variant={roleBadgeVariant(member.clubRole.name)}>
                        {member.clubRole.name}
                      </Badge>
                    ) : (
                      <select
                        value={member.clubRole.id}
                        onChange={(e) =>
                          handleRoleChange(member.id, e.target.value)
                        }
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        member.status === "active" ? "secondary" : "destructive"
                      }
                    >
                      {member.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {member.userId !== currentUserId && (
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSuspend(member.id)}
                        >
                          {member.status === "active" ? "Suspend" : "Activate"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemove(member.id)}
                        >
                          <UserMinus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
