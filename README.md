# JEEVAN - Nepal Disaster Intelligence and Emergency Response Platform

Official repository: https://github.com/Rheyon/Hummingbird-Hackathon

## Overview

JEEVAN is a Three-DAY hackathon project for Nepal Disaster Intelligence and Emergency Response Platform. Built with Next.js 14, TypeScript, Tailwind CSS, and MapLibre GL.

### Features Implemented

- **Dashboard** - Statistics cards, interactive Nepal map with incident markers, incident list view, filters, and detail modal
- **Incident Reporting** - Bilingual form (English/Nepali) with 20 BIPAD hazard categories, AI analysis results display
- **Incident Management** - Searchable, filterable, paginated incident list with verification status
- **Verification Workflow** - Stats cards, pending incidents, verify/reject actions with notes
- **JEEVAN AI Integration** - FreeLLMAPI (local LLMs at `http://127.0.0.1:31415/v1` with `auto` model routing) for:
  - Classification (hazard category, severity, confidence)
  - Entity extraction (casualties, affected, infrastructure, location, needs)
  - Bilingual summarization (English/Nepali Devanagari)
  - Triage/priority with recommended actions
- **Bilingual Interface** - EN/NE toggle throughout UI
- **Demo Data** - 44 pre-loaded incidents with full AI analysis
- **Demo Disclaimers** - On all pages indicating AI uses local LLM

### Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- MapLibre GL JS (interactive map with clustering)
- JSON file-based storage (persisted to `/data/incidents.json`)
- FreeLLMAPI integration (OpenAI-compatible API at `http://127.0.0.1:31415/v1`, `auto` model routing, Bearer token auth)

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- **Optional**: FreeLLMAPI running locally for AI features (see below)


### Development Server

```bash
npm run dev
```

Open http://localhost:3000 - redirects to /dashboard

## Project Structure

```
├── src/                              # Application source code
│   ├── app/                          # Next.js App Router pages & API routes
│   │   ├── api/
│   │   │   ├── ai/                   # AI endpoints (classify, extract, summarize, triage)
│   │   │   └── incidents/            # Incident CRUD & verification endpoints
│   │   ├── dashboard/                # Main dashboard page
│   │   ├── report/                   # Incident reporting form
│   │   ├── incidents/                # Incident list with filters
│   │   ├── verification/             # Verification workflow
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Redirect to /dashboard
│   │   └── globals.css               # Global styles
│   ├── components/
│   │   ├── ui/                       # Reusable UI components (Button, Card, Input, etc.)
│   │   ├── map/
│   │   │   └── NepalMap.tsx          # MapLibre GL map with clustering
│   │   └── incidents/
│   │       ├── IncidentCard.tsx      # Incident display card
│   │       └── IncidentForm.tsx      # Incident reporting form
│   ├── lib/
│   │   ├── supabase/                 # Supabase data access layer
│   │   │   ├── data-access.ts        # Database queries (public & admin)
│   │   │   ├── server.ts             # Supabase client initialization
│   │   │   └── index.ts              # Library exports
│   │   ├── admin-auth.ts             # Admin authentication utilities
│   │   ├── ai-config.ts              # AI/LLM configuration
│   │   ├── data.ts                   # Legacy file-based data layer
│   │   └── openclaw.ts               # Discord/OpenClaw notification integration
│   └── types/
│       └── index.ts                  # Type definitions (Incident, AIAnalysis, etc.)
├── public/                           # Static assets served directly
│   └── data/
│       ├── districts-api.json        # Nepal district boundaries (GeoJSON)
│       └── provinces-api.json        # Nepal province boundaries (GeoJSON)
├── data/                             # Demo data & datasets
│   └── incidents.json                # 44 pre-loaded incidents with AI analysis
├── database/                         # Database schema & migrations
│   └── schema.sql                    # PostgreSQL schema for Supabase
├── scripts/                          # Utility & migration scripts
│   └── migrate.ts                    # JSON → Supabase migration script
├── docs/                             # Documentation
│   ├── architecture/                 # Architecture diagrams & design docs
│   ├── deployment/                   # Deployment guides & checklists
│   │   ├── DEPLOYMENT_CHECKLIST.md
│   │   ├── MIGRATION_INSTRUCTIONS.md
│   │   ├── VERCEL_DEPLOYMENT_AUDIT.md
│   │   └── VERCEL_DEPLOYMENT_CHECKLIST.md
│   ├── reports/                      # Audit & analysis reports
│   │   ├── FINAL_REPORT.md
│   │   ├── FOCUSED_SECURITY_AUDIT_REPORT.md
│   │   ├── JEEVAN-AUDIT-REPORT.md
│   │   └── UI_AUDIT.md
│   └── demo/                         # Demo documentation & screenshots
├── tests/                            # Test files
│   ├── api.test.ts                   # API route tests
│   ├── data.test.ts                  # Data layer tests
│   └── setup.ts                      # Test configuration & mocks
└── Configuration files (root):
    ├── vercel.ts                     # Vercel project configuration
    ├── next.config.js                # Next.js configuration
    ├── tsconfig.json                 # TypeScript configuration
    ├── tailwind.config.ts            # Tailwind CSS configuration
    ├── vitest.config.ts              # Vitest configuration
    ├── package.json                  # Dependencies & scripts
    ├── .env.example                  # Environment variable template
    └── .mcp.json                     # MCP server configuration
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/incidents` | List incidents (filter: status, hazard, province, urgency, search, page, limit) |
| GET | `/api/incidents?stats=true` | Get dashboard statistics |
| POST | `/api/incidents` | Create new incident |
| POST | `/api/incidents/[id]/verify` | Verify/reject incident (`{status: "VERIFIED"|"REJECTED", notes?: string}`) |
| POST | `/api/ai/classify` | Classify hazard category (`{title, description}`) |
| POST | `/api/ai/extract` | Extract entities (`{text, hazardCategory}`) |
| POST | `/api/ai/triage` | Triage priority (`{title, description, hazardCategory, extractedEntities}`) |
| POST | `/api/ai/summarize` | Generate bilingual summary (`{title, description, hazardCategory, urgency, extractedEntities}`) |

