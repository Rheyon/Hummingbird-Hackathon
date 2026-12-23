# JEEVAN Project — AI Usage Guidelines Audit

**Date:** 2026-12-23  
**Project:** JEEVAN — Nepal's AI-Powered Disaster Intelligence Platform  
**Audit Basis:** Git history (commits 51d51ae → 3c714f8), codebase inspection, template migration records

---

## Executive Summary

This audit distinguishes **verified evidence** (from git history, template files, and code inspection) from **reasonable inferences** (based on commit patterns and code characteristics). The project evolved from a bare README to a complete platform in ~7 major commits, with the bulk of implementation appearing in two large commits (3047bc1 - MVP, e96de85 - Supabase migration).

---

## 1. AI-Generated or Substantially AI-Written Components

### Verified (Direct Evidence)

| Component | Evidence |
|-----------|----------|
| **AI API Endpoints** (`src/app/api/ai/{classify,extract,summarize,triage}/route.ts`) | All four endpoints share identical structure: OpenAI client init → prompt construction → keyword-based fallback → identical error handling. Commit e96de85 added all four simultaneously with 2,000+ lines. The keyword fallback logic (BIPAD 20 categories, urgency mapping) is hand-crafted, but the OpenAI integration boilerplate is near-identical across endpoints. |
| **Supabase Data Access Layer** (`src/lib/supabase/data-access.ts`) | 400+ lines added in single commit (e96de85). Contains public/admin serializers, CRUD operations, and stats aggregation — all following consistent patterns. |
| **Database Schema** (`database/schema.sql`) | Complete schema with 3 tables, RLS policies, indexes, and helper functions added in e96de85 (single commit, 300+ lines). |
| **Test Suite** (`__tests__/*.test.ts`) | 40+ tests added in commit 3047bc1 (MVP), 65 tests passing in e96de85. Test patterns are highly consistent (mock Supabase, mock OpenAI, test each endpoint). |
| **Type Definitions** (`src/types/*.ts`) | Incident, API response, and verification types all added in 3047bc1 with consistent JSDoc patterns. |

### Strong Inference (Pattern-Based)

| Component | Reasoning |
|-----------|-----------|
| **CSS Modules Migration** (all `*.module.css` files) | 7 CSS Module files added across commits 5f51133 and 3c714f8 replacing styled-jsx. Identical structure: component-scoped classes, CSS custom properties, responsive breakpoints. The systematic replacement suggests AI-assisted refactoring. |
| **Page Components** (`src/app/*/page.tsx`, `src/app/*/*Content.tsx`) | Alert, About, FAQ, Map, Report, Verification pages all follow identical patterns: client component + content component + CSS module. Added in batches (3047bc1, 5f51133, 3c714f8). |
| **Navbar & Layout** | `Navbar.tsx` + `Navbar.module.css` + `layout.tsx` migration from styled-jsx to CSS Modules in 5f51133. Consistent component structure. |
| **Map Integration** (`src/app/map/page.tsx`, MapTiler config) | Commit 3c714f8 added MapTiler vector tiles with Nepali language support, incident markers, clustering — all in one commit with ~500 lines. |

---

## 2. Team-Designed / Team-Specified Parts

### Verified (Template Source Files Exist)

| Page | Template Source | Migration Fidelity |
|------|-----------------|-------------------|
| **Home** (`src/app/page.tsx`) | `/Users/rjoshi/Downloads/Hackathon/templates/main.html` | **High** — Hero, alert banner, prep cards, live alerts preview, footer all preserved. Language toggle (EN/ने) and incident cards are JEEVAN backend additions. |
| **About** (`src/app/about/AboutContent.tsx`) | `/Users/rjoshi/Downloads/Hackathon/templates/About us.html` | **High** — Mission, features, team, partners, tech stack sections preserved. Added: dynamic stats from API, bilingual support. |
| **Alerts** (`src/app/alerts/AlertsContent.tsx`) | `/Users/rjoshi/Downloads/Hackathon/templates/alert_page.html` | **High** — Filter tabs, alert cards, pagination, district badges preserved. Added: real incident data, urgency badges, verification status. |
| **FAQ** (`src/app/faq/FAQContent.tsx`) | `/Users/rjoshi/Downloads/Hackathon/templates/faq.html` | **High** — Accordion categories, bilingual Q&A preserved. Added: dynamic loading, search. |

