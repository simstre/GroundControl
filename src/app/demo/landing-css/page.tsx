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
  ClipboardList,
  Upload,
  Send,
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
    icon: ClipboardList,
    gradient: "from-green-500 to-emerald-600",
    glow: "bg-green-500/20",
    accent: "text-green-600",
    bgPattern: "radial-gradient(circle at 80% 20%, rgba(34,197,94,0.08) 0%, transparent 50%)",
  },
  {
    step: "2",
    title: "Import your games",
    description: "Create games manually or import an entire season schedule from a spreadsheet.",
    icon: Upload,
    gradient: "from-blue-500 to-cyan-600",
    glow: "bg-blue-500/20",
    accent: "text-blue-600",
    bgPattern: "radial-gradient(circle at 20% 80%, rgba(59,130,246,0.08) 0%, transparent 50%)",
  },
  {
    step: "3",
    title: "Assign & publish",
    description: "Run auto-assignment or drag-and-drop games onto fields, then share the schedule.",
    icon: Send,
    gradient: "from-amber-500 to-orange-600",
    glow: "bg-amber-500/20",
    accent: "text-amber-600",
    bgPattern: "radial-gradient(circle at 80% 80%, rgba(245,158,11,0.08) 0%, transparent 50%)",
  },
];

export default function LandingCSSPage() {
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

      {/* Hero with CSS gradient orbs and dot grid */}
      <section className="relative overflow-hidden border-b">
        {/* Dot grid background */}
        <div
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage: "radial-gradient(circle, #16a34a 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        {/* Gradient orbs */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-green-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-20 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-teal-300/20 blur-3xl" />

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
      </section>

      {/* Features with glowing gradient cards */}
      <section id="features" className="border-b py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to manage your grounds</h2>
            <p className="mt-4 text-muted-foreground">From field inventory to game-day schedules, GroundControl handles the logistics so your club runs smoothly.</p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="group relative overflow-hidden border bg-card/50 transition-shadow hover:shadow-lg">
                {/* Gradient glow on hover */}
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

      {/* How It Works — gradient-accented cards */}
      <section id="how-it-works" className="border-b py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Up and running in three steps</h2>
            <p className="mt-4 text-muted-foreground">No lengthy setup. Import your data and start assigning fields in minutes.</p>
          </div>
          <div className="relative mt-16 grid gap-8 md:grid-cols-3">
            {/* Connecting line (desktop) */}
            <div className="pointer-events-none absolute left-[16.6%] right-[16.6%] top-[60px] hidden h-px bg-gradient-to-r from-green-600/40 via-blue-500/40 to-amber-500/40 md:block" />

            {steps.map((item) => (
              <div
                key={item.step}
                className="group relative overflow-hidden rounded-2xl border bg-card p-8 text-center transition-all hover:shadow-xl hover:-translate-y-1"
                style={{ backgroundImage: item.bgPattern }}
              >
                {/* Glow blob */}
                <div className={`pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full ${item.glow} blur-2xl transition-opacity group-hover:opacity-100 opacity-60`} />

                {/* Step number badge */}
                <div className="relative mx-auto mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground ring-2 ring-border">
                  {item.step}
                </div>

                {/* Icon with gradient background */}
                <div className={`relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} shadow-lg`}>
                  <item.icon className="h-7 w-7 text-white" />
                </div>

                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>

                {/* Bottom accent bar */}
                <div className={`mx-auto mt-6 h-1 w-12 rounded-full bg-gradient-to-r ${item.gradient} opacity-60 transition-all group-hover:w-20 group-hover:opacity-100`} />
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
              <div key={item.label} className="group rounded-xl border bg-card p-6 text-center transition-all hover:border-green-300 hover:shadow-md hover:shadow-green-100">
                <CheckCircle2 className="mx-auto h-6 w-6 text-green-600 transition-transform group-hover:scale-110" />
                <p className="mt-3 font-semibold">{item.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA with gradient background */}
      <section className="relative overflow-hidden py-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-green-50 via-background to-emerald-50" />
        <div className="relative mx-auto max-w-6xl px-6">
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
