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

## Deployment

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