## 20 BIPAD Hazard Categories

EARTHQUAKE, FLOOD, LANDSLIDE, FIRE, STORM, LIGHTNING, AVALANCHE, DROUGHT, HEATWAVE, COLDWAVE, EPIDEMIC, ANIMAL_INCIDENT, STRUCTURAL_COLLAPSE, ROAD_ACCIDENT, AIR_ACCIDENT, WATER_ACCIDENT, CHEMICAL_SPILL, RADIATION, EXPLOSION, OTHER

## Verification Status Flow

PENDING → AI_PROCESSING → UNDER_VERIFICATION → VERIFIED/REJECTED

## Urgency Levels

CRITICAL, HIGH, MODERATE, LOW

## Demo Incidents

44 pre-loaded incidents covering all 20 BIPAD hazard categories (FLOOD, LANDSLIDE, FIRE, EARTHQUAKE, LIGHTNING, STORM, AVALANCHE, DROUGHT, HEATWAVE, COLDWAVE, EPIDEMIC, ANIMAL_INCIDENT, STRUCTURAL_COLLAPSE, ROAD_ACCIDENT, AIR_ACCIDENT, WATER_ACCIDENT, CHEMICAL_SPILL, RADIATION, EXPLOSION, OTHER) with full AI analysis.

## Notifications

- **Discord Webhook Integration** - Critical and HIGH urgency incidents trigger Discord notifications upon verification (VERIFIED status)
- **Test Mode** - `OPENCLAW_TEST_MODE=true` prevents real alerts (safe for demo)
- **Bilingual Messages** - English and Nepali (Devanagari) support

## Planned: OpenClaw SMS Notification System

JEEVAN plans to integrate an OpenClaw-powered SMS notification system for emergency alerts to citizens, responders, and authorities in Nepal.

### Architecture

```
JEEVAN Backend → Verification Engine → Alert Queue → OpenClaw → SMS Provider → Recipients
```

### Components

- **Incident Trigger:** Only verified and approved CRITICAL incidents can trigger emergency SMS alerts.
- **Alert Queue:** Stores pending alerts, recipient groups, priority, and delivery status.
- **OpenClaw Automation:** Handles notification workflows, scheduling, retries, and delivery coordination.
- **SMS Provider Adapter:** A replaceable integration layer for a Nepal-supported SMS gateway. No provider is selected or assumed at this stage.
- **Recipient Management:** Supports registered citizens, emergency responders, NGOs, and relevant authorities.
- **Message Templates:** Nepali and English SMS templates containing hazard type, verified location, urgency, timestamp, and official instructions.
- **Delivery Tracking:** Records queued, sent, delivered, and failed statuses where the provider supports them.
- **Audit Logs:** Records who authorized an alert, what was sent, recipients, and delivery results.

### Safety Requirements

- OpenClaw must never independently determine whether a disaster is real.
- Only the JEEVAN backend's verification workflow can authorize emergency alerts.
- Human authorization is required before sending real public emergency alerts.
- Test alerts must never be sent to real recipients.
- The system includes retry limits, duplicate-alert prevention, and rate limiting.
- Phone numbers and recipient information are protected.
- Planned SMS functionality is clearly distinguished from the implemented Discord webhook notifications.