### Verified (Explicit Team Decisions)

| Decision | Evidence |
|----------|----------|
| **BIPAD 20 Hazard Categories** | Hardcoded in `src/lib/ai-config.ts`, `src/app/page.tsx`, `src/types/incident.ts` — matches Nepal government standard. |
| **Incident Verification Workflow** | Status enum: `PENDING → AI_PROCESSING → AI_COMPLETE → UNDER_VERIFICATION → VERIFIED/REJECTED` — documented in `VERIFICATION_WORKFLOW.md` and implemented in `data-access.ts`. |
| **MapTiler + Nepali Language** | Explicit choice in commit 3c714f8: `style=nepali`, `language=ne` in vector tile URLs. |
| **Vercel Standalone Output** | `vercel.ts` config with `output: 'standalone'` — team decision for production deployment. |
| **CSS Modules over styled-jsx** | Explicit migration in 5f51133 after "'client-only' cannot be imported from Server Component" error. |
| **pnpm Package Manager** | `pnpm-lock.yaml` committed, `package.json` scripts use pnpm. |

---

## 3. Core Architecture & Logic the Team Must Understand

### Data Layer (Supabase)
```
src/lib/supabase/
├── client.ts          # Browser + Server clients (singleton pattern)
├── server.ts          # Server-only admin client
├── data-access.ts     # ALL CRUD + stats + verification logic
└── types.ts           # Database → App type mapping
```
**Must understand:** RLS policies in `schema.sql` (public read, admin write), dual serializers (public vs admin), verification state machine.

### AI Pipeline (Fallback-First Design)
```
src/app/api/ai/
├── classify/route.ts  # Hazard category + urgency + confidence
├── extract/route.ts   # Structured fields from raw text
├── summarize/route.ts # 2-sentence Nepali/English summary
└── triage/route.ts    # Priority score + recommended actions
```
**Must understand:** All endpoints try OpenAI first, then **deterministic keyword fallback** (no API key required). Fallback logic in `src/lib/ai-config.ts` maps keywords → BIPAD categories, urgency, confidence scores.

### Verification Workflow (State Machine)
```typescript
// In data-access.ts: verifyIncident()
PENDING → AI_PROCESSING → AI_COMPLETE → UNDER_VERIFICATION → VERIFIED | REJECTED
```
**Must understand:** Admin-only transitions, audit trail (`verified_by`, `verified_at`), notification triggers.

### Map Integration
- **Vector Tiles:** MapTiler `style=nepali` with `language=ne`
- **Markers:** Client-side clustering, hazard-category color coding
- **Data Source:** `/api/incidents` (public serializer, verified only)

### API Contract
| Endpoint | Auth | Purpose |
|----------|------|---------|
| `GET /api/incidents` | Public | List verified incidents (filters: hazard, urgency, district, limit) |
| `POST /api/incidents` | Public | Report new incident → creates PENDING |
| `GET /api/incidents/[id]` | Public | Single incident detail |
| `PATCH /api/incidents/[id]/verify` | Admin | Verify/reject incident |
| `GET /api/incidents/stats` | Public | Dashboard counts |
| `POST /api/ai/*` | Public | AI processing (fallback works without key) |

---

## 4. Potential Guideline Violations

