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
  },
  {
    icon: CalendarDays,
    title: "Game Scheduling",
    description:
      "Create and organize games with full details — teams, dates, age groups, and divisions. Import schedules from Excel or PDF in seconds.",
  },
  {
    icon: Zap,
    title: "Auto-Assignment",
    description:
      "Let the engine match games to fields automatically based on size, surface, availability, and constraints. Review and adjust before confirming.",
  },
  {
    icon: Users,
    title: "Team Coordination",
    description:
      "Manage teams, members, and roles across your club. Invite coordinators, assign permissions, and keep everyone on the same page.",
  },
  {
    icon: FileSpreadsheet,
    title: "Data Import",
    description:
      "Bring in existing schedules and field inventories from PDF and Excel files. No manual re-entry required.",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    description:
      "Control who can view, edit, or manage fields, games, and settings with granular role-based permissions per club.",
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

/* ---------- SVG illustrations ---------- */

function FieldDiagramSVG() {
  return (
    <svg viewBox="0 0 600 340" className="w-full max-w-2xl mx-auto" aria-hidden="true">
      {/* Pitch outline */}
      <rect x="30" y="20" width="540" height="300" rx="6" fill="#16a34a" />
      {/* Mow stripes */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <rect key={i} x="30" y={20 + i * 33.3} width="540" height="16.65" fill="#15803d" opacity="0.4" />
      ))}
      {/* Boundary */}
      <rect x="50" y="40" width="500" height="260" rx="2" fill="none" stroke="white" strokeWidth="2" />
      {/* Center line */}
      <line x1="300" y1="40" x2="300" y2="300" stroke="white" strokeWidth="2" />
      {/* Center circle */}
      <circle cx="300" cy="170" r="50" fill="none" stroke="white" strokeWidth="2" />
      <circle cx="300" cy="170" r="3" fill="white" />
      {/* Left penalty area */}
      <rect x="50" y="100" width="80" height="140" fill="none" stroke="white" strokeWidth="2" />
      <rect x="50" y="130" width="40" height="80" fill="none" stroke="white" strokeWidth="1.5" />
      <circle cx="105" cy="170" r="3" fill="white" />
      {/* Right penalty area */}
      <rect x="470" y="100" width="80" height="140" fill="none" stroke="white" strokeWidth="2" />
      <rect x="510" y="130" width="40" height="80" fill="none" stroke="white" strokeWidth="1.5" />
      <circle cx="495" cy="170" r="3" fill="white" />
      {/* Corner arcs */}
      <path d="M 50 50 A 10 10 0 0 1 60 40" fill="none" stroke="white" strokeWidth="1.5" />
      <path d="M 540 40 A 10 10 0 0 1 550 50" fill="none" stroke="white" strokeWidth="1.5" />
      <path d="M 50 290 A 10 10 0 0 0 60 300" fill="none" stroke="white" strokeWidth="1.5" />
      <path d="M 540 300 A 10 10 0 0 0 550 290" fill="none" stroke="white" strokeWidth="1.5" />
      {/* Dimension labels */}
      <text x="300" y="328" textAnchor="middle" fill="#15803d" fontSize="12" fontWeight="600">110 × 70 m</text>
      {/* Pins for scheduled games */}
      <g>
        <circle cx="150" cy="120" r="14" fill="#f59e0b" opacity="0.9" />
        <text x="150" y="125" textAnchor="middle" fill="white" fontSize="12" fontWeight="700">3</text>
      </g>
      <g>
        <circle cx="450" cy="200" r="14" fill="#3b82f6" opacity="0.9" />
        <text x="450" y="205" textAnchor="middle" fill="white" fontSize="12" fontWeight="700">5</text>
      </g>
      <g>
        <circle cx="300" cy="80" r="14" fill="#ef4444" opacity="0.9" />
        <text x="300" y="85" textAnchor="middle" fill="white" fontSize="12" fontWeight="700">2</text>
      </g>
    </svg>
  );
}

