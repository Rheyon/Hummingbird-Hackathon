# Vercel Deployment Readiness Audit - JEEVAN

**Status:** READ-ONLY audit completed  
**Date:** 2026-12-22  
**Repository:** https://github.com/Rheyon/Hummingbird-Hackathon  
**Current Branch:** `main` (commit a996d59)

---

## Executive Summary

JEEVAN is a Next.js 14.2.0 disaster intelligence platform with **excellent build health** (production build passes, all 40 tests pass). The codebase is well-structured with clear separation between dynamic API routes and static pages. However, **critical blockers exist** for Vercel deployment centered on **persistent file storage** and **local FreeLLMAPI dependency**. These require architectural decisions before deployment.

---

## A. Build & Runtime Compatibility

### Next.js Version
- **Version:** 14.2.0 (App Router)
- **Vercel Support:** ✅ Fully supported (Next.js 14.x is the current major on Vercel)

### Build Output
```
Route (app)                              Size     First Load JS
┌ ○ /                                    284 B          87.2 kB
├ ○ /_not-found                          875 B          87.8 kB
├ ƒ /api/ai/classify                     0 B                0 B
├ ƒ /api/ai/extract                      0 B                0 B
├ ƒ /api/ai/summarize                    0 B                0 B
├ ƒ /api/ai/triage                       0 B                0 B
├ ƒ /api/incidents                       0 B                0 B
├ ƒ /api/incidents/[id]                  0 B                0 B
├ ƒ /api/incidents/[id]/verify           0 B                0 B
├ ○ /dashboard                           213 kB          304 kB
├ ○ /incidents                           3.65 kB        94.7 kB
├ ○ /report                              8.86 kB        95.8 kB
└ ○ /verification                        2.78 kB        93.8 kB
```

### Route Classification
| Route | Type | Vercel Compatibility |
|-------|------|---------------------|
| `/` (redirect) | Static (○) | ✅ |
| `/dashboard` | Static (○) | ✅ |
| `/report` | Static (○) | ✅ |
| `/incidents` | Static (○) | ✅ |
| `/verification` | Static (○) | ✅ |
| `/api/incidents` | Dynamic (ƒ) | ✅ |
| `/api/incidents/[id]` | Dynamic (ƒ) | ✅ |
| `/api/incidents/[id]/verify` | Dynamic (ƒ) | ✅ |
| `/api/ai/*` | Dynamic (ƒ) | ✅ |

### Build Configuration
```javascript
// next.config.js
{
  reactStrictMode: true,
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  async rewrites() { return [{ source: '/api/ai/:path*', destination: '/api/ai/:path*' }] }
}
```
- **Issues:** None. Rewrites are benign (self-referential). Image config allows all HTTPS hosts.

### Dependencies
All dependencies are standard npm packages compatible with Vercel's Node.js 18+ runtime:
- `maplibre-gl` ^4.7.1 - client-side only (used in `'use client'` component)
- `lucide-react`, `clsx`, `tailwind-merge`, `sonner`, `zod` - all standard

**Verdict:** ✅ **Build & runtime fully compatible with Vercel**

---

## B. Data Persistence Strategy

### Current Implementation
```typescript
// src/lib/data.ts - Lines 484-526
const DATA_DIR = path.join(process.cwd(), 'data');
const INCIDENTS_FILE = path.join(DATA_DIR, 'incidents.json');

function loadIncidents(): Incident[] {
  if (fs.existsSync(INCIDENTS_FILE)) {
    const data = fs.readFileSync(INCIDENTS_FILE, 'utf-8');
    return JSON.parse(data);
  }
  return [...DEMO_INCIDENTS];
}

function saveIncidents(incidents: Incident[]): void {
  fs.writeFileSync(INCIDENTS_FILE, JSON.stringify(incidents, null, 2), 'utf-8');
}
```

### Problem: Vercel's Ephemeral Filesystem
- **Vercel Functions** have **read-only** filesystem except `/tmp` (max 512 MB, cleared on restart)
- **Edge Functions** have **no filesystem access**
- Current implementation writes to `process.cwd()/data/incidents.json` — **will fail in production**

### Current Data State
- `data/incidents.json`: 59.9 KB (44+ incidents with full AI analysis)
- Data accumulates via incident reporting and verification workflows

### Recommended Alternatives

| Option | Pros | Cons | Effort |
|--------|------|------|--------|
| **Vercel KV (Redis)** | Native integration, serverless, persistent, low latency | Cost at scale, new dependency | Low |
| **Vercel Postgres** | SQL, relational, ACID, native | Overkill for JSON docs, cost | Medium |
| **External DB (Supabase, Neon, PlanetScale)** | Full control, generous free tiers | External dependency, config | Medium |
| **Blob Storage (Vercel Blob, S3, R2)** | Cheap, simple for JSON files | No query, eventual consistency | Low |
| **Keep Railway for API only** | Zero code change | Split architecture, two bills | Low |