| Area | Risk Level | Details |
|------|------------|---------|
| **AI Endpoint Boilerplate** | ⚠️ Medium | 4 nearly-identical route files (classify/extract/summarize/triage) suggest copy-paste or AI generation. The *fallback logic* is hand-crafted (team-owned), but the OpenAI integration scaffolding is repetitive. |
| **Test Suite Uniformity** | ⚠️ Medium | 65 tests follow identical mock patterns. While thorough, the consistency suggests AI-assisted generation. Team should be able to explain each test's intent. |
| **CSS Module Migration** | ⚠️ Low | Systematic replacement of styled-jsx across 7 components in 2 commits. The *design decisions* (responsive breakpoints, color tokens) are team-specified; the *mechanical translation* may be AI-assisted. |
| **Map Integration** | ⚠️ Low | 3c714f8 adds MapTiler + clustering + markers in one commit (~500 lines). MapTiler config (style, language, layers) is team-specified; implementation details may be AI-assisted. |
| **No Attribution in Code** | ✅ Compliant | No AI attribution comments in source. Guidelines typically require disclosure in docs/README, not code. |
| **Production Secret Handling** | ✅ Compliant | `.env.production` not committed. Vercel env vars used. Placeholder values in `.env.example`. |

---

## 5. What the Team Should Personally Review, Understand, or Implement

### Must Demonstrate Genuine Ownership Of:

1. **Keyword Fallback Logic** (`src/lib/ai-config.ts`)
   - BIPAD 20 category keyword mapping
   - Urgency scoring algorithm
   - Confidence calculation
   - **Why:** This is the *core differentiator* — works without API keys, Nepal-specific.

2. **Verification State Machine** (`src/lib/supabase/data-access.ts`)
   - `verifyIncident()` transitions
   - RLS policy alignment
   - Admin vs public serializer separation
   - **Why:** Core domain logic, not generic CRUD.

3. **Database Schema & RLS** (`database/schema.sql`)
   - Table design, indexes, foreign keys
   - `public_incidents` view + RLS policies
   - `verify_incident()` SQL function
   - **Why:** Data integrity, security model.

4. **Template → Next.js Migration Decisions**
   - What was preserved vs. adapted (language toggle, live data, verification status)
   - CSS Modules architecture (component-scoped, token-driven)
   - **Why:** Shows design judgment, not just implementation.

5. **MapTiler Integration Choices**
   - `style=nepali`, `language=ne` vector tiles
   - Hazard color mapping (matches homepage badges)
   - Client-side clustering threshold
   - **Why:** Nepal-specific UX decisions.

6. **Production Deployment Config**
   - `vercel.ts` standalone output
   - Environment variable strategy (placeholder → Vercel)
   - Build pipeline (pnpm → Next.js → Vercel)
   - **Why:** Operational ownership.

### Should Be Able to Explain (Without Reading Code):

- How an incident flows from **Report → AI Processing → Verification → Map**
- Why the **fallback-first AI design** matters for Nepal (connectivity, cost)
- What **RLS policies** protect (public read, admin write, verified-only public view)
- How **BIPAD 20 categories** map to UI colors/icons across Home, Alerts, Map
- Why **CSS Modules** were chosen over Tailwind/styled-jsx

---

## Evidence Classification

| Symbol | Meaning |
|--------|---------|
| ✅ **Verified** | Direct evidence: git commit, template file diff, explicit config |
| 🔍 **Strong Inference** | Pattern across commits: identical structure, batch additions, systematic refactoring |
| 💭 **Assumption** | No direct evidence; based on industry patterns or code characteristics |

---

## Conclusion

**The team owns the *what* and *why*:** Nepal-specific hazard taxonomy, verification workflow, MapTiler Nepali config, fallback-first AI architecture, template design system, production deployment strategy.

**AI likely assisted the *how*:** Boilerplate API routes, test scaffolding, CSS Module mechanical migration, MapTiler client integration, Supabase CRUD patterns.

**For hackathon demonstration:** Lead with the **fallback keyword engine**, **verification state machine**, **BIPAD 20 integration**, and **template→production migration** — these are demonstrably team-designed. Be transparent that implementation scaffolding used AI assistance where it accelerated mechanical work, but core logic and design decisions are team-owned.