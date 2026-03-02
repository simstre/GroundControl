"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { createGame } from "@/lib/actions/game-actions";

interface Team {
  id: string;
  name: string;
}

const gameTypes = [
  { value: "match", label: "Match", needsBothTeams: true },
  { value: "practice", label: "Practice", needsBothTeams: false },
  { value: "event", label: "Event", needsBothTeams: false },
  { value: "tournament", label: "Tournament", needsBothTeams: true },
];

export function GameForm({ teams }: { teams: Team[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [homeTeamId, setHomeTeamId] = useState("");
  const [awayTeamId, setAwayTeamId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [gameType, setGameType] = useState("match");
  const [requiredFieldType, setRequiredFieldType] = useState("");
  const [requiredFieldSize, setRequiredFieldSize] = useState("");
  const [requiresCovered, setRequiresCovered] = useState(false);
  const [requiresLighted, setRequiresLighted] = useState(false);

  const typeConfig = gameTypes.find((t) => t.value === gameType) || gameTypes[0];
  const needsBothTeams = typeConfig.needsBothTeams;
  const needsAnyTeam = gameType !== "event";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (needsBothTeams && (!homeTeamId || !awayTeamId)) {
      setError("Please select both teams for a match");
      return;
    }
    if (needsAnyTeam && !homeTeamId) {
      setError("Please select a team");
      return;
    }
    if (!needsAnyTeam && !title) {
      setError("Please enter a title for the event");
      return;
    }
    setLoading(true);
    setError("");

    try {
      await createGame({
        title,
        homeTeamId,
        awayTeamId,
        date,
        startTime,
        endTime,
        gameType,
        requiredFieldType,
        requiredFieldSize,
        requiresCovered,
        requiresLighted,
      });
    } catch (err: any) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setError(err.message || "Failed to create game");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Game Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
          )}

          <div className="space-y-2">
            <Label>Type</Label>
            <select
              value={gameType}
              onChange={(e) => {
                setGameType(e.target.value);
                if (e.target.value === "event") {
                  setHomeTeamId("");
                  setAwayTeamId("");
                }
                if (e.target.value === "practice") {
                  setAwayTeamId("");
                }
              }}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {gameTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {gameType === "event" && (
            <div className="space-y-2">
              <Label>Event Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Field Day, Tryouts" required />
            </div>
          )}

          {gameType === "practice" && (
            <div className="space-y-2">
              <Label>Title (optional)</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. U12 Training Session" />
            </div>
          )}

          {teams.length === 0 && needsAnyTeam && (
            <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
              No teams found. Import a game schedule first to auto-create teams.
            </div>
          )}

          {needsAnyTeam && (
            <div className={`grid gap-4 ${needsBothTeams ? "grid-cols-2" : "grid-cols-1"}`}>
              <div className="space-y-2">
                <Label>{needsBothTeams ? "Home Team" : "Team"}</Label>
                <select
                  value={homeTeamId}
                  onChange={(e) => setHomeTeamId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required={needsAnyTeam}
                >
                  <option value="">Select team</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              {needsBothTeams && (
                <div className="space-y-2">
                  <Label>Away Team</Label>
                  <select
                    value={awayTeamId}
                    onChange={(e) => setAwayTeamId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  >
                    <option value="">Select team</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Start Time</Label>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>End Time</Label>
              <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Required Field Type</Label>
              <select
                value={requiredFieldType}
                onChange={(e) => setRequiredFieldType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Any</option>
                <option value="soccer_turf">Soccer Turf</option>
                <option value="grass">Grass</option>
                <option value="gravel">Gravel</option>
                <option value="school_gym">School Gym</option>
                <option value="box">Box</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Required Size</Label>
              <select
                value={requiredFieldSize}
                onChange={(e) => setRequiredFieldSize(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Any</option>
                <option value="full">Full</option>
                <option value="three_quarter">Three Quarter</option>
                <option value="half">Half</option>
              </select>
            </div>
          </div>

          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <Checkbox id="requiresCovered" checked={requiresCovered} onCheckedChange={(v) => setRequiresCovered(v === true)} />
              <Label htmlFor="requiresCovered">Requires Covered</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="requiresLighted" checked={requiresLighted} onCheckedChange={(v) => setRequiresLighted(v === true)} />
              <Label htmlFor="requiresLighted">Requires Lighted</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
