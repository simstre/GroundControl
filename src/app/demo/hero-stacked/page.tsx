import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FieldLogo } from "@/components/field-logo";
import {
  MapPin,
  CalendarDays,
  Zap,
  Users,
  FileSpreadsheet,
  Shield,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: MapPin,
    title: "Field Management",
    description:
      "Track every field and venue across your club — turf, grass, gym, or gravel. Record size, lighting, surface type, and availability in one place.",
    gradient: "from-green-500 to-emerald-600",
  },
  {
    icon: CalendarDays,
    title: "Game Scheduling",
    description:
      "Create and organize games with full details — teams, dates, age groups, and divisions. Import schedules from Excel or PDF in seconds.",
    gradient: "from-blue-500 to-cyan-600",
  },
  {
    icon: Zap,
    title: "Auto-Assignment",
    description:
      "Let the engine match games to fields automatically based on size, surface, availability, and constraints. Review and adjust before confirming.",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    icon: Users,
    title: "Team Coordination",
    description:
      "Manage teams, members, and roles across your club. Invite coordinators, assign permissions, and keep everyone on the same page.",
    gradient: "from-purple-500 to-violet-600",
  },
  {
    icon: FileSpreadsheet,
    title: "Data Import",
    description:
      "Bring in existing schedules and field inventories from PDF and Excel files. No manual re-entry required.",
    gradient: "from-pink-500 to-rose-600",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    description:
      "Control who can view, edit, or manage fields, games, and settings with granular role-based permissions per club.",
    gradient: "from-teal-500 to-green-600",
  },
];

const steps = [
  {
    step: "1",
    title: "Import your field schedules",
    description: "Register every field and venue with its specs and availability windows.",
  },
  {
    step: "2",
    title: "Import your games",
    description: "Create games manually or import an entire season schedule from a spreadsheet.",
  },
  {
    step: "3",
    title: "Assign & publish",
    description: "Run auto-assignment or drag-and-drop games onto fields, then share the schedule.",
  },
];

/* ---------- Mini browser mockups for How It Works steps ---------- */

function MiniBrowser({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto mt-6 max-w-sm overflow-hidden rounded-lg border shadow-md">
      <div className="flex items-center gap-1.5 border-b bg-muted/60 px-3 py-1.5">
        <div className="flex gap-1">
          <div className="h-2 w-2 rounded-full bg-red-400" />
          <div className="h-2 w-2 rounded-full bg-yellow-400" />
          <div className="h-2 w-2 rounded-full bg-green-400" />
        </div>
        <div className="ml-2 flex-1 rounded bg-background px-2 py-0.5 text-[10px] text-muted-foreground">
          {url}
        </div>
      </div>
      <div className="bg-background p-3">{children}</div>
    </div>
  );
}

