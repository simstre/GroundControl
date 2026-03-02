# Field Manager

A multi-tenant sports field management SaaS for scheduling games, managing field allotments, and automating game-to-field assignments with AI-powered data import and league scraping.

Built with Next.js 16, React 19, Prisma, SQLite, and Claude AI.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Authentication](#authentication)
- [Architecture](#architecture)
- [Route Structure](#route-structure)
- [Permissions & Roles](#permissions--roles)
- [Import System](#import-system)
- [Auto-Assignment Engine](#auto-assignment-engine)
- [League Scraping](#league-scraping)
- [Billing](#billing)
- [Field Zones](#field-zones)
- [API Reference](#api-reference)

---

## Features

- **Multi-tenant clubs** with role-based access control (master, scheduler, viewer, custom roles)
- **Field inventory** with type, size, lighting, coverage, and amenities tracking
- **Field allotment management** for scheduling available time slots across venues
- **Game scheduling** with team management, game types, and field requirements
- **AI-powered import** for CSV, Excel, and PDF files using Claude Haiku — automatically maps columns and normalizes dates/times
- **URL import** for game schedules — paste a league website URL and AI extracts the schedule
- **Auto-assignment engine** that matches games to field allotments using a scoring algorithm with coach proximity, priority-based ordering, and zone conflict detection
- **League scraping** with periodic background scraping of external league websites, AI-powered data extraction, and automatic game deduplication
- **OAuth authentication** via Google, Microsoft Entra ID, Apple, Facebook, plus email/password
- **Stripe billing** with subscription management and customer portal
- **Member invitations** with token-based invite links and role assignment
- **Drag-and-drop assignment board** for manual game-to-field placement
- **Schedule calendar** with day/week/month views

---

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16.1.6 (App Router) |
| UI | React 19, TypeScript 5, Tailwind CSS 4 |
| Components | Shadcn/UI, Radix UI, Lucide icons |
| Database | SQLite via Prisma 7.4 + Better-SQLite3 |
| Auth | NextAuth 5 (OAuth + Credentials) |
| AI | Anthropic SDK (Claude Haiku 4.5) |
| Payments | Stripe SDK 20.4 |
| Forms | React Hook Form + Zod validation |
| File Parsing | XLSX (Excel/CSV), pdf-parse (PDF) |
| Passwords | bcryptjs |
| Dates | date-fns |
| Notifications | Sonner toasts |

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
git clone <repo-url>
cd field-manager
npm install
```

### Database Setup

```bash
# Run migrations
npm run db:migrate

# Seed with sample data (admin user + default club)
npm run db:seed
```

The seed creates:
- **Admin user**: `admin@club.local` / `Admin123!`
- **Default Club** with three roles (Master, Scheduler, Viewer)

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

---

## Environment Variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL="file:./prisma/dev.db"

# Auth
AUTH_SECRET="<random-secret-for-jwt-encryption>"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""

# Microsoft Entra ID OAuth (optional)
AUTH_MICROSOFT_ENTRA_ID_ID=""
AUTH_MICROSOFT_ENTRA_ID_SECRET=""

# Apple OAuth (optional)
AUTH_APPLE_ID=""
AUTH_APPLE_SECRET=""

# Facebook OAuth (optional)
AUTH_FACEBOOK_ID=""
AUTH_FACEBOOK_SECRET=""

# Anthropic AI (smart import + league scraping)
ANTHROPIC_API_KEY=""

# Stripe Billing (optional)
STRIPE_SECRET_KEY=""
STRIPE_PUBLISHABLE_KEY=""
STRIPE_WEBHOOK_SECRET=""
STRIPE_PRO_PRICE_ID=""

# Cron Security (optional)
CRON_SECRET=""
```

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | SQLite file path |
| `AUTH_SECRET` | Yes | Session encryption key |
| `NEXTAUTH_URL` | Yes | App base URL for auth redirects |
| `AUTH_GOOGLE_*` | For Google SSO | Google Cloud Console credentials |
| `AUTH_MICROSOFT_ENTRA_ID_*` | For Microsoft SSO | Azure Portal app registration |
| `AUTH_APPLE_*` | For Apple SSO | Apple Developer Portal service ID |
| `AUTH_FACEBOOK_*` | For Facebook SSO | Meta for Developers app |
| `ANTHROPIC_API_KEY` | For AI features | [Anthropic Console](https://console.anthropic.com/settings/keys) API key |
| `STRIPE_*` | For billing | Stripe Dashboard keys and price ID |
| `CRON_SECRET` | For secured cron | Bearer token for `/api/cron/*` endpoints |

---

## Database

### Provider

SQLite with the Better-SQLite3 adapter via Prisma ORM. The database file lives at `prisma/dev.db`.

### Schema Overview

```
User ──< ClubMembership >── Club ──< ClubRole
                              │
              ┌───────────────┼───────────────┐
              │               │               │
            Field          Team            Game
              │               │             │   │
        FieldAllotment    (home/away)  GameAssignment
              │                              │
              └──────────────────────────────┘

Club ──< LeagueSource ──< LeagueScrapeLog
Club ──< ImportLog
Club ──< AutoAssignRun
Club ──< Payment
Club ──< ClubInvite
```

### Key Models

| Model | Purpose |
|---|---|
| `User` | Authentication, profile, active club tracking |
| `Club` | Multi-tenant organization |
| `ClubRole` | Custom role with JSON permissions array |
| `ClubMembership` | User-to-club link with role and status |
| `ClubInvite` | Token-based invite with 7-day expiry |
| `Field` | Venue with type, size, amenities, lighting |
| `FieldAllotment` | Available time slot on a field |
| `Team` | Team with division, age, gender, coach name |
| `Game` | Scheduled match with field requirements and priority |
| `GameAssignment` | Game placed on a field allotment with zone info |
| `ImportLog` | File/URL import history |
| `AutoAssignRun` | Auto-assignment run history with config/results |
| `Payment` | Stripe subscription tracking |
| `LeagueSource` | External league URL to scrape |
| `LeagueScrapeLog` | Per-scrape results and timing |

### Commands

```bash
npm run db:migrate   # Apply pending migrations
npm run db:seed      # Seed database with default data
npm run db:reset     # Reset database and re-apply migrations
```

---

## Authentication

NextAuth 5 with JWT session strategy.

### Providers

| Provider | Type | Notes |
|---|---|---|
| Google | OAuth | Configured and working |
| Microsoft Entra ID | OAuth | Requires Azure app registration |
| Apple | OAuth | Requires Apple Developer setup |
| Facebook | OAuth | Requires Meta app setup |
| Credentials | Email/Password | bcrypt hashed, Zod-validated |

### Auth Flow

1. User signs up via `/signup` (credentials) or clicks OAuth button on `/login`
2. OAuth users are auto-created in the database on first sign-in
3. After login, users without an active club are redirected to `/onboarding`
4. At onboarding, users either create a new club or join via invite code
5. JWT token carries `userId` and `activeClubId` for all subsequent requests

### Helpers

```typescript
import { auth } from "@/lib/auth";
import { requireClub, requirePermission } from "@/lib/auth-helpers";

// In server components or actions:
const session = await auth();                          // Get session
const ctx = await requireClub();                       // Require active club
const ctx = await requirePermission("fields.manage");  // Require permission
```

---

## Architecture

### Patterns

- **Multi-tenancy**: All data tables include `clubId` — queries are scoped to the active club
- **Server Actions**: All mutations go through `"use server"` functions in `src/lib/actions/`
- **Permission guards**: Actions call `requirePermission()` before executing
- **Progressive enhancement**: Smart AI parsing falls back to manual column mapping
- **Zone-based scheduling**: Fields can be subdivided; multiple games share one allotment via zones
- **Webhook-driven billing**: Stripe webhooks keep payment status in sync

### Directory Structure

```
src/
├── app/
│   ├── (app)/              # Protected routes (require auth + club)
│   │   ├── assignments/    # Assignment board + auto-assign
│   │   ├── dashboard/      # Main dashboard
│   │   ├── fields/         # Field CRUD + import
│   │   ├── games/          # Game CRUD + import
│   │   ├── profile/        # User profile
│   │   └── settings/       # Club, members, roles, billing, league sources
│   ├── api/
│   │   ├── auth/           # NextAuth handlers
│   │   ├── cron/           # Background job endpoints
│   │   ├── parse-pdf/      # PDF text extraction
│   │   ├── parse-smart/    # AI-powered document parsing
│   │   ├── upload/         # File upload (logos)
│   │   └── webhooks/       # Stripe webhooks
│   ├── invite/             # Public invite acceptance
│   ├── login/              # Login page
│   ├── onboarding/         # Post-signup club setup
│   └── signup/             # Registration page
├── components/
│   ├── assignments/        # Assignment board, auto-assign wizard
│   ├── fields/             # Field forms, visualization
│   ├── games/              # Game forms, table
│   ├── import/             # Import wizard
│   ├── schedule/           # Calendar view
│   ├── settings/           # Settings panels
│   └── ui/                 # Shadcn/UI primitives
├── lib/
│   ├── actions/            # Server actions (12 files)
│   ├── assignment-engine.ts # Scoring algorithm
│   ├── auto-assign.ts      # Auto-assignment orchestrator
│   ├── auth.ts             # NextAuth configuration
│   ├── auth-helpers.ts     # Club context + permission helpers
│   ├── db.ts               # Prisma client singleton
│   ├── parsers.ts          # File parsing + smart parse clients
│   ├── permissions.ts      # Permission definitions
│   ├── scraper.ts          # League scraping engine
│   ├── stripe.ts           # Stripe client
│   └── zone-presets.ts     # Field zone definitions
├── middleware.ts            # Route protection
└── types/                   # TypeScript declarations
```

---

## Route Structure

### Public

| Route | Description |
|---|---|
| `/` | Landing page |
| `/login` | Sign in (OAuth + credentials) |
| `/signup` | Create account |
| `/onboarding` | Create or join a club |
| `/invite/[token]` | Accept a club invitation |

### Protected (requires auth + active club)

| Route | Description |
|---|---|
| `/dashboard` | Schedule overview calendar |
| `/fields` | Field inventory list |
| `/fields/new` | Create field |
| `/fields/[id]` | View field details |
| `/fields/[id]/edit` | Edit field |
| `/fields/import` | Import field allotments |
| `/games` | Games list/table |
| `/games/new` | Create game |
| `/games/[id]` | View game details |
| `/games/import` | Import game schedule |
| `/assignments` | Drag-and-drop assignment board |
| `/assignments/auto` | Auto-assign wizard |
| `/profile` | User profile settings |
| `/settings` | Settings overview |
| `/settings/club-profile` | Club name and logo |
| `/settings/members` | Member management and invites |
| `/settings/roles` | Role and permission editor |
| `/settings/billing` | Stripe subscription management |
| `/settings/league-sources` | League scraping configuration |

---

## Permissions & Roles

### Permission Keys

| Permission | Description |
|---|---|
| `clubs.manage` | Edit club settings (name, logo) |
| `members.manage` | Invite, suspend, remove members |
| `roles.manage` | Create/edit/delete roles |
| `fields.manage` | CRUD fields and allotments |
| `games.manage` | CRUD games |
| `assignments.manage` | Assign games, run auto-assign |
| `billing.manage` | Manage Stripe subscription |
| `schedule.view` | View schedule calendar |
| `import.manage` | Import files and manage league sources |

### Default Roles

| Role | Permissions |
|---|---|
| **Master** | All permissions |
| **Scheduler** | fields, games, assignments, schedule.view, import |
| **Viewer** | schedule.view only |

Custom roles can be created with any combination of permissions.

---

## Import System

### File Import

Supports CSV, Excel (.xlsx/.xls), and PDF files.

**Smart parsing flow** (AI-powered):
1. User uploads a file in the import wizard
2. File is sent to `/api/parse-smart` which extracts text and sends it to Claude Haiku
3. AI returns structured JSON with normalized dates (YYYY-MM-DD) and times (HH:mm 24h)
4. Column mapping step is skipped — user goes directly to preview
5. If AI parsing fails, falls back to basic column-based parsing with manual mapping

**Basic parsing flow** (fallback):
1. File parsed into headers + rows (CSV/Excel via XLSX library, PDF via pdf-parse)
2. User maps source columns to target fields
3. Auto-detection matches common column name variations

### URL Import (Game Schedules)

For game imports, users can paste a league website URL:
1. URL is fetched server-side, HTML stripped to text
2. Text sent to Claude Haiku for schedule extraction
3. Extracted games are presented for review

### Target Schemas

**Field Allotments**: fieldName, date, startTime, endTime, durationMin

**Game Schedules**: title, homeTeam, awayTeam, date, startTime, endTime, durationMin, gameType, requiredFieldType, requiredFieldSize

---

## Auto-Assignment Engine

The auto-assignment system matches unassigned games to available field allotments.

### Scoring Algorithm

Each game is scored against every compatible allotment:

| Factor | Points | Condition |
|---|---|---|
| Field type match | +20 | Required type matches field type |
| Field size match | +15 | Required size matches field size |
| Size differs | +5 | Size available but doesn't match |
| Perfect time fit | +15 | Less than 10% time waste |
| Good time fit | +10 | Less than 30% time waste |
| Loose time fit | +5 | More than 30% time waste |
| Fully available | +10 | No other games on this allotment |
| Partially available | +5 | Other games exist but zones open |
| **Coach proximity** | **+25** | Same coach already assigned to this field on same date |

### Hard Constraints (instant disqualification)

- Date must match
- Game time must overlap with allotment time
- Field type must match (if game specifies one)
- Covered requirement must be met
- Lighting requirement must be met

### Priority Ordering

Games are assigned in this order:
1. **Priority field** (descending) — higher priority games are placed first
2. **Game type** — configurable priority order (e.g., match > practice > event)
3. **Date and time** (chronological)

### Coach Proximity

When a coach has teams in multiple games, the engine tracks which fields each coach is already using on a given date. Future games by the same coach receive a +25 bonus for those fields, keeping coaches at the same venue when possible.

### Zone Conflict Detection

Multiple games can share a single field allotment if they use different zones:

| Preset | Zones |
|---|---|
| `full` | 1 zone (entire field) |
| `halves_ns` | 2 zones (North / South) |
| `halves_ew` | 2 zones (East / West) |
| `thirds` | 3 zones (North / Center / South) |
| `quadrants` | 4 zones (NE / NW / SE / SW) |
| `six_zones` | 6 zones (2x3 grid) |

A `full` preset blocks all other games. Same-preset games are checked for zone label overlap. Different presets on overlapping times are flagged as potential conflicts.

---

## League Scraping

Automated scraping of external league websites to keep game schedules current.

### How It Works

1. Admin adds a league source in **Settings > League Sources** (name, URL, config)
2. System fetches the URL, strips HTML to plain text
3. Text is sent to Claude Haiku with a prompt to extract game data
4. AI returns structured JSON: date, time, teams, division, age bracket, gender
5. Games are upserted using an `externalId` (hash of source + date + time + teams) for deduplication
6. Teams are auto-created if they don't exist

### Configuration

Each league source has:
- **Name** and **Short Code** for identification
- **URL** to scrape
- **Scrape Config** (JSON): hints for gender, age bracket, division
- **CSS Selector Hint**: guidance for the AI on where to find data
- **Cadence**: scrape interval in minutes (default: 5)
- **Active/Inactive** toggle

### Background Scraping

The cron endpoint at `GET /api/cron/scrape-leagues` scrapes all due sources in parallel.

**Local setup** (crontab):
```bash
*/5 * * * * curl -s http://localhost:3000/api/cron/scrape-leagues
```

**With authentication**:
```bash
*/5 * * * * curl -s -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/scrape-leagues
```

**Vercel Cron** (vercel.json):
```json
{
  "crons": [{
    "path": "/api/cron/scrape-leagues",
    "schedule": "*/5 * * * *"
  }]
}
```

### Manual Scraping

Each league source has a "Scrape Now" button in the settings UI that triggers an immediate scrape with toast feedback.

### Scrape Logs

Every scrape creates a `LeagueScrapeLog` entry with:
- Status (pending / running / success / error)
- Games found, created, and updated
- Duration in milliseconds
- Error message (if any)

The last 5 logs are shown per source in the settings UI.

---

## Billing

Stripe integration for subscription billing.

### Setup

1. Create a Stripe account and obtain API keys
2. Create a subscription product and price in the Stripe Dashboard
3. Add keys to `.env` (`STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_PRO_PRICE_ID`)
4. Set up a webhook endpoint at `/api/webhooks/stripe` for events:
   - `checkout.session.completed`
   - `invoice.paid`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

### Flow

1. User navigates to **Settings > Billing**
2. Clicks "Upgrade to Pro" which creates a Stripe Checkout session
3. After payment, webhook updates the Payment record to `active`
4. "Manage Subscription" opens the Stripe Customer Portal

---

## Field Zones

Fields can be subdivided into zones to allow multiple simultaneous games:

```
Full Field:          Halves (N/S):        Quadrants:
┌──────────────┐    ┌──────────────┐    ┌───────┬──────┐
│              │    │    North     │    │  NW   │  NE  │
│    Full      │    ├──────────────┤    ├───────┼──────┤
│              │    │    South     │    │  SW   │  SE  │
└──────────────┘    └──────────────┘    └───────┴──────┘
```

The auto-assign engine uses zones to pack multiple games onto a single allotment without conflicts.

---

## API Reference

### `POST /api/parse-smart`

AI-powered document parsing.

**File upload** (multipart/form-data):
- `file` — CSV, XLSX, XLS, or PDF file
- `importType` — `"field_allotment"` or `"game_schedule"`

**URL scrape** (JSON body):
```json
{ "url": "https://example.com/schedule", "importType": "game_schedule" }
```

**Response**:
```json
{
  "headers": ["date", "startTime", "homeTeam", "awayTeam"],
  "rows": [{ "date": "2025-03-15", "startTime": "10:00", "homeTeam": "Eagles", "awayTeam": "Hawks" }],
  "fileName": "schedule.csv",
  "fileType": "csv",
  "smartParsed": true
}
```

Returns 501 if `ANTHROPIC_API_KEY` is not set (allows fallback to basic parsing).

### `POST /api/parse-pdf`

Basic PDF text extraction. Accepts file upload, returns headers + rows parsed from tabular text.

### `GET /api/cron/scrape-leagues`

Triggers scraping of all due league sources. Secured via optional `Authorization: Bearer <CRON_SECRET>` header.

**Response**:
```json
{
  "sourcesChecked": 3,
  "sourcesDue": 2,
  "results": [
    { "sourceId": "...", "name": "BCSPL", "gamesFound": 24, "gamesCreated": 5, "gamesUpdated": 19, "durationMs": 3200 }
  ]
}
```

### `POST /api/webhooks/stripe`

Stripe webhook handler. Verifies signatures and processes subscription lifecycle events.

### `POST /api/upload/logo`

Club logo upload. Accepts PNG, JPEG, SVG, or WebP (max 2MB). Requires authentication.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed database with default data |
| `npm run db:reset` | Reset database and re-apply migrations |

---

## License

Private. All rights reserved.