function FeatureMiniSVG({ type }: { type: string }) {
  switch (type) {
    case "MapPin":
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <rect x="10" y="10" width="60" height="40" rx="3" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <line x1="40" y1="10" x2="40" y2="50" stroke="#16a34a" strokeWidth="1" strokeDasharray="3 2" />
          <circle cx="40" cy="30" r="8" fill="none" stroke="#16a34a" strokeWidth="1.5" />
          <circle cx="40" cy="60" r="4" fill="#16a34a" />
          <line x1="40" y1="56" x2="40" y2="50" stroke="#16a34a" strokeWidth="1.5" />
        </svg>
      );
    case "CalendarDays":
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <rect x="10" y="16" width="60" height="52" rx="4" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <rect x="10" y="16" width="60" height="14" rx="4" fill="#16a34a" />
          <line x1="26" y1="10" x2="26" y2="22" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
          <line x1="54" y1="10" x2="54" y2="22" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect key={`${r}-${c}`} x={18 + c * 14} y={36 + r * 8} width="8" height="4" rx="1" fill="#16a34a" opacity={r === 1 && c === 2 ? 1 : 0.3} />
            ))
          )}
        </svg>
      );
    case "Zap":
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <polygon points="44,10 24,44 38,44 34,70 58,34 42,34" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case "Users":
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <circle cx="30" cy="28" r="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <path d="M12 62 C12 48 48 48 48 62" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <circle cx="52" cy="24" r="8" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.2" />
          <path d="M38 58 C38 46 66 46 66 58" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.2" />
        </svg>
      );
    case "FileSpreadsheet":
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <rect x="16" y="8" width="48" height="64" rx="4" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <line x1="16" y1="24" x2="64" y2="24" stroke="#16a34a" strokeWidth="1" />
          <line x1="36" y1="24" x2="36" y2="72" stroke="#16a34a" strokeWidth="1" />
          {[0, 1, 2, 3].map((r) => (
            <line key={r} x1="16" y1={36 + r * 10} x2="64" y2={36 + r * 10} stroke="#16a34a" strokeWidth="0.5" opacity="0.5" />
          ))}
        </svg>
      );
    case "Shield":
      return (
        <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
          <path d="M40 8 L64 22 V44 C64 60 40 72 40 72 C40 72 16 60 16 44 V22 Z" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <polyline points="28,40 36,50 54,30" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

/* ---------- How It Works step SVGs ---------- */

function StepSVGSpreadsheet() {
  return (
    <svg viewBox="0 0 200 140" className="w-full max-w-[200px]" aria-hidden="true">
      {/* Document body */}
      <rect x="20" y="10" width="160" height="120" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
      {/* Header row */}
      <rect x="20" y="10" width="160" height="22" rx="6" fill="#16a34a" />
      <rect x="20" y="26" width="160" height="6" fill="#16a34a" />
      <text x="36" y="25" fill="white" fontSize="9" fontWeight="600">Field Name</text>
      <text x="100" y="25" fill="white" fontSize="9" fontWeight="600">Surface</text>
      <text x="148" y="25" fill="white" fontSize="9" fontWeight="600">Size</text>
      {/* Divider lines */}
      <line x1="92" y1="10" x2="92" y2="130" stroke="#bbf7d0" strokeWidth="1" />
      <line x1="140" y1="10" x2="140" y2="130" stroke="#bbf7d0" strokeWidth="1" />
      {/* Row 1 */}
      <text x="36" y="48" fill="#15803d" fontSize="8">Main Field A</text>
      <text x="100" y="48" fill="#4ade80" fontSize="8">Grass</text>
      <text x="148" y="48" fill="#4ade80" fontSize="8">110x70</text>
      <line x1="20" y1="54" x2="180" y2="54" stroke="#dcfce7" strokeWidth="1" />
      {/* Row 2 */}
      <text x="36" y="68" fill="#15803d" fontSize="8">North Pitch</text>
      <text x="100" y="68" fill="#4ade80" fontSize="8">Turf</text>
      <text x="148" y="68" fill="#4ade80" fontSize="8">90x60</text>
      <line x1="20" y1="74" x2="180" y2="74" stroke="#dcfce7" strokeWidth="1" />
      {/* Row 3 */}
      <text x="36" y="88" fill="#15803d" fontSize="8">South Turf</text>
      <text x="100" y="88" fill="#4ade80" fontSize="8">Turf</text>
      <text x="148" y="88" fill="#4ade80" fontSize="8">100x65</text>
      <line x1="20" y1="94" x2="180" y2="94" stroke="#dcfce7" strokeWidth="1" />
      {/* Row 4 */}
      <text x="36" y="108" fill="#15803d" fontSize="8">Indoor Gym</text>
      <text x="100" y="108" fill="#4ade80" fontSize="8">Wood</text>
      <text x="148" y="108" fill="#4ade80" fontSize="8">40x20</text>
      <line x1="20" y1="114" x2="180" y2="114" stroke="#dcfce7" strokeWidth="1" />
      {/* Row indicator dots */}
      <circle cx="28" cy="46" r="2.5" fill="#16a34a" />
      <circle cx="28" cy="66" r="2.5" fill="#16a34a" />
      <circle cx="28" cy="86" r="2.5" fill="#16a34a" />
      <circle cx="28" cy="106" r="2.5" fill="#16a34a" />
    </svg>
  );
}

function StepSVGCalendar() {
  return (
    <svg viewBox="0 0 200 160" className="w-full max-w-[200px]" aria-hidden="true">
      {/* Calendar body */}
      <rect x="20" y="20" width="160" height="125" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
      {/* Calendar header */}
      <rect x="20" y="20" width="160" height="24" rx="6" fill="#16a34a" />
      <rect x="20" y="38" width="160" height="6" fill="#16a34a" />
      <text x="100" y="37" textAnchor="middle" fill="white" fontSize="10" fontWeight="600">March 2026</text>
      {/* Hangers */}
      <line x1="55" y1="14" x2="55" y2="28" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="145" y1="14" x2="145" y2="28" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
      {/* Day labels */}
      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
        <text key={i} x={34 + i * 21} y="56" textAnchor="middle" fill="#15803d" fontSize="7" fontWeight="600">{d}</text>
      ))}
      {/* Day grid */}
      {[
        [null, null, null, null, null, null, 1],
        [2, 3, 4, 5, 6, 7, 8],
        [9, 10, 11, 12, 13, 14, 15],
        [16, 17, 18, 19, 20, 21, 22],
        [23, 24, 25, 26, 27, 28, 29],
      ].map((week, wi) =>
        week.map((day, di) => {
          if (!day) return null;
          const hasGame = [1, 7, 8, 14, 15, 21, 22].includes(day);
          return (
            <g key={`${wi}-${di}`}>
              {hasGame && (
                <rect x={26 + di * 21} y={60 + wi * 17} width="16" height="14" rx="3" fill="#bbf7d0" />
              )}
              <text
                x={34 + di * 21}
                y={71 + wi * 17}
                textAnchor="middle"
                fill={hasGame ? "#15803d" : "#86efac"}
                fontSize="8"
                fontWeight={hasGame ? "700" : "400"}
              >
                {day}
              </text>
            </g>
          );
        })
      )}
      {/* Arrow: game being placed */}
      <path d="M175 80 L190 80 L190 110 L185 110" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" markerEnd="url(#arrowCal)" />
      <defs>
        <marker id="arrowCal" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6" fill="#f59e0b" />
        </marker>
      </defs>
      <rect x="182" y="104" width="16" height="10" rx="2" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
      <text x="190" y="112" textAnchor="middle" fill="#f59e0b" fontSize="6" fontWeight="700">G</text>
    </svg>
  );
}

