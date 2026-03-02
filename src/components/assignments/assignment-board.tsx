"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, AlertTriangle, Calendar, MapPin } from "lucide-react";
import { FieldVisualization } from "@/components/fields/field-visualization";
import { scoreAllotmentsForGame, checkAssignmentConflicts, type Suggestion } from "@/lib/assignment-engine";
import { assignGame } from "@/lib/actions/assignment-actions";
import { ZONE_PRESET_OPTIONS, computeZonesWithIds, getZonePreset } from "@/lib/zone-presets";
import { gameDisplayLabel } from "@/lib/game-utils";
import { useRouter } from "next/navigation";

interface Team { id: string; name: string }

interface Field {
  id: string;
  name: string;
  fieldType: string;
  fieldSize: string;
  covered: boolean;
  lighted: boolean;
}

interface GameItem {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  gameType: string;
  requiredFieldType: string;
  requiredFieldSize: string;
  requiresCovered: boolean;
  requiresLighted: boolean;
  homeTeam: Team | null;
  awayTeam: Team | null;
}

interface AllotmentItem {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  field: Field;
  assignments: {
    id: string;
    gameId: string;
    zonePreset: string;
    assignedZones: string;
    game: { startTime: string; endTime: string; homeTeam: Team | null; awayTeam: Team | null };
  }[];
}

interface AssignmentBoardProps {
  unassignedGames: GameItem[];
  fields: Field[];
  allotments: AllotmentItem[];
}

