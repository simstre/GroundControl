import * as cheerio from "cheerio";
import type { SiteParser, ScrapedGame, ParserConfig } from "../types";
import { epochToDateTimePacific, parseAgeGender } from "../utils/date-utils";
import { fetchHtml } from "../utils/html-fetch";

/**
 * Default game duration by age bracket.
 * U14+ gets 90 minutes, younger gets 60 minutes.
 */
function defaultDuration(ageBracket: string): number {
  const match = ageBracket.match(/U(\d+)/i);
  if (!match) return 90;
  return parseInt(match[1], 10) >= 14 ? 90 : 60;
}

function calculateEndTime(startTime: string, durationMin: number): string {
  const [h, m] = startTime.split(":").map(Number);
  const totalMin = h * 60 + m + durationMin;
  return `${Math.floor(totalMin / 60)
    .toString()
    .padStart(2, "0")}:${(totalMin % 60).toString().padStart(2, "0")}`;
}

/**
 * Build the URL with query params for filtering and pagination.
 * BCSPL uses server-side filtering via URL params:
 *   gender=m|f, competition=BCSPL+Boys+U15, page=N
 */
function buildUrl(
  baseUrl: string,
  config: ParserConfig,
  page: number
): string {
  const url = new URL(baseUrl);
  if (config.gender) {
    url.searchParams.set(
      "gender",
      config.gender.toLowerCase().startsWith("girl") ||
        config.gender.toLowerCase() === "f"
        ? "f"
        : "m"
    );
  }
  if (config.ageBracket) {
    const genderLabel =
      config.gender?.toLowerCase().startsWith("girl") ? "Girls" : "Boys";
    url.searchParams.set(
      "competition",
      `BCSPL ${genderLabel} ${config.ageBracket.toUpperCase()}`
    );
  }
  if (page > 1) {
    url.searchParams.set("page", String(page));
  }
  return url.toString();
}

export class BcsplParser implements SiteParser {
  name = "BCSPL";

  matches(url: string): boolean {
    return url.includes("bcsoccer.net");
  }

  async parse(url: string, config: ParserConfig): Promise<ScrapedGame[]> {
    const allGames: ScrapedGame[] = [];
    let page = 1;
    const maxPages = 20; // safety limit

    while (page <= maxPages) {
      const pageUrl = buildUrl(url, config, page);
      const html = await fetchHtml(pageUrl);
      const games = this.parsePage(html, config);
      allGames.push(...games);

      // Check for next page
      const $ = cheerio.load(html);
      const nextLink = $("nav#pagination li.page-item.next a.page-link");
      if (nextLink.length === 0) break;
      page++;
    }

    return allGames;
  }

  private parsePage(html: string, config: ParserConfig): ScrapedGame[] {
    const $ = cheerio.load(html);
    const games: ScrapedGame[] = [];

    $("div.bcSoccerScheduleGames").each((_i, el) => {
      const row = $(el);
      const matchUid = row.attr("data-uid") || "";

      // Team names: first .bcSoccerScheduleTeam = home, second = away
      const teamDivs = row.find("div.bcSoccerScheduleTeam");
      if (teamDivs.length < 2) return;
      const homeTeam = teamDivs.eq(0).text().trim();
      const awayTeam = teamDivs.eq(1).text().trim();

      if (!homeTeam || !awayTeam) return;

      // Details block contains venue, age/gender, date, and time
      const details = row.find("div.bcSoccerScheduleDetails");
      if (!details.length) return;

      // Time from span.js-time[data-time] (epoch ms)
      const timeSpan = details.find("span.js-time[data-time]");
      let date = "";
      let time = "";

      if (timeSpan.length) {
        const epochMs = parseInt(timeSpan.attr("data-time") || "", 10);
        if (!isNaN(epochMs)) {
          const dt = epochToDateTimePacific(epochMs);
          date = dt.date;
          time = dt.time;
        }
      }

      // Fallback: parse date from <b> tag ("Mar 07 - Saturday")
      if (!date) {
        const boldText = details.find("b").text().trim();
        const dateMatch = boldText.match(/([A-Z][a-z]{2})\s+(\d{2})/);
        if (dateMatch) {
          const months: Record<string, string> = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
          };
          const mm = months[dateMatch[1]];
          const dd = dateMatch[2];
          const year = config.registrationYear || new Date().getFullYear();
          if (mm) date = `${year}-${mm}-${dd}`;
        }
      }

      if (!date || !time) return;

      // Parse age/gender from details text (e.g. "- Boys U15<br>")
      // The details HTML looks like: "VENUE (Field: X) - Boys U15<br/><b>..."
      const detailsHtml = details.html() || "";
      const ageGenderMatch = detailsHtml.match(
        /- ((?:Boys?|Girls?)\s*U\d+)\s*<br/i
      );
      let gender = "";
      let ageBracket = "";
      if (ageGenderMatch) {
        const parsed = parseAgeGender(ageGenderMatch[1]);
        gender = parsed.gender;
        ageBracket = parsed.ageBracket;
      }

      // Use config defaults if not found on page
      if (!gender && config.gender) gender = config.gender;
      if (!ageBracket && config.ageBracket) ageBracket = config.ageBracket;

      const duration = defaultDuration(ageBracket);
      const endTime = calculateEndTime(time, duration);

      games.push({
        date,
        startTime: time,
        endTime,
        homeTeam,
        awayTeam,
        division: config.division || "",
        ageBracket,
        gender,
        gameType: "match",
      });
    });

    return games;
  }
}