### Decision Required
**Captain must choose persistence strategy before Vercel deployment.** The demo data (44 incidents) should be seeded into whatever store is selected.

---

## C. Environment Variables & Secrets

### Required Variables (from README & code inspection)

| Variable | Used In | Required | Notes |
|----------|---------|----------|-------|
| `FREE_LLM_API_URL` | All 4 AI routes | For AI features | Defaults to `http://127.0.0.1:31415/v1/chat/completions` |
| `FREE_LLM_API_KEY` / `ANTHROPIC_AUTH_TOKEN` | All 4 AI routes | For AI features | Bearer token auth |
| `OPENCLAW_WEBHOOK_URL` | `/api/incidents/[id]/verify` | For Discord | Discord webhook URL |
| `OPENCLAW_TEST_MODE` | `/api/incidents/[id]/verify` | Recommended | Defaults to `true` (safe) |

### Vercel Configuration
- All variables go in **Vercel Project Settings → Environment Variables**
- Mark as **Production**, **Preview**, **Development** as needed
- **No `.env` files needed** — Vercel injects at build/runtime

### Secrets Status
- ✅ No hardcoded secrets in codebase
- ✅ `.gitignore` excludes `.env*`
- ✅ Demo data uses placeholder phone numbers (`+977-98XXXXXXXX`)
- ⚠️ `FREE_LLM_API_KEY` default falls back to `ANTHROPIC_AUTH_TOKEN` — ensure only one is set

---

## D. API Route Analysis

### Dynamic Routes (All `ƒ` in build output)
All API routes are correctly configured as dynamic (server-rendered on demand):

```typescript
// All use NextRequest/NextResponse - compatible with Vercel Functions
// No Edge Runtime exports (no `export const runtime = 'edge'`)
```

### FreeLLMAPI Integration (Critical Dependency)
```typescript
// src/app/api/ai/classify/route.ts:5-8
const FREE_LLM_API_URL = process.env.FREE_LLM_API_URL || 'http://127.0.0.1:31415/v1/chat/completions';
const FREE_LLM_API_KEY = process.env.FREE_LLM_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN;
const MODEL = 'auto';
```

**Architecture Decision Required:**
- FreeLLMAPI runs **locally on Captain's Mac** at `127.0.0.1:31415`
- Vercel **cannot reach `127.0.0.1`** — this is localhost to the Vercel function, not the Mac
- **Options:**
  1. **Tunnel/Expose FreeLLMAPI** (ngrok, Cloudflare Tunnel, Tailscale) → Set `FREE_LLM_API_URL` to public HTTPS URL
  2. **Move LLM to cloud** (run FreeLLMAPI on a VPS, Railway, Render, Fly.io) → Update URL
  3. **Use cloud LLM directly** (Anthropic, OpenAI, etc.) → Change integration
  4. **Disable AI features** for Vercel demo → Keep fallback logic (already implemented!)

### Fallback Behavior (Already Implemented ✅)
All 4 AI routes have **template-based fallbacks** when FreeLLMAPI fails:
- `classify`: keyword-based classification
- `extract`: rule-based entity extraction  
- `triage`: rule-based priority scoring
- `summarize`: template-based bilingual summaries

**Result:** App works without LLM, just with reduced intelligence.

### Discord Webhook
```typescript
// src/lib/openclaw.ts - notifyCriticalIncident()
fetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
```
- Standard HTTPS POST — works from Vercel
- Test mode (`OPENCLAW_TEST_MODE=true`) prevents real alerts

### CORS & Security
- No explicit CORS headers set (Next.js handles same-origin)
- API routes accept JSON only
- No authentication on API routes (intended for internal UI use)

---

## E. Static Assets & Client-Side Code

### MapLibre GL
```typescript
// src/components/map/NepalMap.tsx
import maplibregl from 'maplibre-gl';
'use client';
// Uses OpenStreetMap raster tiles: https://tile.openstreetmap.org/{z}/{x}/{y}.png
```
- ✅ Client-side only (`'use client'`)
- ✅ Loads tiles from HTTPS CDN (configured in `next.config.js` images.remotePatterns)
- ✅ No build-time dependencies
- ⚠️ **Large bundle impact:** Dashboard 304 kB first load (maplibre-gl + tiles)

### Fonts
- `Noto Sans Devanagari` referenced in map labels
- Loaded via MapLibre text-font — ensure font available or use fallback
- No `next/font` configuration — consider adding for performance

### Images
- No local images in `public/`
- All map tiles external (OSM)
- `next.config.js` allows all HTTPS hostnames

---

## F. Vercel-Specific Configuration Needed

### 1. `vercel.json` (Recommended)
```json
{
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "regions": ["sin1"],
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Access-Control-Allow-Methods", "value": "GET, POST, PATCH, OPTIONS" },
        { "key": "Access-Control-Allow-Headers", "value": "Content-Type" }
      ]
    }
  ]
}
```
- `maxDuration: 30` — AI calls may take 10-30s (FreeLLMAPI timeout)
- `regions: ["sin1"]` — Singapore region (closest to Nepal)
- CORS headers for API routes