function FieldListMockup() {
  const fields = [
    { name: "Main Field A", surface: "Grass", size: "110 x 70m", status: "Available" },
    { name: "North Pitch", surface: "Turf", size: "90 x 60m", status: "Available" },
    { name: "South Turf", surface: "Turf", size: "100 x 65m", status: "Maintenance" },
    { name: "Indoor Gym", surface: "Wood", size: "40 x 20m", status: "Available" },
  ];
  return (
    <MiniBrowser url="app.groundcontrol.io/fields">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold">Field Inventory</span>
        <div className="rounded bg-green-700 px-1.5 py-0.5 text-[9px] font-medium text-white">+ Add Field</div>
      </div>
      <table className="w-full text-[10px]">
        <thead>
          <tr className="border-b text-muted-foreground">
            <th className="pb-1 text-left font-medium">Name</th>
            <th className="pb-1 text-left font-medium">Surface</th>
            <th className="pb-1 text-left font-medium">Size</th>
            <th className="pb-1 text-left font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((f) => (
            <tr key={f.name} className="border-b last:border-0">
              <td className="py-1 font-medium">{f.name}</td>
              <td className="py-1 text-muted-foreground">{f.surface}</td>
              <td className="py-1 text-muted-foreground">{f.size}</td>
              <td className="py-1">
                <span className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-medium ${f.status === "Available" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                  {f.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </MiniBrowser>
  );
}

function ImportDialogMockup() {
  return (
    <MiniBrowser url="app.groundcontrol.io/import">
      <div className="mb-2 text-[11px] font-semibold">Import Games</div>
      <div className="rounded-lg border-2 border-dashed border-muted-foreground/30 p-4 text-center">
        <FileSpreadsheet className="mx-auto h-5 w-5 text-muted-foreground/50" />
        <p className="mt-1 text-[10px] text-muted-foreground">Drop your .xlsx or .csv here</p>
      </div>
      <div className="mt-2 rounded border bg-muted/30 p-2">
        <div className="mb-1 flex items-center gap-1 text-[10px] font-medium text-green-700">
          <CheckCircle2 className="h-3 w-3" /> spring-schedule.xlsx
        </div>
        <div className="space-y-1 text-[9px] text-muted-foreground">
          <div className="flex justify-between"><span>Games found:</span><span className="font-medium text-foreground">24</span></div>
          <div className="flex justify-between"><span>Date range:</span><span className="font-medium text-foreground">Mar 1 - May 30</span></div>
          <div className="flex justify-between"><span>Teams:</span><span className="font-medium text-foreground">12</span></div>
        </div>
      </div>
      <div className="mt-2 flex justify-end gap-1">
        <div className="rounded border px-2 py-0.5 text-[9px] text-muted-foreground">Cancel</div>
        <div className="rounded bg-green-700 px-2 py-0.5 text-[9px] font-medium text-white">Import 24 Games</div>
      </div>
    </MiniBrowser>
  );
}

function ScheduleGridMiniMockup() {
  const miniSchedule = [
    { time: "9:00", f1: { t: "U10 Hawks vs Eagles", c: "bg-blue-100 text-blue-700" }, f2: null },
    { time: "10:30", f1: null, f2: { t: "U12 Lions vs Bears", c: "bg-green-100 text-green-700" } },
    { time: "12:00", f1: { t: "U8 Stars vs Comets", c: "bg-pink-100 text-pink-700" }, f2: { t: "U14 Storm vs Lions", c: "bg-purple-100 text-purple-700" } },
  ];
  return (
    <MiniBrowser url="app.groundcontrol.io/schedule">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold">Sat, Mar 15</span>
        <div className="rounded bg-green-700 px-1.5 py-0.5 text-[9px] font-medium text-white">Publish</div>
      </div>
      <table className="w-full text-[9px]">
        <thead>
          <tr className="border-b text-muted-foreground">
            <th className="pb-1 text-left font-medium w-12">Time</th>
            <th className="pb-1 text-left font-medium">Main Field A</th>
            <th className="pb-1 text-left font-medium">North Pitch</th>
          </tr>
        </thead>
        <tbody>
          {miniSchedule.map((row) => (
            <tr key={row.time} className="border-b last:border-0">
              <td className="py-1.5 text-muted-foreground">{row.time}</td>
              {[row.f1, row.f2].map((cell, ci) => (
                <td key={ci} className="py-1.5">
                  {cell ? (
                    <span className={`inline-block rounded px-1 py-0.5 text-[8px] font-medium ${cell.c}`}>{cell.t}</span>
                  ) : (
                    <span className="text-muted-foreground/30">--</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </MiniBrowser>
  );
}

const stepMockups = [FieldListMockup, ImportDialogMockup, ScheduleGridMiniMockup];

/* ---------- Hero: Schedule browser mockup ---------- */

const scheduleData = [
  { time: "9:00 AM", field1: { team: "U10 Hawks vs Eagles", color: "bg-blue-100 text-blue-800 border-blue-200" }, field2: null, field3: { team: "U14 Thunder vs Storm", color: "bg-purple-100 text-purple-800 border-purple-200" } },
  { time: "10:30 AM", field1: null, field2: { team: "U12 Lions vs Bears", color: "bg-green-100 text-green-800 border-green-200" }, field3: { team: "U16 Rovers vs United", color: "bg-amber-100 text-amber-800 border-amber-200" } },
  { time: "12:00 PM", field1: { team: "U8 Stars vs Comets", color: "bg-pink-100 text-pink-800 border-pink-200" }, field2: { team: "U10 Hawks vs Thunder", color: "bg-blue-100 text-blue-800 border-blue-200" }, field3: null },
  { time: "1:30 PM", field1: { team: "U14 Storm vs Lions", color: "bg-purple-100 text-purple-800 border-purple-200" }, field2: null, field3: { team: "U12 Bears vs Eagles", color: "bg-green-100 text-green-800 border-green-200" } },
  { time: "3:00 PM", field1: null, field2: { team: "U16 United vs Stars", color: "bg-amber-100 text-amber-800 border-amber-200" }, field3: { team: "U8 Comets vs Rovers", color: "bg-pink-100 text-pink-800 border-pink-200" } },
];

function ScheduleBrowserMockup() {
  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-xl border shadow-2xl shadow-black/10 bg-background">
      <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="ml-4 flex-1 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground">
          app.groundcontrol.io/schedule
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between border-b px-4 py-2">
          <div className="flex items-center gap-2">
            <FieldLogo className="h-5 w-5" />
            <span className="text-sm font-semibold">GroundControl</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>Riverside Soccer Club</span>
            <div className="h-6 w-6 rounded-full bg-green-600 text-[10px] font-bold text-white flex items-center justify-center">JD</div>
          </div>
        </div>
        <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold">Saturday, Mar 15</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-green-700 px-2.5 py-1 text-[11px] font-medium text-white">Auto-Assign</div>
            <div className="rounded-md border px-2.5 py-1 text-[11px] text-muted-foreground">Export</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b bg-muted/20">
                <th className="px-3 py-2 text-left font-medium text-muted-foreground w-20">Time</th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Main Field A</div>
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> North Pitch</div>
                </th>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                  <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> South Turf</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {scheduleData.map((row) => (
                <tr key={row.time} className="border-b">
                  <td className="px-3 py-2.5 font-medium text-muted-foreground whitespace-nowrap">{row.time}</td>
                  {[row.field1, row.field2, row.field3].map((cell, ci) => (
                    <td key={ci} className="px-3 py-2.5">
                      {cell ? (
                        <div className={`inline-block rounded-md border px-2 py-1 text-[11px] font-medium ${cell.color}`}>
                          {cell.team}
                        </div>
                      ) : (
                        <span className="text-muted-foreground/40">&mdash;</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Venue overview (middle layer) ---------- */

function VenueOverviewMockup() {
  const venues = [
    {
      name: "Main Field A", surface: "Grass", size: "110 x 70m",
      assignment: { type: "full" as const, labels: [{ text: "BCSPL U15B Man City", color: "bg-blue-100 text-blue-800 border-blue-200" }] },
    },
    {
      name: "North Pitch", surface: "Turf", size: "90 x 60m",
      assignment: { type: "split" as const, labels: [
        { text: "BCCSL U9B Ajax", color: "bg-amber-100 text-amber-800 border-amber-200" },
        { text: "BCCSL U8B Inter", color: "bg-purple-100 text-purple-800 border-purple-200" },
      ] },
    },
    {
      name: "South Turf", surface: "Turf", size: "100 x 65m",
      assignment: { type: "available" as const, labels: [] },
    },
    {
      name: "Indoor Gym", surface: "Wood", size: "40 x 20m",
      assignment: { type: "full" as const, labels: [{ text: "BCSPL U13G Barcelona", color: "bg-pink-100 text-pink-800 border-pink-200" }] },
    },
  ];

  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-xl border shadow-2xl shadow-black/10 bg-background">
      <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="ml-4 flex-1 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground">
          app.groundcontrol.io/venues
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between border-b px-4 py-2">
          <div className="flex items-center gap-2">
            <FieldLogo className="h-5 w-5" />
            <span className="text-sm font-semibold">GroundControl</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>Riverside Soccer Club</span>
            <div className="h-6 w-6 rounded-full bg-green-600 text-[10px] font-bold text-white flex items-center justify-center">JD</div>
          </div>
        </div>
        <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold">Venue Overview</span>
            <span className="ml-1 text-xs text-muted-foreground">Sat, Mar 15</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {venues.map((v) => (
            <div key={v.name} className="rounded-lg border p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-semibold">{v.name}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{v.surface} &middot; {v.size}</span>
                </div>
                {v.assignment.type === "available" && (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">Available</span>
                )}
                {v.assignment.type === "split" && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Split</span>
                )}
                {v.assignment.type === "full" && (
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">Full</span>
                )}
              </div>
              <div className="relative rounded bg-green-50 border border-green-200 overflow-hidden" style={{ height: "56px" }}>
                {v.assignment.type === "full" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`rounded border px-2 py-0.5 text-[10px] font-medium ${v.assignment.labels[0].color}`}>
                      {v.assignment.labels[0].text}
                    </div>
                  </div>
                )}
                {v.assignment.type === "split" && (
                  <>
                    <div className="absolute inset-x-0 top-0 h-1/2 flex items-center justify-center border-b border-dashed border-green-300">
                      <div className={`rounded border px-1.5 py-0.5 text-[9px] font-medium ${v.assignment.labels[0].color}`}>
                        {v.assignment.labels[0].text}
                      </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1/2 flex items-center justify-center">
                      <div className={`rounded border px-1.5 py-0.5 text-[9px] font-medium ${v.assignment.labels[1].color}`}>
                        {v.assignment.labels[1].text}
                      </div>
                    </div>
                  </>
                )}
                {v.assignment.type === "available" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[10px] font-medium text-green-600">No games assigned</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Aerial SVG (back layer) ---------- */

function AerialAssignmentsSVG() {
  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-xl border shadow-2xl shadow-black/10">
      <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="ml-4 flex-1 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground">
          app.groundcontrol.io/map
        </div>
      </div>
      <svg viewBox="0 0 800 380" className="w-full bg-background" aria-hidden="true">
        <defs>
          <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id="t3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>

        <rect width="800" height="380" fill="#f8fafc" />
        <rect y="40" width="800" height="340" fill="#f0fdf4" />

        {/* Main Field A */}
        <rect x="40" y="60" width="300" height="180" rx="4" fill="url(#g3)" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={`ms-${i}`} x="40" y={60 + i * 30} width="300" height="15" fill="#15803d" opacity="0.25" />
        ))}
        <rect x="52" y="72" width="276" height="156" rx="2" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />
        <line x1="190" y1="72" x2="190" y2="228" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
        <circle cx="190" cy="150" r="24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
        <text x="190" y="258" textAnchor="middle" fill="#15803d" fontSize="10" fontWeight="600">Main Field A</text>
        <rect x="115" y="132" width="150" height="20" rx="10" fill="#3b82f6" opacity="0.95" />
        <text x="190" y="146" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">BCSPL U15B Man City</text>

        {/* North Pitch — split */}
        <rect x="400" y="60" width="160" height="100" rx="3" fill="url(#t3)" />
        <rect x="408" y="68" width="144" height="84" rx="1.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
        <line x1="408" y1="110" x2="552" y2="110" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeDasharray="4 2" />
        <text x="480" y="175" textAnchor="middle" fill="#15803d" fontSize="9" fontWeight="600">North Pitch</text>
        <rect x="424" y="78" width="112" height="16" rx="8" fill="#f59e0b" opacity="0.95" />
        <text x="480" y="90" textAnchor="middle" fill="white" fontSize="8" fontWeight="700">BCCSL U9B Ajax</text>
        <rect x="424" y="118" width="112" height="16" rx="8" fill="#8b5cf6" opacity="0.95" />
        <text x="480" y="130" textAnchor="middle" fill="white" fontSize="8" fontWeight="700">BCCSL U8B Inter</text>

        {/* South Turf — Available */}
        <rect x="400" y="200" width="160" height="100" rx="3" fill="url(#g3)" />
        <rect x="408" y="208" width="144" height="84" rx="1.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
        <text x="480" y="315" textAnchor="middle" fill="#15803d" fontSize="9" fontWeight="600">South Turf</text>
        <rect x="438" y="241" width="84" height="18" rx="9" fill="#22c55e" opacity="0.95" />
        <text x="480" y="254" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">Available</text>

        {/* Indoor Gym */}
        <rect x="620" y="60" width="140" height="150" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="632" y="72" width="116" height="126" rx="1.5" fill="none" stroke="#94a3b8" strokeWidth="1" />
        <line x1="632" y1="135" x2="748" y2="135" stroke="#94a3b8" strokeWidth="0.8" />
        <text x="690" y="228" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="600">Indoor Gym</text>
        <rect x="631" y="119" width="118" height="16" rx="8" fill="#ec4899" opacity="0.95" />
        <text x="690" y="131" textAnchor="middle" fill="white" fontSize="8" fontWeight="700">BCSPL U13G Barcelona</text>

        {/* Clubhouse */}
        <rect x="620" y="260" width="140" height="50" rx="4" fill="#fef3c7" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="690" y="328" textAnchor="middle" fill="#92400e" fontSize="9" fontWeight="600">Clubhouse</text>

        {/* Paths */}
        <line x1="340" y1="150" x2="400" y2="110" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" opacity="0.4" />
        <line x1="340" y1="150" x2="400" y2="250" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" opacity="0.4" />
        <line x1="560" y1="135" x2="620" y2="135" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" opacity="0.4" />

        {/* Trees */}
        {[[15, 120], [15, 160], [15, 200], [370, 70], [370, 110], [370, 280], [590, 70], [590, 180], [590, 280]].map(([x, y], i) => (
          <g key={`t-${i}`}>
            <circle cx={x} cy={y} r={7} fill="#22c55e" opacity="0.5" />
            <circle cx={x} cy={Number(y) - 3} r={5} fill="#4ade80" opacity="0.4" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function HeroStackedPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <FieldLogo className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight">GroundControl</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</a>
            <a href="#how-it-works" className="text-sm text-muted-foreground transition-colors hover:text-foreground">How It Works</a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild><Link href="/login">Sign In</Link></Button>
            <Button size="sm" asChild><Link href="/signup">Get Started</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-100/40 via-background to-background" />
        <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-6">Field & Venue Management for Sports Clubs</Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Take control of every
              <span className="bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent"> field, game, and schedule</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              GroundControl gives sports clubs a single place to manage fields, schedule games, and auto-assign venues — so coordinators spend less time on spreadsheets and more time on the pitch.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild><Link href="/signup">Start for Free <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button size="lg" variant="outline" asChild><Link href="/login">Sign In</Link></Button>
            </div>
          </div>

          {/* 3-card fanned stack */}
          <div className="relative mt-14 pb-8">
            {/* Layer 1 (back): Aerial map, rotated -2deg, offset up-left */}
            <div className="absolute -top-4 left-1/2 w-[100%] -translate-x-[52%] -rotate-2 opacity-60">
              <AerialAssignmentsSVG />
            </div>
            {/* Layer 2 (middle): Venue overview, rotated +1deg, offset up-right */}
            <div className="absolute top-16 left-1/2 w-[100%] -translate-x-[48%] rotate-1 opacity-80">
              <VenueOverviewMockup />
            </div>
            {/* Layer 3 (front): Schedule grid */}
            <div className="relative z-10 pt-56">
              <ScheduleBrowserMockup />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to manage your grounds</h2>
            <p className="mt-4 text-muted-foreground">From field inventory to game-day schedules, GroundControl handles the logistics so your club runs smoothly.</p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="group relative overflow-hidden border bg-card/50 transition-shadow hover:shadow-lg">
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-[0.06]`} />
                <CardContent className="relative pt-6">
                  <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${feature.gradient} shadow-sm`}>
                    <feature.icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-b py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Up and running in three steps</h2>
            <p className="mt-4 text-muted-foreground">No lengthy setup. Import your data and start assigning fields in minutes.</p>
          </div>
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {steps.map((item, i) => {
              const Mockup = stepMockups[i];
              return (
                <div key={item.step} className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-700 text-lg font-bold text-white">{item.step}</div>
                  <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  <Mockup />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="border-b py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Built for real clubs</h2>
            <p className="mt-4 text-muted-foreground">GroundControl is designed around the workflows sports coordinators actually use — imports, bulk assignments, and permission controls included.</p>
          </div>
          <div className="mx-auto mt-14 grid max-w-3xl gap-6 sm:grid-cols-3">
            {[
              { label: "Multi-field scheduling", detail: "Handle any number of fields and schedule types in one place" },
              { label: "PDF & Excel import", detail: "Bring schedules in from any format" },
              { label: "Granular permissions", detail: "Custom roles for every responsibility" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border bg-card p-6 text-center">
                <CheckCircle2 className="mx-auto h-6 w-6 text-green-600" />
                <p className="mt-3 font-semibold">{item.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Ready to streamline your field management?</h2>
            <p className="mt-4 text-muted-foreground">Create your free account and set up your club in minutes.</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild><Link href="/signup">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button size="lg" variant="outline" asChild><Link href="/login">Sign In</Link></Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <FieldLogo className="h-5 w-5" />
            <span className="text-sm font-semibold">GroundControl</span>
          </div>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} GroundControl. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
