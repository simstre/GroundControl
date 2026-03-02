import { scoreAllotmentsForGame, type Suggestion } from "@/lib/assignment-engine";
import { computeZonesWithIds } from "@/lib/zone-presets";

interface GameForAutoAssign {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  gameType: string;
  requiredFieldType: string;
  requiredFieldSize: string;
  requiresCovered: boolean;
  requiresLighted: boolean;
  priority: number;
  homeTeamCoach: string;
  awayTeamCoach: string;
}

interface AllotmentForAutoAssign {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  field: {
    id: string;
    name: string;
    fieldType: string;
    fieldSize: string;
    covered: boolean;
    lighted: boolean;
  };
  assignments: {
    id: string;
    gameId: string;
    zonePreset: string;
    assignedZones: string;
    game: { startTime: string; endTime: string };
  }[];
}

export interface AutoAssignConfig {
  dateRange: { from: string; to: string };
  priorityOrder: string[];
  defaultZonePreset: string;
  respectFieldTypeMatch: boolean;
  respectFieldSizeMatch: boolean;
}

export interface AutoAssignResult {
  assigned: {
    gameId: string;
    allotmentId: string;
    zonePreset: string;
    assignedZones: string[];
    score: number;
    fieldName: string;
  }[];
  unassigned: { gameId: string; reason: string }[];
  conflicts: string[];
}

function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function timesOverlap(s1: string, e1: string, s2: string, e2: string): boolean {
  return timeToMin(s1) < timeToMin(e2) && timeToMin(s2) < timeToMin(e1);
}

export function runAutoAssign(
  games: GameForAutoAssign[],
  allotments: AllotmentForAutoAssign[],
  config: AutoAssignConfig
): AutoAssignResult {
  const result: AutoAssignResult = {
    assigned: [],
    unassigned: [],
    conflicts: [],
  };

  // Filter games to date range
  const filteredGames = games.filter(
    (g) => g.date >= config.dateRange.from && g.date <= config.dateRange.to
  );

  // Sort games by priority field (descending), then by game type priority order, then by date/time
  const priorityMap = new Map(config.priorityOrder.map((type, idx) => [type, idx]));
  const sortedGames = [...filteredGames].sort((a, b) => {
    // First: game priority field (higher = first)
    if (a.priority !== b.priority) return b.priority - a.priority;
    // Then: game type priority order
    const pa = priorityMap.get(a.gameType) ?? 999;
    const pb = priorityMap.get(b.gameType) ?? 999;
    if (pa !== pb) return pa - pb;
    // Then by date and time
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });

  // Track zone usage per allotment: Map<allotmentId, Set<zoneLabel>>
  const usedZones = new Map<string, Set<string>>();

  // Initialize with existing assignments
  for (const allotment of allotments) {
    for (const assignment of allotment.assignments) {
      const zones: string[] = JSON.parse(assignment.assignedZones || "[]");
      const key = `${allotment.id}:${assignment.game.startTime}-${assignment.game.endTime}`;
      if (!usedZones.has(key)) usedZones.set(key, new Set());
      for (const z of zones) usedZones.get(key)!.add(z);
    }
  }

  // Track which fields each coach is already using per date: Map<"coachName:date", Set<fieldId>>
  const coachFieldMap = new Map<string, Set<string>>();

  for (const game of sortedGames) {
    const suggestions = scoreAllotmentsForGame(game, allotments);

    // Apply coach proximity bonus: +25 if same coach already assigned to this field on same date
    const coaches = [game.homeTeamCoach, game.awayTeamCoach].filter(Boolean);
    for (const suggestion of suggestions) {
      for (const coach of coaches) {
        const key = `${coach}:${suggestion.date}`;
        const fields = coachFieldMap.get(key);
        if (fields && fields.has(suggestion.fieldId)) {
          suggestion.score += 25;
          suggestion.reasons.push("Coach proximity bonus");
          break; // Only apply once per suggestion
        }
      }
    }

    // Re-sort suggestions after applying bonuses
    suggestions.sort((a, b) => b.score - a.score);

    if (suggestions.length === 0) {
      result.unassigned.push({
        gameId: game.id,
        reason: "No compatible allotments found",
      });
      continue;
    }

    let assigned = false;

    for (const suggestion of suggestions) {
      const preset = config.defaultZonePreset;
      const zones = computeZonesWithIds(preset);
      const zoneLabels = zones.map((z) => z.label);

      // Check if zones are available for this time slot
      const allotment = allotments.find((a) => a.id === suggestion.allotmentId);
      if (!allotment) continue;

      // Check all existing assignments + our new ones that overlap in time
      let hasConflict = false;

      // Check against existing assignments on this allotment
      const existingAssignments = allotment.assignments.filter((a) =>
        timesOverlap(game.startTime, game.endTime, a.game.startTime, a.game.endTime)
      );

      // Check against assignments we've already made in this run
      const newAssignmentsOnAllotment = result.assigned.filter(
        (a) => a.allotmentId === suggestion.allotmentId
      );

      // For existing assignments, check zone overlap
      for (const existing of existingAssignments) {
        const existingZones: string[] = JSON.parse(existing.assignedZones || "[]");
        if (existing.zonePreset === preset) {
          const overlap = zoneLabels.some((z) => existingZones.includes(z));
          if (overlap) {
            hasConflict = true;
            break;
          }
        } else {
          // Different presets — potential conflict if both are "full"
          if (preset === "full" || existing.zonePreset === "full") {
            hasConflict = true;
            break;
          }
        }
      }

      if (hasConflict) continue;

      // Check against our newly assigned games on this allotment
      for (const newAssign of newAssignmentsOnAllotment) {
        // Find the game for this assignment
        const newGame = sortedGames.find((g) => g.id === newAssign.gameId);
        if (!newGame) continue;
        if (!timesOverlap(game.startTime, game.endTime, newGame.startTime, newGame.endTime)) continue;

        if (newAssign.zonePreset === preset) {
          const overlap = zoneLabels.some((z) => newAssign.assignedZones.includes(z));
          if (overlap) {
            hasConflict = true;
            break;
          }
        } else {
          if (preset === "full" || newAssign.zonePreset === "full") {
            hasConflict = true;
            break;
          }
        }
      }

      if (hasConflict) continue;

      result.assigned.push({
        gameId: game.id,
        allotmentId: suggestion.allotmentId,
        zonePreset: preset,
        assignedZones: zoneLabels,
        score: suggestion.score,
        fieldName: suggestion.fieldName,
      });

      // Update coach-field map for proximity tracking
      for (const coach of coaches) {
        const key = `${coach}:${game.date}`;
        if (!coachFieldMap.has(key)) coachFieldMap.set(key, new Set());
        coachFieldMap.get(key)!.add(suggestion.fieldId);
      }

      assigned = true;
      break;
    }

    if (!assigned) {
      result.unassigned.push({
        gameId: game.id,
        reason: "All compatible allotments have zone conflicts",
      });
    }
  }

  return result;
}
