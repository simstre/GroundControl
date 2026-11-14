import type { Metadata } from "next";
import Link from "next/link";
import { FieldLogo } from "@/components/field-logo";

export const metadata: Metadata = {
  title: "Privacy & Contact — GroundControl",
  description: "How GroundControl collects, uses and protects your data, and how to reach us.",
};

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "What we collect",
    body: (
      <>
        <p>
          <strong>Account details.</strong> Your name, email address and, if you sign up with a
          password, a securely hashed copy of it. If you sign in with Google, Microsoft, Apple or
          Facebook, we receive your name, email address and profile picture from that provider.
        </p>
        <p>
          <strong>Club data.</strong> Everything you and your club add: clubs, members, roles and
          invitations (including invitees&apos; names and email addresses), fields, teams, coach
          names, games, schedules and assignments.
        </p>
        <p>
          <strong>Imports.</strong> Files you upload (CSV, Excel or PDF) and league website
          addresses you add, which we read to extract schedule data, plus a log of each import.
        </p>
        <p>
          <strong>Billing.</strong> Your subscription plan and status. Card details are entered
          directly with Stripe; we never see or store them.
        </p>
      </>
    ),
  },
  {
    title: "How we use it",
    body: (
      <p>
        To run the service: signing you in, showing your club&apos;s schedules to its members,
        assigning games to fields, importing schedules and managing your subscription. We
        don&apos;t use your data for advertising, and nothing is sold.
      </p>
    ),
  },
  {
    title: "Service providers",
    body: (
      <>
        <p>We share data only with the providers needed to run GroundControl:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Vercel</strong> hosts the app and processes requests, including IP addresses.
          </li>
          <li>
            <strong>Anthropic</strong> (Claude) processes uploaded files and league web pages to
            extract schedule data during imports.
          </li>
          <li>
            <strong>Stripe</strong> processes subscription payments.
          </li>
          <li>
            <strong>Google, Microsoft, Apple and Facebook</strong> handle sign-in if you choose
            them.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Cookies",
    body: (
      <p>
        We use only the cookies needed to keep you signed in and secure. There are no analytics or
        advertising cookies.
      </p>
    ),
  },
  {
    title: "Your choices and rights",
    body: (
      <p>
        You can update your name and email on your profile page. To access, export or delete your
        account or your club&apos;s data, email us from the address on your account and we&apos;ll
        take care of it. Depending on where you live, you may have further rights over your
        personal data; contact us to use them.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <FieldLogo className="h-6 w-6" />
            <span className="font-semibold">GroundControl</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-6 py-12">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Privacy &amp; Contact</h1>
          <p className="text-sm text-muted-foreground">Last updated September 24, 2026</p>
        </div>

        {sections.map((s) => (
          <section key={s.title} className="space-y-3">
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground [&_strong]:text-foreground">
              {s.body}
            </div>
          </section>
        ))}

        <section className="space-y-3 rounded-lg border bg-muted/20 p-6">
          <h2 className="text-lg font-semibold">Contact</h2>
          <p className="text-sm text-muted-foreground">
            Questions about this policy, your data, or GroundControl in general:{" "}
            <a
              href="https://github.com/simstre"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4"
            >
              github.com/simstre
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
