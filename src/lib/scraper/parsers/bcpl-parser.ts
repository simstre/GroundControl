import type { SiteParser, ScrapedGame, ParserConfig } from "../types";
import { epochToDateTimePacific } from "../utils/date-utils";

const AJAX_URL = "https://bcplsoccer.ca/wp-admin/admin-ajax.php";

// Known competition IDs
const COMPETITIONS: Record<string, number> = {
  men: 3993,
  boys: 3993,
  women: 6956,
  girls: 6956,
};

interface AjaxMatch {
  id: number;
  homeTeam: { id: number; name: string };
  awayTeam: { id: number; name: string };
  facility?: { name: string };
  dateTimeUTC: number;
  liveStatus: string;
  competition?: { name: string };
}

interface AjaxResponse {
  success: boolean;
  data: Record<string, unknown>;
}

/**
 * POST to the WordPress AJAX endpoint with aca_ajax_get_stored_data action.
 */
async function ajaxPost(
  args: Record<string, string>[]
): Promise<AjaxResponse> {
  const params = new URLSearchParams();
  params.set("action", "aca_ajax_get_stored_data");
  for (let i = 0; i < args.length; i++) {
    for (const [k, v] of Object.entries(args[i])) {
      params.set(`args[${i}][${k}]`, v);
    }
  }

  const res = await fetch(AJAX_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "FieldManager/1.0",
    },
    body: params.toString(),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`BCPL AJAX: HTTP ${res.status}`);
  }

  return res.json() as Promise<AjaxResponse>;
}

/**
 * Get available competition IDs and their seasons from the AJAX API.
 * Falls back to hardcoded IDs if the call fails.
 */
async function getCompetitionId(gender: string): Promise<number> {
  const key = gender.toLowerCase();
  return COMPETITIONS[key] || COMPETITIONS["men"];
}

/**
 * Get all dates that have games for a competition/season.
 */
async function getScheduleDates(
  competitionId: number,
  season: string
): Promise<string[]> {
  const resp = await ajaxPost([
    { key: "scheduleDates", type: "specific", competition: String(competitionId), season },
  ]);

  if (!resp.success || !resp.data) return [];

  // Response data has key "scheduleDates" containing {"YYYY-MM-DD": count, ...}
  const datesData = resp.data["scheduleDates"] as Record<string, number> | undefined;
  if (!datesData) return [];

  return Object.keys(datesData).sort();
}

/**
 * Get matches for a specific date.
 */
async function getMatchesForDate(
  competitionId: number,
  season: string,
  date: string
): Promise<AjaxMatch[]> {
  const resp = await ajaxPost([
    { key: "matches", type: "specific", competition: String(competitionId), season, date },
  ]);

  if (!resp.success || !resp.data) return [];

  const matchesData = resp.data["matches"];
  if (!Array.isArray(matchesData)) return [];

  return matchesData as AjaxMatch[];
}

export class BcplParser implements SiteParser {
  name = "League1BC";

  matches(url: string): boolean {
    return url.includes("bcplsoccer.ca") || url.includes("league1bc.ca");
  }

  async parse(_url: string, config: ParserConfig): Promise<ScrapedGame[]> {
    const gender = config.gender || "men";
    const competitionId = await getCompetitionId(gender);

    // Determine season — BCPL seasons are calendar years (e.g. "2025", "2026")
    const season = config.season || String(config.registrationYear || new Date().getFullYear());

    // Get all dates with scheduled games
    const dates = await getScheduleDates(competitionId, season);
    if (dates.length === 0) {
      throw new Error("League1BC: No schedule dates found for this competition/season");
    }

    const allGames: ScrapedGame[] = [];

    // Fetch matches for each date
    for (const date of dates) {
      const matches = await getMatchesForDate(competitionId, season, date);

      for (const match of matches) {
        // Skip cancelled/postponed
        if (
          match.liveStatus === "CANCELED" ||
          match.liveStatus === "POSTPONED"
        ) {
          continue;
        }

        const { date: gameDate, time } = epochToDateTimePacific(
          match.dateTimeUTC
        );

        // Default 90-minute games for League 1
        const [h, m] = time.split(":").map(Number);
        const endMin = h * 60 + m + 90;
        const endTime = `${Math.floor(endMin / 60)
          .toString()
          .padStart(2, "0")}:${(endMin % 60).toString().padStart(2, "0")}`;

        const genderLabel = gender.toLowerCase().startsWith("w") || gender.toLowerCase().startsWith("g")
          ? "women"
          : "men";

        allGames.push({
          date: gameDate,
          startTime: time,
          endTime,
          homeTeam: match.homeTeam.name,
          awayTeam: match.awayTeam.name,
          division: match.competition?.name || "League1 BC",
          ageBracket: "",
          gender: genderLabel,
          gameType: "match",
        });
      }
    }

    return allGames;
  }
}