function StepSVGPublish() {
  return (
    <svg viewBox="0 0 200 140" className="w-full max-w-[200px]" aria-hidden="true">
      {/* Field grid - 2x2 */}
      {[0, 1].map((r) =>
        [0, 1].map((c) => (
          <g key={`${r}-${c}`}>
            <rect x={24 + c * 80} y={14 + r * 56} width="72" height="48" rx="4" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
            {/* Mini field lines */}
            <rect x={30 + c * 80} y={20 + r * 56} width="60" height="36" rx="2" fill="#dcfce7" />
            <line x1={60 + c * 80} y1={20 + r * 56} x2={60 + c * 80} y2={56 + r * 56} stroke="#bbf7d0" strokeWidth="1" />
            {/* Field label */}
            <text x={60 + c * 80} y={42 + r * 56} textAnchor="middle" fill="#15803d" fontSize="7" fontWeight="600">
              {["Field A", "Field B", "Field C", "Field D"][r * 2 + c]}
            </text>
          </g>
        ))
      )}
      {/* Checkmarks on assigned fields */}
      {[
        [60, 26], [140, 26], [60, 82],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="8" fill="#16a34a" />
          <polyline points={`${cx! - 3},${cy} ${cx! - 1},${cy! + 3} ${cx! + 4},${cy! - 3}`} fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {/* Publish arrow */}
      <line x1="100" y1="128" x2="100" y2="140" stroke="#16a34a" strokeWidth="0" />
      <g transform="translate(100, 132)">
        <rect x="-30" y="-8" width="60" height="16" rx="8" fill="#16a34a" />
        <text x="0" y="4" textAnchor="middle" fill="white" fontSize="8" fontWeight="600">Publish</text>
      </g>
      {/* Upward arrow from button */}
      <path d="M100 124 L100 117" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M96 120 L100 115 L104 120" fill="none" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const featureIconNames = ["MapPin", "CalendarDays", "Zap", "Users", "FileSpreadsheet", "Shield"];

export default function LandingSVGPage() {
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

      {/* Hero with SVG field diagram */}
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
          {/* SVG field diagram */}
          <div className="mt-14 rounded-xl border bg-card/60 p-6 shadow-lg">
            <FieldDiagramSVG />
          </div>
        </div>
      </section>

      {/* Features with mini SVGs */}
      <section id="features" className="border-b py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to manage your grounds</h2>
            <p className="mt-4 text-muted-foreground">From field inventory to game-day schedules, GroundControl handles the logistics so your club runs smoothly.</p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <Card key={feature.title} className="border bg-card/50">
                <CardContent className="pt-6">
                  <div className="mb-2">
                    <FeatureMiniSVG type={featureIconNames[i]} />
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
            {steps.map((item, i) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-700 text-lg font-bold text-white">{item.step}</div>
                <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                <div className="mx-auto mt-5 flex justify-center">
                  {i === 0 && <StepSVGSpreadsheet />}
                  {i === 1 && <StepSVGCalendar />}
                  {i === 2 && <StepSVGPublish />}
                </div>
              </div>
            ))}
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
