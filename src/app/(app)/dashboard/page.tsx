import { prisma } from "@/lib/db";
import { requireClub } from "@/lib/auth-helpers";
import { ScheduleCalendar } from "@/components/schedule/schedule-calendar";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { clubId } = await requireClub();

  const assignments = await prisma.gameAssignment.findMany({
    where: { game: { clubId } },
    include: {
      game: { include: { homeTeam: true, awayTeam: true } },
      allotment: { include: { field: true } },
    },
    orderBy: { game: { date: "asc" } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <ScheduleCalendar assignments={assignments} />
    </div>
  );
}
