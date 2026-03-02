"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfWeek, addDays, addWeeks, subWeeks, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths } from "date-fns";
import { gameDisplayLabel } from "@/lib/game-utils";

interface Assignment {
  id: string;
  status: string;
  zonePreset: string;
  assignedZones: string;
  game: {
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    gameType: string;
    homeTeam: { name: string } | null;
    awayTeam: { name: string } | null;
  };
  allotment: {
    field: { name: string };
  };
}

export function ScheduleCalendar({ assignments }: { assignments: Assignment[] }) {
  const [viewMode, setViewMode] = useState<"week" | "month">("week");
  const [currentDate, setCurrentDate] = useState(new Date());

  const assignmentsByDate = useMemo(() => {
    const map = new Map<string, Assignment[]>();
    for (const a of assignments) {
      const list = map.get(a.game.date) || [];
      list.push(a);
      map.set(a.game.date, list);
    }
    return map;
  }, [assignments]);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: startOfWeek(monthStart, { weekStartsOn: 1 }), end: addDays(startOfWeek(addDays(monthEnd, 6), { weekStartsOn: 1 }), -1) });
  // Ensure we get full weeks for the month view
  const monthWeeks: Date[][] = [];
  for (let i = 0; i < monthDays.length; i += 7) {
    monthWeeks.push(monthDays.slice(i, i + 7));
  }

  const navigate = (direction: number) => {
    if (viewMode === "week") {
      setCurrentDate(direction > 0 ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
    } else {
      setCurrentDate(direction > 0 ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
    }
  };

  const statusColors: Record<string, string> = {
    draft: "bg-blue-100 text-blue-800 border-blue-200",
    confirmed: "bg-green-100 text-green-800 border-green-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold">
              {viewMode === "week"
                ? `${format(weekDays[0], "MMM d")} - ${format(weekDays[6], "MMM d, yyyy")}`
                : format(currentDate, "MMMM yyyy")}
            </h2>
            <Button variant="outline" size="icon" onClick={() => navigate(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex gap-1">
            <Button
              variant={viewMode === "week" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("week")}
            >
              Week
            </Button>
            <Button
              variant={viewMode === "month" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("month")}
            >
              Month
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {viewMode === "week" ? (
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd");
              const dayAssignments = assignmentsByDate.get(dateStr) || [];
              return (
                <div
                  key={dateStr}
                  className={`min-h-[140px] rounded-lg border p-2 ${
                    isToday(day) ? "border-primary bg-primary/5" : "border-border"
                  }`}
                >
                  <div className="mb-2 text-center">
                    <div className="text-xs text-muted-foreground">{format(day, "EEE")}</div>
                    <div className={`text-sm font-medium ${isToday(day) ? "text-primary" : ""}`}>
                      {format(day, "d")}
                    </div>
                  </div>
                  <div className="space-y-1">
                    {dayAssignments.map((a) => (
                      <div
                        key={a.id}
                        className={`rounded border p-1.5 text-xs ${statusColors[a.status] || statusColors.draft}`}
                      >
                        <div className="font-medium truncate">
                          {gameDisplayLabel(a.game)}
                        </div>
                        <div className="text-xs opacity-75">
                          {a.game.startTime} @ {a.allotment.field.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-7 gap-px">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
              ))}
            </div>
            {monthWeeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7 gap-px">
                {week.map((day) => {
                  const dateStr = format(day, "yyyy-MM-dd");
                  const dayAssignments = assignmentsByDate.get(dateStr) || [];
                  return (
                    <div
                      key={dateStr}
                      className={`min-h-[80px] rounded border p-1 ${
                        !isSameMonth(day, currentDate) ? "bg-muted/30 text-muted-foreground" : ""
                      } ${isToday(day) ? "border-primary" : "border-transparent"}`}
                    >
                      <div className="text-xs font-medium">{format(day, "d")}</div>
                      {dayAssignments.slice(0, 2).map((a) => (
                        <div
                          key={a.id}
                          className={`mt-0.5 truncate rounded px-1 py-0.5 text-[10px] ${statusColors[a.status] || statusColors.draft}`}
                        >
                          {gameDisplayLabel(a.game)}
                        </div>
                      ))}
                      {dayAssignments.length > 2 && (
                        <div className="mt-0.5 text-[10px] text-muted-foreground">
                          +{dayAssignments.length - 2} more
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {assignments.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            <p>No assignments yet. Go to the Assignment Board to assign games to fields.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
