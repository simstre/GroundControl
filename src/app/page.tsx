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
    <div className="mx-auto mt-6 max-w-sm overflow-hidden rounded-lg border border-gray-200 shadow-md">
      <div className="flex items-center gap-1.5 border-b border-gray-200 bg-gray-100 px-3 py-1.5">
        <div className="flex gap-1">
          <div className="h-2 w-2 rounded-full bg-red-400" />
          <div className="h-2 w-2 rounded-full bg-yellow-400" />
          <div className="h-2 w-2 rounded-full bg-green-400" />
        </div>
        <div className="ml-2 flex-1 rounded bg-white px-2 py-0.5 text-[10px] text-gray-500">
          {url}
        </div>
      </div>
      <div className="bg-white p-3 text-gray-900">{children}</div>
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
          <tr className="border-b border-gray-200 text-gray-500">
            <th className="pb-1 text-left font-medium">Name</th>
            <th className="pb-1 text-left font-medium">Surface</th>
            <th className="pb-1 text-left font-medium">Size</th>
            <th className="pb-1 text-left font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((f) => (
            <tr key={f.name} className="border-b border-gray-100 last:border-0">
              <td className="py-1 font-medium">{f.name}</td>
              <td className="py-1 text-gray-500">{f.surface}</td>
              <td className="py-1 text-gray-500">{f.size}</td>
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
      <div className="rounded-lg border-2 border-dashed border-gray-300 p-4 text-center">
        <FileSpreadsheet className="mx-auto h-5 w-5 text-gray-400" />
        <p className="mt-1 text-[10px] text-gray-500">Drop your .xlsx or .csv here</p>
      </div>
      <div className="mt-2 rounded border border-gray-200 bg-gray-50 p-2">
        <div className="mb-1 flex items-center gap-1 text-[10px] font-medium text-green-700">
          <CheckCircle2 className="h-3 w-3" /> spring-schedule.xlsx
        </div>
        <div className="space-y-1 text-[9px] text-gray-500">
          <div className="flex justify-between"><span>Games found:</span><span className="font-medium text-gray-900">24</span></div>
          <div className="flex justify-between"><span>Date range:</span><span className="font-medium text-gray-900">Mar 1 - May 30</span></div>
          <div className="flex justify-between"><span>Teams:</span><span className="font-medium text-gray-900">12</span></div>
        </div>
      </div>
      <div className="mt-2 flex justify-end gap-1">
        <div className="rounded border border-gray-200 px-2 py-0.5 text-[9px] text-gray-500">Cancel</div>
        <div className="rounded bg-green-700 px-2 py-0.5 text-[9px] font-medium text-white">Import 24 Games</div>
      </div>
    </MiniBrowser>
  );
}

