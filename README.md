# JEEVAN — Nepal Disaster Intelligence & Emergency Response Platform

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![MapLibre GL](https://img.shields.io/badge/MapLibre-GL-orange?logo=maplibre)](https://maplibre.org/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)](https://vercel.com/new/clone?repository-url=https://github.com/Rheyon/Hummingbird-Hackathon)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

> **Official repository**: https://github.com/Rheyon/Hummingbird-Hackathon  
> **Built for Nepal. Designed around you.**

---

## 🎬 Demo

[![Watch the Demo](https://img.shields.io/badge/▶_Watch_Demo-Google_Drive-4285F4?logo=googledrive)](https://drive.google.com/file/d/11LJitn4cp_7on4nsw3I8GNszU5DDsQ2-/view?usp=sharing)

A 3-day hackathon project demonstrating an end-to-end disaster intelligence platform for Nepal.

---


## 👥  Our Team

| Member | Role |
|---|---|
| **Rheyon Joshi** | ML Engineer |
| **Ishreya Manandhar** | Coder |
| **Aayam Neupane** | Presentation Specialist |
| **Asal Lamixhane** | Researcher |



---

## 📖 Overview

JEEVAN is a disaster intelligence and emergency response platform built for Nepal. It provides incident reporting, AI-powered analysis, interactive mapping, verification workflows, and emergency notifications — all with bilingual (English/Nepali) support.

---

## ✨ Features Implemented

| Feature | Description |
|---------|-------------|
| **Dashboard** | Statistics cards, interactive Nepal map with incident markers & clustering, incident list view, filters, detail modal |
| **Incident Reporting** | Bilingual form (EN/NE) with 20 BIPAD hazard categories, AI analysis results display |
| **Incident Management** | Searchable, filterable, paginated incident list with verification status |
| **Verification Workflow** | Stats cards, pending incidents, verify/reject actions with notes |
| **JEEVAN AI Integration** | FreeLLMAPI (local LLMs at `http://127.0.0.1:31415/v1` with `auto` model routing) for classification, entity extraction, bilingual summarization, triage |
| **Bilingual Interface** | EN/NE toggle throughout UI with Devanagari font support |
| **Demo Data** | 44 pre-loaded incidents covering all 20 BIPAD categories with full AI analysis |
| **Demo Disclaimers** | On all pages indicating AI uses local LLM |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Mapping | MapLibre GL JS (interactive map with clustering) |
| Data (dev) | JSON file-based storage (`/data/incidents.json`) |
| Data (prod) | Supabase PostgreSQL |
| AI/LLM | FreeLLMAPI (OpenAI-compatible at `http://127.0.0.1:31415/v1`, `auto` model, Bearer auth) |
| Notifications | Discord webhook (implemented) · SMS via OpenClaw (planned) |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- **Optional**: FreeLLMAPI running locally for AI features

### Development Server

```bash
npm install
npm run dev
```

Open http://localhost:3000 — redirects to `/dashboard`.

---

## 📁 Project Structure

```
├── src/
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
├── public/                           # Static assets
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
│   ├── reports/                      # Audit & analysis reports
│   └── demo/                         # Demo documentation & screenshots
├── tests/                            # Test files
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

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/incidents` | List incidents (filter: `status`, `hazard`, `province`, `urgency`, `search`, `page`, `limit`) |
| `GET` | `/api/incidents?stats=true` | Get dashboard statistics |
| `POST` | `/api/incidents` | Create new incident |
| `POST` | `/api/incidents/[id]/verify` | Verify/reject incident (`{status: "VERIFIED"\|"REJECTED", notes?: string}`) |
| `POST` | `/api/ai/classify` | Classify hazard category (`{title, description}`) |
| `POST` | `/api/ai/extract` | Extract entities (`{text, hazardCategory}`) |
| `POST` | `/api/ai/triage` | Triage priority (`{title, description, hazardCategory, extractedEntities}`) |
| `POST` | `/api/ai/summarize` | Generate bilingual summary (`{title, description, hazardCategory, urgency, extractedEntities}`) |

---

## ⚠️ 20 BIPAD Hazard Categories

`EARTHQUAKE` · `FLOOD` · `LANDSLIDE` · `FIRE` · `STORM` · `LIGHTNING` · `AVALANCHE` · `DROUGHT` · `HEATWAVE` · `COLDWAVE` · `EPIDEMIC` · `ANIMAL_INCIDENT` · `STRUCTURAL_COLLAPSE` · `ROAD_ACCIDENT` · `AIR_ACCIDENT` · `WATER_ACCIDENT` · `CHEMICAL_SPILL` · `RADIATION` · `EXPLOSION` · `OTHER`

---

## 🔄 Verification Status Flow

```
PENDING → AI_PROCESSING → UNDER_VERIFICATION → VERIFIED / REJECTED
```

---

## ⚡ Urgency Levels

`CRITICAL` · `HIGH` · `MODERATE` · `LOW`

---

## 📊 Demo Incidents

44 pre-loaded incidents covering **all 20 BIPAD hazard categories** with full AI analysis (classification, entity extraction, bilingual summaries, triage).

---

## 🔔 Notifications

### ✅ Implemented: Discord Webhook Integration
- Critical and `HIGH` urgency incidents trigger Discord notifications **upon verification** (VERIFIED status)
- Test mode: `OPENCLAW_TEST_MODE=true` prevents real alerts (safe for demo)
- Bilingual messages: English and Nepali (Devanagari)

### 📋 Planned: OpenClaw SMS Notification System

> **This is an architecture/documentation addition only.** SMS sending is **not implemented**, no provider is connected, existing notification functionality is **not modified**, and no credentials are exposed.

**Architecture Overview**

```
JEEVAN Backend → Verification Engine → Alert Queue → OpenClaw → SMS Provider → Recipients
```

| Component | Description |
|-----------|-------------|
| **Incident Trigger** | Only verified & approved `CRITICAL` incidents can trigger emergency SMS alerts |
| **Alert Queue** | Stores pending alerts, recipient groups, priority, delivery status |
| **OpenClaw Automation** | Handles notification workflows, scheduling, retries, delivery coordination |
| **SMS Provider Adapter** | Replaceable integration layer for a Nepal-supported SMS gateway (no provider selected) |
| **Recipient Management** | Registered citizens, emergency responders, NGOs, relevant authorities |
| **Message Templates** | Nepali & English SMS: hazard type, verified location, urgency, timestamp, official instructions |
| **Delivery Tracking** | Queued, sent, delivered, failed statuses (where provider supports) |
| **Audit Logs** | Who authorized, what was sent, recipients, delivery results |

**Safety Requirements**

- OpenClaw **never independently determines** whether a disaster is real
- Only JEEVAN backend's verification workflow can authorize emergency alerts
- **Human authorization required** before sending real public emergency alerts
- Test alerts **never sent to real recipients**
- Retry limits, duplicate-alert prevention, rate limiting included
- Phone numbers & recipient information protected
- **Planned SMS functionality is clearly distinguished from implemented Discord webhook notifications**

---

## ☁️ Vercel Deployment (Production Ready)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Rheyon/Hummingbird-Hackathon&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY&envDescription=Required%20Supabase%20credentials%20for%20data%20persistence&envLink=https://supabase.com/dashboard)

### Prerequisites

1. **Supabase Project** — Create at https://supabase.com/dashboard
   - Run `src/lib/supabase/schema.sql` in Supabase SQL Editor
   - Get credentials from Settings → API

2. **Vercel Account** — https://vercel.com

3. **GitHub Repository** — Already linked: `Rheyon/Hummingbird-Hackathon`

### Environment Variables (Vercel Project Settings)

| Variable | Required | Description |
|----------|:--------:|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key (mark as **Secret**) |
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

- `vercel.ts` — Vercel project configuration (regions, function duration, headers)
- `.env.example` — Environment variable template
- `docs/deployment/MIGRATION_INSTRUCTIONS.md` — Detailed migration guide
- `docs/deployment/DEPLOYMENT_CHECKLIST.md` — Pre-deployment verification checklist

### Architecture Notes

| Aspect | Detail |
|--------|--------|
| **Data** | Supabase PostgreSQL (persistent, replaces JSON file) |
| **AI** | FreeLLMAPI (local dev) → Cloud LLM or template fallbacks (production) |
| **Region** | Singapore (`sin1`) — closest to Nepal |
| **Functions** | 30s max duration for AI calls |
| **CORS** | Enabled for all API routes |

---

## 💻 Local Deployment (Traditional)

### Requirements

- Node.js 18+ (as specified in `package.json` engines or latest LTS)
- npm or yarn for dependency installation
- Production build: `npm run build`
- Production server: `npm start` (Next.js production server)

### Environment Variables (Backend Private Configuration)

Required for Discord notifications:
- `OPENCLAW_WEBHOOK_URL` — Discord webhook URL
- `OPENCLAW_TEST_MODE` — Set to `true` to prevent real alerts (default: `true`)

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

---

## 🔒 Security & Privacy

- **No frontend secrets**: All LLM API credentials are backend-only. The frontend never receives or exposes API keys.
- **Environment files excluded**: `.env`, `.env.local`, and `.env*.local` are in `.gitignore`
- **No personal credentials**: This repository contains no real API keys, authentication tokens, or private gateway details
- **Test mode default**: Discord notifications default to test mode (`OPENCLAW_TEST_MODE=true`) to prevent accidental real alerts

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
