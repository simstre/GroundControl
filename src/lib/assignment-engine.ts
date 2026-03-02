import { checkZoneLabelOverlap } from "@/lib/zone-presets";

interface GameForScoring {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  gameType: string;
  requiredFieldType: string;
  requiredFieldSize: string;
  requiresCovered: boolean;
  requiresLighted: boolean;
}

interface AllotmentForScoring {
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
    assignedZones: string; // JSON string array
    game: { startTime: string; endTime: string };
  }[];
}

export interface Suggestion {
  allotmentId: string;
  fieldName: string;
  date: string;
  startTime: string;
  endTime: string;
  score: number;
  reasons: string[];
  fieldId: string;
}

export function scoreAllotmentsForGame(
  game: GameForScoring,
  allotments: AllotmentForScoring[]
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  for (const allotment of allotments) {
    const reasons: string[] = [];
    let score = 0;

    // Hard constraint: date must match
    if (allotment.date !== game.date) continue;

    // Hard constraint: time must overlap
    if (!timesOverlap(game.startTime, game.endTime, allotment.startTime, allotment.endTime)) {
      continue;
    }

    // Hard constraint: field type must match (if specified)
    if (game.requiredFieldType && allotment.field.fieldType !== game.requiredFieldType) {
      continue;
    }

    // Hard constraint: covered requirement
    if (game.requiresCovered && !allotment.field.covered) continue;

    // Hard constraint: lighted requirement
    if (game.requiresLighted && !allotment.field.lighted) continue;

    // Soft: field type preference
    if (game.requiredFieldType && allotment.field.fieldType === game.requiredFieldType) {
      score += 20;
      reasons.push("Field type matches");
    } else if (!game.requiredFieldType) {
      score += 10;
    }

    // Soft: field size match
    if (game.requiredFieldSize) {
      if (allotment.field.fieldSize === game.requiredFieldSize) {
        score += 15;
        reasons.push("Size matches");
      } else {
        score += 5;
        reasons.push("Size differs");
      }
    } else {
      score += 10;
    }

    // Soft: time fit - penalize wasted time
    const gameMinutes = timeDiffMin(game.startTime, game.endTime);
    const allotMinutes = timeDiffMin(allotment.startTime, allotment.endTime);
    const wasteRatio = (allotMinutes - gameMinutes) / allotMinutes;
    if (wasteRatio <= 0.1) {
      score += 15;
      reasons.push("Perfect time fit");
    } else if (wasteRatio <= 0.3) {
      score += 10;
      reasons.push("Good time fit");
    } else {
      score += 5;
      reasons.push("Loose time fit");
    }

    // Check how many time-overlapping assignments exist on this allotment
    const overlappingAssignments = allotment.assignments.filter((a) =>
      timesOverlap(game.startTime, game.endTime, a.game.startTime, a.game.endTime)
    );

    if (overlappingAssignments.length === 0) {
      score += 10;
      reasons.push("Fully available");
    } else {
      score += 5;
      reasons.push(`${overlappingAssignments.length} existing assignment(s)`);
    }

    suggestions.push({
      allotmentId: allotment.id,
      fieldName: allotment.field.name,
      date: allotment.date,
      startTime: allotment.startTime,
      endTime: allotment.endTime,
      score,
      reasons,
      fieldId: allotment.field.id,
    });
  }

  return suggestions.sort((a, b) => b.score - a.score);
}

export function checkAssignmentConflicts(
  allotment: AllotmentForScoring,
  gameStartTime: string,
  gameEndTime: string,
  zonePreset: string,
  assignedZones: string[]
): string[] {
  const conflicts: string[] = [];

  for (const assignment of allotment.assignments) {
    if (!timesOverlap(gameStartTime, gameEndTime, assignment.game.startTime, assignment.game.endTime)) {
      continue;
    }

    const existingZones: string[] = JSON.parse(assignment.assignedZones || "[]");

    if (assignment.zonePreset === zonePreset) {
      // Same preset — check label overlap
      if (checkZoneLabelOverlap(assignedZones, existingZones)) {
        conflicts.push(`Zone conflict with game ${assignment.gameId} (overlapping zones)`);
      }
    } else {
      // Different presets — flag as potential conflict
      conflicts.push(`Potential conflict with game ${assignment.gameId} (different zone layouts)`);
    }
  }

  return conflicts;
}

function timesOverlap(s1: string, e1: string, s2: string, e2: string): boolean {
  const start1 = timeToMin(s1);
  const end1 = timeToMin(e1);
  const start2 = timeToMin(s2);
  const end2 = timeToMin(e2);
  return start1 < end2 && start2 < end1;
}

function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function timeDiffMin(start: string, end: string): number {
  return timeToMin(end) - timeToMin(start);
}