function ScheduleGridMockup() {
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
          <tr className="border-b border-gray-200 text-gray-500">
            <th className="pb-1 text-left font-medium w-12">Time</th>
            <th className="pb-1 text-left font-medium">Main Field A</th>
            <th className="pb-1 text-left font-medium">North Pitch</th>
          </tr>
        </thead>
        <tbody>
          {miniSchedule.map((row) => (
            <tr key={row.time} className="border-b last:border-0">
              <td className="py-1.5 text-gray-500">{row.time}</td>
              {[row.f1, row.f2].map((cell, ci) => (
                <td key={ci} className="py-1.5">
                  {cell ? (
                    <span className={`inline-block rounded px-1 py-0.5 text-[8px] font-medium ${cell.c}`}>{cell.t}</span>
                  ) : (
                    <span className="text-gray-300">--</span>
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

const stepMockups = [FieldListMockup, ImportDialogMockup, ScheduleGridMockup];

/* ---------- Aerial SVG with field assignments (Midnight theme) ---------- */

function AerialAssignmentsSVG() {
  return (
    <svg viewBox="0 0 800 420" className="w-full" aria-hidden="true">
      <defs>
        <linearGradient id="grass-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
        <linearGradient id="turf-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>

      {/* Ground */}
      <rect width="800" height="420" fill="#0a1a0e" />
      <rect y="60" width="800" height="360" fill="#22c55e" opacity="0.2" />

      {/* Parking */}
      <rect x="20" y="340" width="180" height="60" rx="4" fill="#475569" opacity="0.5" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={`car-${i}`} x={30 + i * 24} y={352} width="16" height="10" rx="2" fill={["#3b82f6", "#ef4444", "#f59e0b", "#8b5cf6", "#10b981", "#f97316", "#6366f1"][i]} opacity="0.7" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={`car2-${i}`} x={36 + i * 24} y={374} width="16" height="10" rx="2" fill={["#ec4899", "#14b8a6", "#a855f7", "#f43f5e", "#0ea5e9", "#84cc16"][i]} opacity="0.7" />
      ))}
      <text x="110" y="410" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="500">PARKING</text>

      {/* === Main Field A — full field game === */}
      <rect x="40" y="80" width="320" height="200" rx="4" fill="url(#grass-a)" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={`stripe-${i}`} x="40" y={80 + i * 25} width="320" height="12.5" fill="#15803d" opacity="0.25" />
      ))}
      <rect x="54" y="94" width="292" height="172" rx="2" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" />
      <line x1="200" y1="94" x2="200" y2="266" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
      <circle cx="200" cy="180" r="28" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" />
      <circle cx="200" cy="180" r="2.5" fill="rgba(255,255,255,0.7)" />
      <rect x="54" y="140" width="50" height="80" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <rect x="296" y="140" width="50" height="80" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <rect x="48" y="168" width="6" height="24" fill="none" stroke="white" strokeWidth="1.5" />
      <rect x="346" y="168" width="6" height="24" fill="none" stroke="white" strokeWidth="1.5" />
      <text x="200" y="295" textAnchor="middle" fill="#4ade80" fontSize="10" fontWeight="600">Main Field A &mdash; 110m</text>
      {/* Assignment badge: full field */}
      <rect x="125" y="152" width="150" height="22" rx="11" fill="#3b82f6" opacity="0.95" />
      <text x="200" y="167" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">BCSPL U15B Man City</text>
      {/* Time */}
      <rect x="160" y="178" width="80" height="16" rx="8" fill="#1e293b" opacity="0.9" />
      <text x="200" y="190" textAnchor="middle" fill="#3b82f6" fontSize="8" fontWeight="600">Sat 10:00 AM</text>

      {/* === North Pitch — two half games === */}
      <rect x="420" y="80" width="170" height="110" rx="3" fill="url(#turf-a)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`sm1-${i}`} x="420" y={80 + i * 27.5} width="170" height="13.75" fill="#16a34a" opacity="0.2" />
      ))}
      <rect x="430" y="90" width="150" height="90" rx="1.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
      {/* Split line for half-field (vertical) */}
      <line x1="505" y1="90" x2="505" y2="180" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeDasharray="4 2" />
      <text x="505" y="203" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="600">North Pitch &mdash; 70m</text>
      {/* Left half assignment */}
      <rect x="435" y="126" width="66" height="18" rx="9" fill="#f59e0b" opacity="0.95" />
      <text x="468" y="139" textAnchor="middle" fill="white" fontSize="7" fontWeight="700">U9B Ajax</text>
      {/* Right half assignment */}
      <rect x="509" y="126" width="66" height="18" rx="9" fill="#8b5cf6" opacity="0.95" />
      <text x="542" y="139" textAnchor="middle" fill="white" fontSize="7" fontWeight="700">U8B Inter</text>

      {/* === South Turf — Available === */}
      <rect x="420" y="220" width="170" height="110" rx="3" fill="url(#grass-a)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`sm2-${i}`} x="420" y={220 + i * 27.5} width="170" height="13.75" fill="#15803d" opacity="0.25" />
      ))}
      <rect x="430" y="230" width="150" height="90" rx="1.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
      <line x1="505" y1="230" x2="505" y2="320" stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" />
      <circle cx="505" cy="275" r="14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
      <text x="505" y="343" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="600">South Turf &mdash; 70m</text>
      {/* Available pill */}
      <rect x="462" y="266" width="86" height="18" rx="9" fill="#22c55e" opacity="0.95" />
      <text x="505" y="279" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">Available</text>

      {/* === Indoor Gym — assigned === */}
      <rect x="640" y="80" width="130" height="170" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
      <rect x="654" y="94" width="102" height="142" rx="1.5" fill="none" stroke="#64748b" strokeWidth="1" />
      <line x1="654" y1="165" x2="756" y2="165" stroke="#64748b" strokeWidth="0.8" />
      <circle cx="705" cy="165" r="16" fill="none" stroke="#64748b" strokeWidth="0.8" />
      <rect x="640" y="80" width="130" height="18" rx="4" fill="#475569" opacity="0.4" />
      <text x="705" y="268" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="600">Indoor Gym</text>
      {/* Assignment */}
      <rect x="649" y="148" width="112" height="18" rx="9" fill="#ec4899" opacity="0.95" />
      <text x="705" y="161" textAnchor="middle" fill="white" fontSize="8" fontWeight="700">BCCSL U11G Barcelona</text>

      {/* Clubhouse */}
      <rect x="640" y="290" width="130" height="60" rx="4" fill="#422006" stroke="#92400e" strokeWidth="1.2" />
      <rect x="660" y="310" width="20" height="20" rx="2" fill="#78350f" opacity="0.5" />
      <rect x="695" y="310" width="20" height="20" rx="2" fill="#78350f" opacity="0.5" />
      <rect x="730" y="310" width="20" height="20" rx="2" fill="#78350f" opacity="0.5" />
      <text x="705" y="368" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="600">Clubhouse</text>

      {/* Paths */}
      <line x1="360" y1="180" x2="420" y2="135" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />
      <line x1="360" y1="180" x2="420" y2="275" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />
      <line x1="590" y1="165" x2="640" y2="165" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />
      <line x1="200" y1="280" x2="200" y2="340" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />

      {/* Trees */}
      {[
        [15, 160], [15, 200], [15, 240], [380, 90], [380, 130],
        [380, 310], [380, 350], [610, 90], [610, 200], [610, 310],
      ].map(([x, y], i) => (
        <g key={`tree-${i}`}>
          <circle cx={x} cy={y} r={8} fill="#22c55e" opacity="0.6" />
          <circle cx={x} cy={Number(y) - 3} r={6} fill="#4ade80" opacity="0.5" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Fake browser / app mockup ---------- */

const scheduleData = [
  { time: "9:00 AM", field1: { team: "U10 Hawks vs Eagles", color: "bg-blue-100 text-blue-800 border-blue-200" }, field2: null, field3: { team: "U14 Thunder vs Storm", color: "bg-purple-100 text-purple-800 border-purple-200" } },
  { time: "10:30 AM", field1: null, field2: { team: "U12 Lions vs Bears", color: "bg-green-100 text-green-800 border-green-200" }, field3: { team: "U16 Rovers vs United", color: "bg-amber-100 text-amber-800 border-amber-200" } },
  { time: "12:00 PM", field1: { team: "U8 Stars vs Comets", color: "bg-pink-100 text-pink-800 border-pink-200" }, field2: { team: "U10 Hawks vs Thunder", color: "bg-blue-100 text-blue-800 border-blue-200" }, field3: null },
  { time: "1:30 PM", field1: { team: "U14 Storm vs Lions", color: "bg-purple-100 text-purple-800 border-purple-200" }, field2: null, field3: { team: "U12 Bears vs Eagles", color: "bg-green-100 text-green-800 border-green-200" } },
  { time: "3:00 PM", field1: null, field2: { team: "U16 United vs Stars", color: "bg-amber-100 text-amber-800 border-amber-200" }, field3: { team: "U8 Comets vs Rovers", color: "bg-pink-100 text-pink-800 border-pink-200" } },
];

function BrowserMockup() {
  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-xl border border-gray-200 shadow-2xl shadow-black/10">
      {/* Browser chrome */}
      <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-100 px-4 py-2.5">
        <div className="flex gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="ml-4 flex-1 rounded-md bg-white px-3 py-1 text-xs text-gray-500">
          app.groundcontrol.io/schedule
        </div>
      </div>
      {/* App UI */}
      <div className="bg-white text-gray-900">
        {/* App header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2">
          <div className="flex items-center gap-2">
            <FieldLogo className="h-5 w-5" />
            <span className="text-sm font-semibold">GroundControl</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>Riverside Soccer Club</span>
            <div className="h-6 w-6 rounded-full bg-green-600 text-[10px] font-bold text-white flex items-center justify-center">JD</div>
          </div>
        </div>
        {/* Schedule toolbar */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-semibold">Saturday, Mar 15</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-green-700 px-2.5 py-1 text-[11px] font-medium text-white">Auto-Assign</div>
            <div className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] text-gray-500">Export</div>
          </div>
        </div>
        {/* Schedule grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-3 py-2 text-left font-medium text-gray-500 w-20">Time</th>
                <th className="px-3 py-2 text-left font-medium text-gray-500">
                  <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Main Field A</div>
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-500">
                  <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> North Pitch</div>
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-500">
                  <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> South Turf</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {scheduleData.map((row) => (
                <tr key={row.time} className="border-b border-gray-100">
                  <td className="px-3 py-2.5 font-medium text-gray-500 whitespace-nowrap">{row.time}</td>
                  {[row.field1, row.field2, row.field3].map((cell, ci) => (
                    <td key={ci} className="px-3 py-2.5">
                      {cell ? (
                        <div className={`inline-block rounded-md border px-2 py-1 text-[11px] font-medium ${cell.color}`}>
                          {cell.team}
                        </div>
                      ) : (
                        <span className="text-gray-300">&mdash;</span>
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

export default function LandingPage() {
  return (
    <div
      className="flex min-h-screen flex-col bg-background text-foreground"
      style={{
        '--background': 'oklch(0.27 0 0)',
        '--foreground': 'oklch(0.985 0 0)',
        '--card': 'oklch(0.33 0 0)',
        '--card-foreground': 'oklch(0.985 0 0)',
        '--popover': 'oklch(0.33 0 0)',
        '--popover-foreground': 'oklch(0.985 0 0)',
        '--primary': 'oklch(0.696 0.17 162.48)',
        '--primary-foreground': 'oklch(0.27 0 0)',
        '--secondary': 'oklch(0.38 0 0)',
        '--secondary-foreground': 'oklch(0.985 0 0)',
        '--muted': 'oklch(0.38 0 0)',
        '--muted-foreground': 'oklch(0.72 0 0)',
        '--accent': 'oklch(0.38 0 0)',
        '--accent-foreground': 'oklch(0.985 0 0)',
        '--border': 'oklch(1 0 0 / 14%)',
        '--input': 'oklch(1 0 0 / 15%)',
        '--ring': 'oklch(0.556 0 0)',
      } as React.CSSProperties}
    >
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <FieldLogo className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight">GroundControl</span>
          </Link>
          <nav className="ml-8 hidden items-center gap-6 md:flex">
            <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</a>
            <a href="#how-it-works" className="text-sm text-muted-foreground transition-colors hover:text-foreground">How It Works</a>
          </nav>
          <div className="ml-auto">
            <Button size="sm" className="bg-white text-gray-900 hover:bg-gray-100" asChild><Link href="/login">Sign In</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero with browser mockup */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-900/30 via-background to-background" />
        <div className="relative mx-auto max-w-6xl px-6 pt-20 pb-10 md:pt-28 md:pb-14">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-6">Field & Venue Management for Sports Clubs</Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Take control of every
              <span className="bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent"> field, game, and schedule</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              GroundControl gives sports clubs a single place to manage fields, schedule games, and auto-assign venues — so coordinators spend less time on spreadsheets and more time on the pitch.
            </p>
            <div className="relative z-20 mt-10">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100" asChild><Link href="/login">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
          </div>
          {/* Diagonal stacked mockups */}
          <div className="relative mt-4 mx-auto max-w-5xl" style={{ minHeight: '620px' }}>
            {/* Back: aerial SVG (top-left) */}
            <div className="absolute top-0 left-0 w-[92%] opacity-80 -rotate-2">
              <div className="overflow-hidden rounded-xl border bg-card/40 shadow-lg">
                <AerialAssignmentsSVG />
              </div>
            </div>
            {/* Front: schedule browser mockup (bottom-right) */}
            <div className="absolute bottom-0 right-0 w-[92%] z-10 rotate-3">
              <BrowserMockup />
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
              <Card key={feature.title} className="group relative overflow-hidden border bg-card/80 transition-shadow hover:shadow-lg">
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

      {/* Social proof / stats */}
      <section className="border-b py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Built for real clubs</h2>
            <p className="mt-4 text-muted-foreground">
              GroundControl is designed around the workflows sports coordinators actually use —
              imports, bulk assignments, and permission controls included.
            </p>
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
            <div className="mt-10">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100" asChild><Link href="/login">Get Started <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/20">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <FieldLogo className="h-5 w-5" />
            <span className="text-sm font-semibold">GroundControl</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground">
              Privacy &amp; Contact
            </Link>
            <p>&copy; {new Date().getFullYear()} GroundControl. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
