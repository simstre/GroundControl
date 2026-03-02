"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { gameDisplayLabel } from "@/lib/game-utils";

interface GameWithRelations {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  gameType: string;
  homeTeam: { id: string; name: string } | null;
  awayTeam: { id: string; name: string } | null;
  assignment: {
    id: string;
    status: string;
    allotment: { field: { name: string } };
  } | null;
}

export function GamesTable({ games }: { games: GameWithRelations[] }) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered = games.filter((game) => {
    const label = gameDisplayLabel(game).toLowerCase();
    const matchesSearch =
      !search ||
      label.includes(search.toLowerCase()) ||
      game.date.includes(search);

    const matchesType = filterType === "all" || game.gameType === filterType;

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "assigned" && game.assignment) ||
      (filterStatus === "unassigned" && !game.assignment);

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search teams, titles, or dates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">All Types</option>
          <option value="match">Match</option>
          <option value="practice">Practice</option>
          <option value="event">Event</option>
          <option value="tournament">Tournament</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">All Status</option>
          <option value="assigned">Assigned</option>
          <option value="unassigned">Unassigned</option>
        </select>
      </div>

      <div className="rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-left font-medium">Time</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-left font-medium">Field</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((game) => (
              <tr key={game.id} className="border-b transition-colors hover:bg-muted/50">
                <td className="px-4 py-3">
                  <Link href={`/games/${game.id}`} className="font-medium hover:underline">
                    {game.date}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {game.startTime} - {game.endTime}
                </td>
                <td className="px-4 py-3 font-medium">{gameDisplayLabel(game)}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline">{game.gameType}</Badge>
                </td>
                <td className="px-4 py-3">
                  {game.assignment ? (
                    <span className="text-sm">{game.assignment.allotment.field.name}</span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {game.assignment ? (
                    <Badge variant={game.assignment.status === "confirmed" ? "default" : "secondary"}>
                      {game.assignment.status}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-amber-600 border-amber-300">
                      Unassigned
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No games found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Showing {filtered.length} of {games.length} games
      </p>
    </div>
  );
}
