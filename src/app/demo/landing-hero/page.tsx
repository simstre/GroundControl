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

/* ---------- Large aerial SVG sports complex ---------- */

function AerialComplexSVG() {
  return (
    <svg viewBox="0 0 800 420" className="w-full" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
        <linearGradient id="turf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>

      {/* Sky / ground */}
      <rect width="800" height="420" fill="url(#sky)" />
      <rect y="60" width="800" height="360" fill="#86efac" opacity="0.3" />

      {/* Parking lot */}
      <rect x="20" y="340" width="180" height="60" rx="4" fill="#94a3b8" opacity="0.5" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={`car-${i}`} x={30 + i * 24} y={352} width="16" height="10" rx="2" fill={["#3b82f6", "#ef4444", "#f59e0b", "#8b5cf6", "#10b981", "#f97316", "#6366f1"][i]} opacity="0.7" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={`car2-${i}`} x={36 + i * 24} y={374} width="16" height="10" rx="2" fill={["#ec4899", "#14b8a6", "#a855f7", "#f43f5e", "#0ea5e9", "#84cc16"][i]} opacity="0.7" />
      ))}
      <text x="110" y="410" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="500">PARKING</text>

      {/* === Main soccer field (large, left-center) === */}
      <rect x="40" y="80" width="320" height="200" rx="4" fill="url(#grass)" />
      {/* Mow stripes */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={`stripe-${i}`} x="40" y={80 + i * 25} width="320" height="12.5" fill="#15803d" opacity="0.25" />
      ))}
      {/* Field markings */}
      <rect x="54" y="94" width="292" height="172" rx="2" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" />
      <line x1="200" y1="94" x2="200" y2="266" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
      <circle cx="200" cy="180" r="28" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2" />
      <circle cx="200" cy="180" r="2.5" fill="rgba(255,255,255,0.7)" />
      {/* Penalty areas */}
      <rect x="54" y="140" width="50" height="80" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <rect x="296" y="140" width="50" height="80" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      {/* Goals */}
      <rect x="48" y="168" width="6" height="24" fill="none" stroke="white" strokeWidth="1.5" />
      <rect x="346" y="168" width="6" height="24" fill="none" stroke="white" strokeWidth="1.5" />
      <text x="200" y="295" textAnchor="middle" fill="#15803d" fontSize="10" fontWeight="600">Main Field A — 110m</text>

      {/* === Two smaller fields (right side, stacked) === */}
      {/* Top small field */}
      <rect x="420" y="80" width="170" height="110" rx="3" fill="url(#turf)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`sm1-${i}`} x="420" y={80 + i * 27.5} width="170" height="13.75" fill="#16a34a" opacity="0.2" />
      ))}
      <rect x="430" y="90" width="150" height="90" rx="1.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
      <line x1="505" y1="90" x2="505" y2="180" stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" />
      <circle cx="505" cy="135" r="14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
      <text x="505" y="203" textAnchor="middle" fill="#15803d" fontSize="9" fontWeight="600">North Pitch — 70m</text>

      {/* Bottom small field */}
      <rect x="420" y="220" width="170" height="110" rx="3" fill="url(#grass)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`sm2-${i}`} x="420" y={220 + i * 27.5} width="170" height="13.75" fill="#15803d" opacity="0.25" />
      ))}
      <rect x="430" y="230" width="150" height="90" rx="1.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
      <line x1="505" y1="230" x2="505" y2="320" stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" />
      <circle cx="505" cy="275" r="14" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
      <text x="505" y="343" textAnchor="middle" fill="#15803d" fontSize="9" fontWeight="600">South Turf — 70m</text>

      {/* === Indoor court (right side) === */}
      <rect x="640" y="80" width="130" height="170" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
      {/* Court lines */}
      <rect x="654" y="94" width="102" height="142" rx="1.5" fill="none" stroke="#94a3b8" strokeWidth="1" />
      <line x1="654" y1="165" x2="756" y2="165" stroke="#94a3b8" strokeWidth="0.8" />
      <circle cx="705" cy="165" r="16" fill="none" stroke="#94a3b8" strokeWidth="0.8" />
      {/* Roof shading */}
      <rect x="640" y="80" width="130" height="18" rx="4" fill="#cbd5e1" opacity="0.4" />
      <text x="705" y="268" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="600">Indoor Gym</text>

      {/* === Clubhouse === */}
      <rect x="640" y="290" width="130" height="60" rx="4" fill="#fef3c7" stroke="#fbbf24" strokeWidth="1.2" />
      <rect x="660" y="310" width="20" height="20" rx="2" fill="#fcd34d" opacity="0.5" />
      <rect x="695" y="310" width="20" height="20" rx="2" fill="#fcd34d" opacity="0.5" />
      <rect x="730" y="310" width="20" height="20" rx="2" fill="#fcd34d" opacity="0.5" />
      <text x="705" y="368" textAnchor="middle" fill="#92400e" fontSize="9" fontWeight="600">Clubhouse</text>

      {/* === Paths / roads === */}
      <line x1="360" y1="180" x2="420" y2="135" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />
      <line x1="360" y1="180" x2="420" y2="275" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />
      <line x1="590" y1="165" x2="640" y2="165" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />
      <line x1="200" y1="280" x2="200" y2="340" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" opacity="0.5" />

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

      {/* Scheduled-game badges */}
      <g>
        <rect x="160" y="155" width="80" height="18" rx="9" fill="#3b82f6" opacity="0.9" />
        <text x="200" y="168" textAnchor="middle" fill="white" fontSize="9" fontWeight="600">5 games today</text>
      </g>
      <g>
        <rect x="468" y="118" width="74" height="16" rx="8" fill="#f59e0b" opacity="0.9" />
        <text x="505" y="130" textAnchor="middle" fill="white" fontSize="8" fontWeight="600">3 games today</text>
      </g>
      <g>
        <rect x="468" y="258" width="74" height="16" rx="8" fill="#8b5cf6" opacity="0.9" />
        <text x="505" y="270" textAnchor="middle" fill="white" fontSize="8" fontWeight="600">2 games today</text>
      </g>
    </svg>
  );
}

export default function LandingHeroPage() {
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

      {/* Hero with large aerial SVG */}
      <section className="relative overflow-hidden border-b">
        {/* Aerial complex as full-width background illustration */}
        <div className="absolute inset-0 opacity-[0.12]">
          <AerialComplexSVG />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/90 to-background" />

        <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-36">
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
        </div>

        {/* Full aerial complex below hero text */}
        <div className="relative mx-auto max-w-5xl px-6 pb-16">
          <div className="overflow-hidden rounded-xl border bg-card/60 shadow-xl">
            <AerialComplexSVG />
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
              <Card key={feature.title} className="border bg-card/50">
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-green-700/10">
                    <feature.icon className="h-5 w-5 text-green-700" />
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
            {steps.map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-700 text-lg font-bold text-white">{item.step}</div>
                <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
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
