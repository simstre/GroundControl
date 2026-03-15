# Ground Control

A multi-tenant sports field management platform for scheduling games, managing field allotments, and automating game-to-field assignments with AI-powered data import.



**Live**: https://ground-control-sable.vercel.app

## Features

- **Multi-tenant clubs** with role-based access control and member invitations
- **Field management** with type, size, lighting, and amenity tracking
- **Game scheduling** with team management and field requirements
- **AI-powered import** — upload CSV, Excel, or PDF files and let AI automatically extract and normalize the data
- **URL import** — paste a league website URL and AI extracts the game schedule
- **Auto-assignment engine** — automatically matches games to available fields using scoring based on field compatibility, time fit, coach proximity, and zone availability
- **League scraping** — periodically scrape external league websites to keep schedules up to date
- **Field zones** — subdivide fields into zones (halves, quadrants, etc.) to run multiple games simultaneously
- **Drag-and-drop assignment board** for manual game placement
- **Schedule calendar** with day, week, and month views
- **Stripe billing** with subscription management
- **OAuth authentication** via Google, Microsoft, Apple, and Facebook, plus email/password

## Tech Stack

- **Next.js 16** (App Router) with React 19 and TypeScript
- **Prisma** with SQLite
- **NextAuth 5** for authentication
- **Claude AI** (Anthropic SDK) for smart import and league scraping
- **Stripe** for subscription billing
- **Tailwind CSS 4** with Shadcn/UI components

## Getting Started

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

The seed creates a default admin user (`admin@club.local` / `Admin123!`) and a club with starter roles.

## Environment Variables

Create a `.env` file with the following:

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | SQLite database file path |
| `AUTH_SECRET` | Yes | Session encryption key |
| `NEXTAUTH_URL` | Yes | App base URL |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | For Google SSO | Google OAuth credentials |
| `AUTH_MICROSOFT_ENTRA_ID_ID` / `AUTH_MICROSOFT_ENTRA_ID_SECRET` | For Microsoft SSO | Azure app credentials |
| `AUTH_APPLE_ID` / `AUTH_APPLE_SECRET` | For Apple SSO | Apple Developer credentials |
| `AUTH_FACEBOOK_ID` / `AUTH_FACEBOOK_SECRET` | For Facebook SSO | Meta app credentials |
| `ANTHROPIC_API_KEY` | For AI features | Anthropic API key |
| `STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET` / `STRIPE_PRO_PRICE_ID` | For billing | Stripe keys |
| `CRON_SECRET` | For secured cron | Bearer token for cron endpoints |

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed database |
| `npm run db:reset` | Reset and re-migrate database |

## License

Private. All rights reserved.
