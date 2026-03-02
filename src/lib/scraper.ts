import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/db";
import { getParserForUrl } from "@/lib/scraper/parser-registry";
import type { ParserConfig } from "@/lib/scraper/types";

// Re-export for backwards compatibility
export type { ScrapedGame } from "@/lib/scraper/types";

const MAX_INPUT_CHARS = 30000;

interface ScrapeResult {
  gamesFound: number;
  gamesCreated: number;
  gamesUpdated: number;
  error: string;
  durationMs: number;
}

const SCRAPE_PROMPT = `You are a data extraction assistant specializing in sports league schedules. Extract game/match schedule data from the following webpage text.

Return a JSON array where each element has these exact keys:
- date: the game date in YYYY-MM-DD format (string)
- startTime: the start time in HH:mm 24-hour format (string)
- endTime: the end time in HH:mm 24-hour format (string, or empty string if not available)
- homeTeam: the home team name (string)
- awayTeam: the away team name (string)
- division: the division or league name (string, or empty string)
- ageBracket: the age group e.g. "U10", "U12", "Adult" (string, or empty string)
- gender: "boys", "girls", "men", "women", "coed", or empty string
- gameType: "match", "tournament", "friendly", "playoff", or "match" as default

Rules:
- ONLY extract actual game/match schedule entries with dates and times
- Normalize all dates to YYYY-MM-DD format
- Normalize all times to HH:mm 24-hour format
- If "vs" or "v" or "@" appears between two team names, extract them as homeTeam and awayTeam
- If a section header specifies a division, age bracket, or gender, apply it to all games in that section
- Ignore standings, rankings, statistics, news, and non-schedule content
- If no games can be found, return an empty array []
- Return ONLY the JSON array, no other text`;

function stripHtml(html: string): string {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#\d+;/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseJsonResponse(text: string): import("@/lib/scraper/types").ScrapedGame[] {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
  }

  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) throw new Error("Expected JSON array from AI response");

  return parsed.map((row: Record<string, unknown>) => ({
    date: String(row.date || ""),
    startTime: String(row.startTime || ""),
    endTime: String(row.endTime || ""),
    homeTeam: String(row.homeTeam || ""),
    awayTeam: String(row.awayTeam || ""),
    division: String(row.division || ""),
    ageBracket: String(row.ageBracket || ""),
    gender: String(row.gender || ""),
    gameType: String(row.gameType || "match"),
  }));
}

function generateExternalId(
  sourceId: string,
  date: string,
  startTime: string,
  homeTeam: string,
  awayTeam: string
): string {
  return `${sourceId}:${date}:${startTime}:${homeTeam}:${awayTeam}`
    .toLowerCase()
    .replace(/\s+/g, "");
}

function calculateEndTime(startTime: string, durationMin: number): string {
  const [h, m] = startTime.split(":").map(Number);
  const totalMin = h * 60 + m + durationMin;
  return `${Math.floor(totalMin / 60)
    .toString()
    .padStart(2, "0")}:${(totalMin % 60).toString().padStart(2, "0")}`;
}

function timeDiffMinutes(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : 60;
}

async function findOrCreateTeam(
  name: string,
  clubId: string,
  meta: { division?: string; ageBracket?: string; gender?: string }
) {
  let team = await prisma.team.findFirst({ where: { name, clubId } });
  if (!team) {
    team = await prisma.team.create({
      data: {
        name,
        clubId,
        division: meta.division || "",
        ageBracket: meta.ageBracket || "",
        gender: meta.gender || "",
        leagueType: "league",
      },
    });
  }
  return team;
}

/**
 * Try rule-based parsing for the given URL. Returns games array or null if
 * no parser matches or the parser fails/returns empty.
 */
async function tryRuleBasedParse(
  url: string,
  config: ParserConfig
): Promise<import("@/lib/scraper/types").ScrapedGame[] | null> {
  const parser = getParserForUrl(url);
  if (!parser) return null;

  try {
    const games = await parser.parse(url, config);
    if (games.length > 0) {
      console.log(
        `[scraper] ${parser.name} rule-based parser found ${games.length} games`
      );
      return games;
    }
    console.log(
      `[scraper] ${parser.name} rule-based parser returned 0 games, falling back to AI`
    );
    return null;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.log(
      `[scraper] ${parser.name} rule-based parser failed: ${msg}, falling back to AI`
    );
    return null;
  }
}

/**
 * AI-based scraping using Claude Haiku. This is the original approach,
 * now used as a fallback when rule-based parsing fails.
 */
