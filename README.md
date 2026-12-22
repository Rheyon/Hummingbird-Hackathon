# JEEVAN - Nepal Disaster Intelligence and Emergency Response Platform

Official repository: https://github.com/Rheyon/Hummingbird-Hackathon

## Overview

JEEVAN is a ONE-DAY hackathon MVP for Nepal Disaster Intelligence and Emergency Response Platform. Built with Next.js 14, TypeScript, Tailwind CSS, and MapLibre GL.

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

### Installation

```bash
cd /Users/rjoshi/firstmate/projects/jeevan
npm install
```

### Development Server

```bash
npm run dev
```

Open http://localhost:3000 - redirects to /dashboard

### FreeLLMAPI Setup (Optional - for AI features)

For AI classification, extraction, summarization, and triage to use LLMs instead of keyword-based fallbacks:

1. Install and run FreeLLMAPI on port 31415:
   ```bash
   # FreeLLMAPI runs on http://127.0.0.1:31415/v1
   # Configure your models and authentication, then start the server
   ```

2. Set environment variables (use either auth method):
   ```bash
   export FREE_LLM_API_URL=http://127.0.0.1:31415/v1/chat/completions
   # Option 1: Anthropic-compatible token
   export ANTHROPIC_AUTH_TOKEN=your-auth-token-here
   # Option 2: FreeLLM API key
   export FREE_LLM_API_KEY=your-api-key-here
   ```

3. The app uses `model: "auto"` for automatic model routing.

**Without FreeLLMAPI**: AI endpoints work with keyword-based fallbacks (currently active). No API keys required for basic operation.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── incidents/
│   │   │   ├── route.ts              # GET (list/filter/stats), POST (create)
│   │   │   └── [id]/verify/route.ts  # POST (verify/reject)
│   │   └── ai/
│   │       ├── classify/route.ts     # AI hazard classification
│   │       ├── extract/route.ts      # AI entity extraction
│   │       ├── triage/route.ts       # AI triage/priority
│   │       └── summarize/route.ts    # AI bilingual summarization
│   ├── dashboard/page.tsx            # Main dashboard
│   ├── report/page.tsx               # Incident reporting form
│   ├── incidents/page.tsx            # Incident list with filters
│   ├── verification/page.tsx         # Verification workflow
│   └── page.tsx                      # Redirect to /dashboard
├── components/
│   ├── ui/                           # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Badge.tsx
│   │   └── Textarea.tsx
│   ├── map/
│   │   └── NepalMap.tsx              # MapLibre GL map with clustering
│   └── incidents/
│       └── IncidentCard.tsx          # Incident display card
├── lib/
│   └── data.ts                       # Data layer with demo incidents
└── types/
    └── index.ts                      # Type definitions (Incident, AIAnalysis, etc.)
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
- Configuration:
  ```bash
  OPENCLAW_WEBHOOK_URL=https://discord.com/api/webhooks/...
  OPENCLAW_TEST_MODE=true
  ```

## License

MIT