### Scope

This is an architecture/documentation addition only. SMS sending is not implemented, no provider is connected, existing notification functionality is not modified, and no credentials are exposed.

## Vercel Deployment (Production Ready)

JEEVAN is configured for Vercel deployment with Supabase PostgreSQL for persistent data storage.

### Quick Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Rheyon/Hummingbird-Hackathon&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY&envDescription=Required%20Supabase%20credentials%20for%20data%20persistence&envLink=https://supabase.com/dashboard)

### Prerequisites

1. **Supabase Project** - Create at https://supabase.com/dashboard
   - Run `src/lib/supabase/schema.sql` in Supabase SQL Editor
   - Get credentials from Settings → API

2. **Vercel Account** - https://vercel.com

3. **GitHub Repository** - Already linked: Rheyon/Hummingbird-Hackathon

### Environment Variables (Vercel Project Settings)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key (mark as Secret) |
| `FREE_LLM_API_URL` | ❌ | Cloud LLM endpoint for AI features |
| `FREE_LLM_API_KEY` | ❌ | Bearer token for LLM API |
| `FREE_LLM_API_MODEL` | ❌ | Model name (default: `auto`) |
| `FREE_LLM_API_ENABLED` | ❌ | Set `true` to enable cloud LLM in production |
| `OPENCLAW_WEBHOOK_URL` | ❌ | Discord webhook for notifications |
| `OPENCLAW_TEST_MODE` | ❌ | Set `true` to prevent real alerts |

### Deployment Steps

1. **Push to GitHub** (if not already):
   ```bash
   git add .
   git commit -m "feat: Vercel deployment with Supabase"
   git push origin main
   ```

2. **Import in Vercel Dashboard**:
   - Add New Project → Import from GitHub
   - Select `Rheyon/Hummingbird-Hackathon`
   - Framework: Next.js (auto-detected)
   - Add Environment Variables from table above

3. **Deploy**:
   - Click Deploy
   - Wait for build to complete
   - Visit your `*.vercel.app` URL

4. **Migrate Data** (one-time):
   - Follow `docs/deployment/MIGRATION_INSTRUCTIONS.md` to migrate 44 demo incidents
   - Or run locally: `npx tsx scripts/migrate.ts` with `.env.local` configured

### Configuration Files

- `vercel.ts` - Vercel project configuration (regions, function duration, headers)
- `.env.example` - Environment variable template
- `docs/deployment/MIGRATION_INSTRUCTIONS.md` - Detailed migration guide
- `docs/deployment/DEPLOYMENT_CHECKLIST.md` - Pre-deployment verification checklist

### Architecture Notes

- **Data**: Supabase PostgreSQL (persistent, replaces JSON file)
- **AI**: FreeLLMAPI (local dev) → Cloud LLM or template fallbacks (production)
- **Region**: Singapore (`sin1`) - closest to Nepal
- **Functions**: 30s max duration for AI calls
- **CORS**: Enabled for all API routes

---

## Local Deployment (Traditional)

### Requirements

- Node.js 18+ (as specified in `package.json` engines or latest LTS)
- npm or yarn for dependency installation
- Production build: `npm run build`
- Production server: `npm start` (Next.js production server)

### Environment Variables (Backend Private Configuration)

Required for Discord notifications:
- `OPENCLAW_WEBHOOK_URL` - Discord webhook URL
- `OPENCLAW_TEST_MODE` - Set to `true` to prevent real alerts (default: `true`)

### Persistent Storage

The application uses file-based JSON storage at `/data/incidents.json`. The deployment environment must provide persistent writable storage at this path (or a configured alternative) for incident data to survive restarts.

### External Dependencies

- **Map tiles**: MapLibre GL requires internet access to tile servers (default: OpenStreetMap-based tiles)
- **LLM API**: AI features require connectivity to the configured LLM API endpoint

### Verification Checklist

- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] Production build passes (`npm run build`)
- [ ] Production server starts (`npm start`)
- [ ] Persistent storage available at `/data/incidents.json`
- [ ] Network access to map tile servers
- [ ] Backend LLM API reachable (if AI features needed)
- [ ] Discord webhook configured (if notifications needed)

## Security and Privacy

- **No frontend secrets**: All LLM API credentials are backend-only. The frontend never receives or exposes API keys.
- **Environment files excluded**: `.env`, `.env.local`, and `.env*.local` are in `.gitignore`
- **No personal credentials**: This repository contains no real API keys, authentication tokens, or private gateway details
- **Test mode default**: Discord notifications default to test mode (`OPENCLAW_TEST_MODE=true`) to prevent accidental real alerts
