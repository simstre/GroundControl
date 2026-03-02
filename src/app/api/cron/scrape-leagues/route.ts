import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { scrapeLeagueSource } from "@/lib/scraper";

export async function GET(req: NextRequest) {
  // Verify cron secret if configured
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (token !== cronSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const now = new Date();

    // Find all active sources that are due for scraping
    const sources = await prisma.leagueSource.findMany({
      where: {
        active: true,
        OR: [
          { lastScrapedAt: null },
          {
            lastScrapedAt: {
              lt: new Date(now.getTime() - 5 * 60 * 1000), // fallback: at least 5 min ago
            },
          },
        ],
      },
    });

    // Filter by each source's own cadence
    const dueSources = sources.filter((source) => {
      if (!source.lastScrapedAt) return true;
      const elapsed = now.getTime() - source.lastScrapedAt.getTime();
      return elapsed >= source.cadenceMinutes * 60 * 1000;
    });

    if (dueSources.length === 0) {
      return NextResponse.json({
        message: "No sources due for scraping",
        sourcesChecked: sources.length,
        sourcesDue: 0,
        results: [],
      });
    }

    // Run scrapes in parallel
    const results = await Promise.allSettled(
      dueSources.map(async (source) => {
        const result = await scrapeLeagueSource({
          id: source.id,
          clubId: source.clubId,
          url: source.url,
          name: source.name,
          scrapeSelector: source.scrapeSelector,
          scrapeConfig: source.scrapeConfig,
        });
        return {
          sourceId: source.id,
          sourceName: source.name,
          ...result,
        };
      })
    );

    const summary = results.map((r, i) => {
      if (r.status === "fulfilled") {
        return {
          sourceId: dueSources[i].id,
          sourceName: dueSources[i].name,
          status: r.value.error ? "error" : "success",
          gamesFound: r.value.gamesFound,
          gamesCreated: r.value.gamesCreated,
          gamesUpdated: r.value.gamesUpdated,
          error: r.value.error,
          durationMs: r.value.durationMs,
        };
      } else {
        return {
          sourceId: dueSources[i].id,
          sourceName: dueSources[i].name,
          status: "error",
          gamesFound: 0,
          gamesCreated: 0,
          gamesUpdated: 0,
          error: r.reason?.message || String(r.reason),
          durationMs: 0,
        };
      }
    });

    return NextResponse.json({
      message: `Scraped ${dueSources.length} source(s)`,
      sourcesChecked: sources.length,
      sourcesDue: dueSources.length,
      results: summary,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Cron scrape error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
