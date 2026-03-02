import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { LeagueSourcesManagement } from "@/components/settings/league-sources-management";

export const dynamic = "force-dynamic";

export default async function LeagueSourcesPage() {
  const ctx = await requirePermission(PERMISSIONS.IMPORT_MANAGE);

  const sources = await prisma.leagueSource.findMany({
    where: { clubId: ctx.clubId },
    include: {
      scrapeLogs: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <LeagueSourcesManagement
      sources={sources.map((s) => ({
        id: s.id,
        name: s.name,
        shortCode: s.shortCode,
        url: s.url,
        scrapeSelector: s.scrapeSelector,
        scrapeConfig: s.scrapeConfig,
        active: s.active,
        cadenceMinutes: s.cadenceMinutes,
        lastScrapedAt: s.lastScrapedAt?.toISOString() || null,
        lastGameCount: s.lastGameCount,
        lastError: s.lastError,
        scrapeLogs: s.scrapeLogs.map((log) => ({
          id: log.id,
          status: log.status,
          gamesFound: log.gamesFound,
          gamesCreated: log.gamesCreated,
          gamesUpdated: log.gamesUpdated,
          error: log.error,
          durationMs: log.durationMs,
          createdAt: log.createdAt.toISOString(),
        })),
      }))}
    />
  );
}