### 2. Build Command
```bash
npm run build  # Already works
```

### 3. Output Directory
- Default `.next/` — no configuration needed

### 4. Node.js Version
- Vercel auto-detects from `package.json` engines or uses 18.x
- Consider adding `"engines": { "node": ">=18.17.0" }` to package.json

### 5. Environment Variables in Vercel Dashboard
| Variable | Value | Environment |
|----------|-------|-------------|
| `FREE_LLM_API_URL` | `https://your-tunnel-or-vps-url/v1/chat/completions` | All |
| `FREE_LLM_API_KEY` | `your-bearer-token` | All |
| `OPENCLAW_WEBHOOK_URL` | `https://discord.com/api/webhooks/...` | Production |
| `OPENCLAW_TEST_MODE` | `true` | All |

---

## Critical Decisions Required (Captain Decision Points)

### Decision 1: Data Persistence (BLOCKER)
**Must choose before deployment:**
- [ ] Vercel KV (Redis) — recommended for simplicity
- [ ] Vercel Postgres — if relational queries needed later
- [ ] External DB (Supabase/Neon) — more control
- [ ] Vercel Blob / S3 — cheapest for JSON blob storage
- [ ] Keep API on Railway, only frontend on Vercel — split architecture

### Decision 2: FreeLLMAPI Accessibility (BLOCKER for AI)
**Must choose before deployment:**
- [ ] Expose local Mac via Cloudflare Tunnel / ngrok / Tailscale Funnel
- [ ] Deploy FreeLLMAPI to cloud VPS (Railway, Render, Fly.io, Hetzner)
- [ ] Switch to cloud LLM API (Anthropic, OpenAI, OpenRouter)
- [ ] Accept fallback-only mode (AI disabled, templates only)

### Decision 3: Region Selection
- [ ] `sin1` (Singapore) — closest to Nepal, recommended
- [ ] `hnd1` (Tokyo) — alternative Asia-Pacific
- [ ] `iad1` (US East) — if team primarily US-based

### Decision 4: Domain & SSL
- [ ] Use Vercel-provided `*.vercel.app` subdomain
- [ ] Connect custom domain (requires DNS configuration)

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Data loss on Vercel deploy | HIGH | HIGH | Implement persistent storage before deploy |
| AI features non-functional | HIGH | MEDIUM | Fallbacks work; decide on LLM hosting |
| Map tiles blocked in some regions | LOW | LOW | OSM tiles globally accessible |
| Function timeout on AI calls | MEDIUM | MEDIUM | Set `maxDuration: 30` in vercel.json |
| Cold starts on API routes | MEDIUM | LOW | Acceptable for this use case |
| Bundle size (304 kB dashboard) | MEDIUM | LOW | Consider dynamic import for map |

---

## Recommended Deployment Sequence

1. **Choose persistence strategy** (Decision 1) → Implement data layer abstraction
2. **Choose LLM hosting strategy** (Decision 2) → Configure `FREE_LLM_API_URL`
3. **Create `vercel.json`** with function config and region
4. **Push to GitHub** (already done — repo at Rheyon/Hummingbird-Hackathon)
5. **Import in Vercel** → Configure environment variables
6. **Deploy preview** → Test all flows (report, verify, AI fallback)
7. **Promote to production** → Configure custom domain if desired

---

## Files Inspected (Read-Only)

- `package.json` — dependencies, scripts, build config
- `next.config.js` — Next.js configuration
- `src/lib/data.ts` — data persistence layer (44 incidents, file-based)
- `src/app/api/incidents/route.ts` — GET/POST/PATCH incidents
- `src/app/api/incidents/[id]/verify/route.ts` — verification + Discord
- `src/app/api/ai/classify/route.ts` — AI classification + fallback
- `src/app/api/ai/extract/route.ts` — AI extraction + fallback
- `src/app/api/ai/triage/route.ts` — AI triage + fallback
- `src/app/api/ai/summarize/route.ts` — AI summarization + fallback
- `src/lib/openclaw.ts` — Discord webhook integration
- `src/components/map/NepalMap.tsx` — MapLibre GL client component
- `src/__tests__/api.test.ts` — 40 passing tests
- `README.md` — deployment docs, OpenClaw architecture
- `data/incidents.json` — 59.9 KB persisted incident data
- Build output verified clean
- Test suite verified passing (40/40)

---

## Conclusion

**JEEVAN is 90% Vercel-ready.** The codebase is clean, typed, tested, and builds successfully. The Next.js 14 App Router architecture maps perfectly to Vercel's platform.

**Two blockers require Captain decisions:**
1. **Data persistence** — file-based JSON won't survive Vercel deployments
2. **FreeLLMAPI accessibility** — localhost:31415 unreachable from Vercel

Once these architectural decisions are made and implemented (estimated 1-2 hours of code changes), deployment is straightforward.

**Ready for Captain's decisions on persistence and LLM hosting.**