export function AssignmentBoard({ unassignedGames, fields, allotments }: AssignmentBoardProps) {
  const router = useRouter();
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);
  const [selectedZoneLabels, setSelectedZoneLabels] = useState<string[]>([]);
  const [zonePreset, setZonePreset] = useState("full");
  const [dateFilter, setDateFilter] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [conflicts, setConflicts] = useState<string[]>([]);

  const filteredGames = useMemo(() => {
    if (!dateFilter) return unassignedGames;
    return unassignedGames.filter((g) => g.date === dateFilter);
  }, [unassignedGames, dateFilter]);

  const suggestions = useMemo(() => {
    if (!selectedGame) return [];
    return scoreAllotmentsForGame(selectedGame, allotments);
  }, [selectedGame, allotments]);

  const selectedField = useMemo(() => {
    if (!selectedSuggestion) return null;
    return fields.find((f) => f.id === selectedSuggestion.fieldId) || null;
  }, [selectedSuggestion, fields]);

  const computedZones = useMemo(() => {
    return computeZonesWithIds(zonePreset);
  }, [zonePreset]);

  const presetConfig = useMemo(() => {
    return getZonePreset(zonePreset);
  }, [zonePreset]);

  const handleSelectSuggestion = (suggestion: Suggestion) => {
    setSelectedSuggestion(suggestion);
    // Default to selecting all zones of the current preset
    setSelectedZoneLabels(computedZones.map((z) => z.label));
    setConflicts([]);
  };

  const handleZoneClick = (zone: { id: string; label: string }) => {
    setSelectedZoneLabels((prev) =>
      prev.includes(zone.label)
        ? prev.filter((l) => l !== zone.label)
        : [...prev, zone.label]
    );
  };

  const handlePresetChange = (preset: string) => {
    setZonePreset(preset);
    const zones = computeZonesWithIds(preset);
    setSelectedZoneLabels(zones.map((z) => z.label));
    setConflicts([]);

    // Check conflicts for new preset
    if (selectedSuggestion && selectedGame) {
      const allotment = allotments.find((a) => a.id === selectedSuggestion.allotmentId);
      if (allotment) {
        const newConflicts = checkAssignmentConflicts(
          allotment,
          selectedGame.startTime,
          selectedGame.endTime,
          preset,
          zones.map((z) => z.label)
        );
        setConflicts(newConflicts);
      }
    }
  };

  const handleAssign = async () => {
    if (!selectedGame || !selectedSuggestion || selectedZoneLabels.length === 0) return;
    setAssigning(true);
    try {
      const isPartial = selectedZoneLabels.length < computedZones.length;
      await assignGame(
        selectedGame.id,
        selectedSuggestion.allotmentId,
        zonePreset,
        selectedZoneLabels,
        isPartial
      );
      setSelectedGame(null);
      setSelectedSuggestion(null);
      setSelectedZoneLabels([]);
      setConflicts([]);
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setAssigning(false);
    }
  };

  const dates = [...new Set(unassignedGames.map((g) => g.date))].sort();

  return (
    <div className="grid gap-4 lg:grid-cols-3" style={{ minHeight: "600px" }}>
      {/* Panel 1: Unassigned Games */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Unassigned Games ({filteredGames.length})</CardTitle>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="mt-2 h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
          >
            <option value="">All dates</option>
            {dates.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px]">
            <div className="space-y-1 p-3">
              {filteredGames.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {unassignedGames.length === 0 ? "All games are assigned!" : "No games on this date."}
                </p>
              ) : (
                filteredGames.map((game) => (
                  <button
                    key={game.id}
                    onClick={() => {
                      setSelectedGame(game);
                      setSelectedSuggestion(null);
                      setSelectedZoneLabels([]);
                      setConflicts([]);
                    }}
                    className={`w-full rounded-md border p-3 text-left transition-colors ${
                      selectedGame?.id === game.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        {gameDisplayLabel(game)}
                      </span>
                      <Badge variant="outline" className="text-xs">{game.gameType}</Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {game.date} {game.startTime}-{game.endTime}
                    </div>
                    {game.requiredFieldType && (
                      <div className="mt-1 text-xs text-muted-foreground">
                        Requires: {game.requiredFieldType}
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Panel 2: Field Visualization + Zone Config */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {selectedField ? selectedField.name : "Select a suggestion"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {selectedField ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Zone Preset</label>
                <select
                  value={zonePreset}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                >
                  {ZONE_PRESET_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <FieldVisualization
                field={{ ...selectedField, gridColumns: presetConfig.gridCols, gridRows: presetConfig.gridRows }}
                zones={computedZones}
                selectedZoneIds={computedZones
                  .filter((z) => selectedZoneLabels.includes(z.label))
                  .map((z) => z.id)}
                onZoneClick={handleZoneClick}
              />
              <div className="text-sm text-muted-foreground">
                Click zones to select/deselect. Selected: {selectedZoneLabels.length}/{computedZones.length}
              </div>
              {conflicts.length > 0 && (
                <div className="rounded-md border border-amber-300 bg-amber-50 p-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-amber-800">
                    <AlertTriangle className="h-4 w-4" />
                    Zone Conflicts
                  </div>
                  <ul className="mt-1 space-y-1">
                    {conflicts.map((c, i) => (
                      <li key={i} className="text-xs text-amber-700">{c}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Button
                onClick={handleAssign}
                disabled={assigning || selectedZoneLabels.length === 0}
                className="w-full"
              >
                {assigning ? "Assigning..." : `Assign to ${selectedZoneLabels.length} Zone(s)`}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
              <MapPin className="mb-4 h-12 w-12" />
              <p className="text-sm">
                {selectedGame
                  ? "Select a suggestion from the right panel"
                  : "Select a game from the left panel"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Panel 3: Suggestions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            {selectedGame ? `Suggestions (${suggestions.length})` : "Suggestions"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px]">
            <div className="space-y-1 p-3">
              {!selectedGame ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Select a game to see field suggestions.
                </p>
              ) : suggestions.length === 0 ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <AlertTriangle className="mb-2 h-8 w-8 text-amber-500" />
                  <p className="text-sm font-medium">No compatible fields found</p>
                  <p className="text-xs text-muted-foreground">
                    Try adjusting game requirements or add more field allotments.
                  </p>
                </div>
              ) : (
                suggestions.map((s) => (
                  <button
                    key={s.allotmentId}
                    onClick={() => handleSelectSuggestion(s)}
                    className={`w-full rounded-md border p-3 text-left transition-colors ${
                      selectedSuggestion?.allotmentId === s.allotmentId
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{s.fieldName}</span>
                      <Badge variant="secondary" className="text-xs">
                        Score: {s.score}
                      </Badge>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {s.startTime} - {s.endTime}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {s.reasons.map((r, i) => (
                        <span key={i} className="inline-flex items-center rounded bg-muted px-1.5 py-0.5 text-xs">
                          <Check className="mr-0.5 h-3 w-3 text-green-500" />
                          {r}
                        </span>
                      ))}
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
