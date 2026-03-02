import * as cheerio from "cheerio";
import type { SiteParser, ScrapedGame, ParserConfig } from "../types";
import { parseBccslDate, normalizeTime, parseBccslDivision } from "../utils/date-utils";
import { postForm } from "../utils/html-fetch";

const BCCSL_SCHEDULE_URL = "https://bccsl.ca/webapps/schedule";

export class BccslParser implements SiteParser {
  name = "BCCSL";

  matches(url: string): boolean {
    return url.includes("bccsl.ca");
  }

  async parse(url: string, config: ParserConfig): Promise<ScrapedGame[]> {
    const regYear = config.registrationYear || new Date().getFullYear();

    // Build form data from config
    // Required fields: reg_year, flt_area, division, season, stype, post
    // Optional: agegroup, sname, sstat
    const formData: Record<string, string> = {
      reg_year: String(regYear),
      flt_area: config.club || "All",
      division: config.division || "All",
      season: config.season || "All",
      stype: "reg",
      post: "Post",
    };

    if (config.ageBracket) {
      formData.agegroup = config.ageBracket.toUpperCase();
    }

    const html = await postForm(BCCSL_SCHEDULE_URL, formData);
    const $ = cheerio.load(html);
    const games: ScrapedGame[] = [];

    // Table structure: table.grid with tr.colhead for headers, tr.gridview for data
    // 14 columns per row:
    //  0: Date ("Sun Mar&nbsp;1")
    //  1: Time ("8:30" or "TBD")
    //  2: Home Team (may contain <a> link)
    //  3: Score
    //  4: Visiting Team (may contain <a> link)
    //  5: Field
    //  6: Division ("Division 2a Girls")
    //  7: Age ("U11")
    //  8: Pool
    //  9: Schedule
    // 10: Type
    // 11: Status ("act", "can", "tbr", etc.)
    // 12: Game#
    // 13: empty

    $("tr.gridview").each((_i, row) => {
      const cells = $(row).find("td");
      if (cells.length < 12) return;

      // Status check (column 11) — skip non-active games
      const statusText = cells.eq(11).text().trim().toLowerCase();
      if (
        statusText === "can" ||
        statusText === "tbr" ||
        statusText === "aban" ||
        statusText === "forf"
      ) {
        return;
      }

      // Date (column 0) — "Sun Mar&nbsp;1" → need to handle &nbsp;
      const dateRaw = cells.eq(0).text().trim(); // cheerio converts &nbsp; to space
      const date = parseBccslDate(dateRaw, regYear);
      if (!date) return;

      // Time (column 1) — "8:30", "10:00", or "TBD"
      const timeRaw = cells.eq(1).text().trim();
      if (timeRaw.toUpperCase() === "TBD" || !timeRaw) return;
      const startTime = normalizeTime(timeRaw);
      if (!startTime) return;

      // Home team (column 2) — may be wrapped in <a> tag
      const homeTeam = cells.eq(2).text().trim();
      // Away team (column 4)
      const awayTeam = cells.eq(4).text().trim();

      if (!homeTeam || !awayTeam) return;
      // Skip BYE games
      if (homeTeam.startsWith("BYE") || awayTeam.startsWith("BYE")) return;

      // Division (column 6) — "Division 2a Girls"
      const divisionStr = cells.eq(6).text().trim();
      const { division, gender: divGender } = parseBccslDivision(divisionStr);

      // Age (column 7) — "U11", "U15", etc.
      const ageRaw = cells.eq(7).text().trim();
      const ageBracket =
        ageRaw.match(/U\d+/i)?.[0]?.toUpperCase() || ageRaw;

      // Gender from division or config
      const gender = divGender || config.gender || "";

      // Game# (column 12) — useful for external ID
      // const gameNo = cells.eq(12).text().trim();

      // Default 60-minute duration
      const [h, m] = startTime.split(":").map(Number);
      const endMin = h * 60 + m + 60;
      const endTime = `${Math.floor(endMin / 60)
        .toString()
        .padStart(2, "0")}:${(endMin % 60).toString().padStart(2, "0")}`;

      games.push({
        date,
        startTime,
        endTime,
        homeTeam,
        awayTeam,
        division,
        ageBracket,
        gender,
        gameType: "match",
      });
    });

    return games;
  }
}