async function scrapeWithAI(
  source: { url: string; name: string; scrapeSelector: string; scrapeConfig: string }
): Promise<import("@/lib/scraper/types").ScrapedGame[]> {
  const res = await fetch(source.url, {
    headers: { "User-Agent": "FieldManager/1.0" },
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch URL: ${res.status} ${res.statusText}`);
  }

  const html = await res.text();
  let text = stripHtml(html);

  if (text.length > MAX_INPUT_CHARS) {
    text = text.substring(0, MAX_INPUT_CHARS);
  }

  if (!text.trim()) {
    throw new Error("No text content found on page");
  }

  let configHint = "";
  try {
    const config = JSON.parse(source.scrapeConfig);
    const hints: string[] = [];
    if (config.gender) hints.push(`Gender: ${config.gender}`);
    if (config.ageBracket) hints.push(`Age bracket: ${config.ageBracket}`);
    if (config.division) hints.push(`Division: ${config.division}`);
    if (hints.length > 0) {
      configHint = `\n\nAdditional context about this league source:\n${hints.join("\n")}`;
    }
  } catch {
    // ignore invalid config
  }

  let selectorHint = "";
  if (source.scrapeSelector) {
    selectorHint = `\n\nFocus especially on content that would be in elements matching: ${source.scrapeSelector}`;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const client = new Anthropic({ apiKey });
  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    system: SCRAPE_PROMPT + configHint + selectorHint,
    messages: [
      {
        role: "user",
        content: `Here is the webpage text from "${source.name}" (${source.url}):\n\n${text}`,
      },
    ],
  });

  const responseText = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");

  return parseJsonResponse(responseText);
}

export async function scrapeLeagueSource(source: {
  id: string;
  clubId: string;
  url: string;
  name: string;
  scrapeSelector: string;
  scrapeConfig: string;
}): Promise<ScrapeResult> {
  const startTime = Date.now();
  let gamesFound = 0;
  let gamesCreated = 0;
  let gamesUpdated = 0;

  // Create an initial pending log entry
  const log = await prisma.leagueScrapeLog.create({
    data: {
      leagueSourceId: source.id,
      status: "running",
    },
  });

  try {
    // 1. Parse scrapeConfig
    let config: ParserConfig = {};
    try {
      config = JSON.parse(source.scrapeConfig) as ParserConfig;
    } catch {
      // invalid or empty config — proceed with defaults
    }

    // 2. Try rule-based parser first
    let games = await tryRuleBasedParse(source.url, config);

    // 3. Fall back to AI if rule-based returned nothing
    if (!games) {
      games = await scrapeWithAI(source);
    }

    gamesFound = games.length;

    // 4. Upsert each game
    for (const game of games) {
      if (!game.date || !game.startTime) continue;

      try {
        const externalId = generateExternalId(
          source.id,
          game.date,
          game.startTime,
          game.homeTeam,
          game.awayTeam
        );

        const homeTeam = game.homeTeam
          ? await findOrCreateTeam(game.homeTeam, source.clubId, {
              division: game.division,
              ageBracket: game.ageBracket,
              gender: game.gender,
            })
          : null;

        const awayTeam = game.awayTeam
          ? await findOrCreateTeam(game.awayTeam, source.clubId, {
              division: game.division,
              ageBracket: game.ageBracket,
              gender: game.gender,
            })
          : null;

        const endTime = game.endTime || calculateEndTime(game.startTime, 60);
        const durationMin = game.endTime
          ? timeDiffMinutes(game.startTime, game.endTime)
          : 60;

        const title =
          game.homeTeam && game.awayTeam
            ? `${game.homeTeam} vs ${game.awayTeam}`
            : game.homeTeam || game.awayTeam || "";

        // Check if a game with this externalId already exists
        const existing = await prisma.game.findFirst({
          where: { externalId, clubId: source.clubId },
        });

        if (existing) {
          await prisma.game.update({
            where: { id: existing.id },
            data: {
              title,
              homeTeamId: homeTeam?.id || null,
              awayTeamId: awayTeam?.id || null,
              date: game.date,
              startTime: game.startTime,
              endTime,
              durationMin,
              gameType: game.gameType || "match",
              source: `League: ${source.name}`,
              leagueSourceId: source.id,
            },
          });
          gamesUpdated++;
        } else {
          await prisma.game.create({
            data: {
              clubId: source.clubId,
              title,
              homeTeamId: homeTeam?.id || null,
              awayTeamId: awayTeam?.id || null,
              date: game.date,
              startTime: game.startTime,
              endTime,
              durationMin,
              gameType: game.gameType || "match",
              source: `League: ${source.name}`,
              leagueSourceId: source.id,
              externalId,
            },
          });
          gamesCreated++;
        }
      } catch (gameErr: unknown) {
        const msg = gameErr instanceof Error ? gameErr.message : String(gameErr);
        console.error(`Error upserting game from ${source.name}:`, msg);
        // Continue with next game
      }
    }

    const durationMs = Date.now() - startTime;

    // 5. Update log entry
    await prisma.leagueScrapeLog.update({
      where: { id: log.id },
      data: {
        status: "success",
        gamesFound,
        gamesCreated,
        gamesUpdated,
        durationMs,
      },
    });

    // 6. Update source
    await prisma.leagueSource.update({
      where: { id: source.id },
      data: {
        lastScrapedAt: new Date(),
        lastGameCount: gamesFound,
        lastError: "",
      },
    });

    return { gamesFound, gamesCreated, gamesUpdated, error: "", durationMs };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    const durationMs = Date.now() - startTime;

    // Update log entry with error
    await prisma.leagueScrapeLog.update({
      where: { id: log.id },
      data: {
        status: "error",
        gamesFound,
        gamesCreated,
        gamesUpdated,
        error: errorMsg,
        durationMs,
      },
    });

    // Update source with error
    await prisma.leagueSource.update({
      where: { id: source.id },
      data: {
        lastScrapedAt: new Date(),
        lastError: errorMsg,
      },
    });

    return { gamesFound, gamesCreated, gamesUpdated, error: errorMsg, durationMs };
  }
}
