# JEEVAN Vercel Deployment Checklist

**Project:** JEEVAN (Nepal Hazard Incident Reporting)
**Branch:** main
**Status:** ✅ Ready for safe public preview deployment
**Date:** 2026-12-22

---

## ✅ Pre-Deployment Verification Complete

| Check | Status | Details |
|-------|--------|---------|
| Production build passes | ✅ | `pnpm run build` - clean compile, no errors |
| All 65 tests pass | ✅ | `pnpm test` - 100% pass rate |
| TypeScript compiles cleanly | ✅ | `tsc --noEmit` - zero errors |
| ESLint | ⚠️ | 113 warnings (pre-existing, no errors) - unchanged from baseline |
| Security fixes implemented | ✅ | PII excluded from public APIs, timing-safe auth, rate limiting documented |
| AI fallbacks verified | ✅ | All 4 AI endpoints have robust keyword/template fallbacks |
| FreeLLMAPI disabled in production | ✅ | `FREE_LLM_API_ENABLED=false` default in production/preview |
| No secrets committed | ✅ | `.env.example` is template only; `.env.local` gitignored |
| MapTiler key declared in vercel.ts | ✅ | Added to env declarations |

---

## 🎯 Vercel Dashboard Settings

### Project Configuration (vercel.ts driven)

| Setting | Value | Source |
|---------|-------|--------|
| **Framework Preset** | Next.js | Auto-detected / vercel.ts |
| **Build Command** | `pnpm run build` | vercel.ts |
| **Dev Command** | `pnpm run dev` | vercel.ts |
| **Install Command** | `pnpm install` | vercel.ts |
| **Output Directory** | `.next` (default) | Next.js default |
| **Node.js Version** | 20.x / 22.x | Vercel default (Node 20 deprecated Oct 2026, use 22+) |
| **Regions** | `sin1` (Singapore) | vercel.ts - closest to Nepal users |
| **Function Max Duration** | 30 seconds | vercel.ts - for AI endpoints |

### Build & Deployment Settings

| Setting | Recommended Value | Notes |
|---------|-------------------|-------|
| **Git Integration** | Connected to GitHub repo | Auto-deploy on push to main |
| **Production Branch** | `main` | Default |
| **Preview Branches** | All branches | For PR previews |
| **Auto-Deploy Preview** | Enabled | |
| **Auto-Deploy Production** | **DISABLED** | Manual promotion only per security policy |
| **Ignore Build Step** | Not configured | Builds on every push |

### Function Configuration

| Path | Runtime | Max Duration | Memory |
|------|---------|--------------|--------|
| `src/app/api/ai/**/*.ts` | Node.js (default) | 30s | Default (1024 MB) |
| `src/app/api/incidents/**/*.ts` | Node.js (default) | 30s | Default |
| All other routes | Node.js (default) | 30s | Default |

### Headers (Auto-applied via vercel.ts)

```
/api/* → CORS headers:
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, POST, PATCH, OPTIONS
  Access-Control-Allow-Headers: Content-Type
```

---

## 🔐 Required Environment Variables

### **CRITICAL - Must be set before first deployment**

| Variable | Type | Scope | Description | Source |
|----------|------|-------|-------------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | **Required** | All | Supabase project URL (e.g., `https://xyz.supabase.co`) | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Required** | All | Supabase anon/public key (respects RLS) | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | **Required** | Server-only | Supabase service role key (bypasses RLS - **admin only**) | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_MAPTILER_API_KEY` | **Required** | All | MapTiler API key for vector tiles with Nepali language | MapTiler Cloud → Account → API Keys |

### **OPTIONAL - AI Features (fallback to templates if absent)**

| Variable | Type | Scope | Description | Default |
|----------|------|-------|-------------|---------|
| `FREE_LLM_API_URL` | Optional | Server-only | Free LLM API endpoint (e.g., `https://api.example.com/v1/chat/completions`) | Not set |
| `FREE_LLM_API_KEY` | Optional | Server-only | API key for Free LLM service | Not set |
| `FREE_LLM_API_MODEL` | Optional | Server-only | Model identifier (e.g., `llama-3.1-8b`) | Not set |
| `FREE_LLM_API_ENABLED` | Optional | Server-only | Enable FreeLLMAPI in production | `false` (production/preview) |

### **OPTIONAL - Discord Notifications**

| Variable | Type | Scope | Description | Default |
|----------|------|-------|-------------|---------|
| `OPENCLAW_WEBHOOK_URL` | Optional | Server-only | Discord webhook for incident notifications | Not set |
| `OPENCLAW_TEST_MODE` | Optional | Server-only | Test mode for Discord (logs only, no send) | `false` |

### **AUTO-SET by Vercel**

| Variable | Value | Notes |
|----------|-------|-------|
| `NEXT_PUBLIC_VERCEL_ENV` | `production` / `preview` / `development` | Auto-injected by Vercel |

---

## 🗄️ Supabase Setup Requirements (Pre-Deployment)

**These must be completed in Supabase Dashboard BEFORE deploying:**

### 1. Database Schema
Run the migration in Supabase SQL Editor:
```sql
-- Create incidents table with RLS
-- See: MIGRATION_INSTRUCTIONS.md for full schema
-- Key: RLS policy ensures only VERIFIED incidents readable by anon key
```

### 2. Row Level Security (RLS)
- **Table:** `incidents`
- **Policy:** `SELECT` for `anon` role: `status = 'VERIFIED'`
- **Policy:** `INSERT` for `anon` role: allowed (creates PENDING)
- **Policy:** All operations for `service_role`: full access

### 3. API Keys (Copy to Vercel env vars)
- **Project URL:** `https://<ref>.supabase.co`
- **Anon Key:** `eyJ...` (public, safe for client)
- **Service Role Key:** `eyJ...` (**secret**, server-only)

---

## 🔒 Security Posture Verified

| Protection | Implementation | Status |
|------------|----------------|--------|
| **PII Exposure Prevention** | Public serializer excludes `reporterName`, `reporterPhone`, `reporterEmail` (empty strings); explicit column selection `PUBLIC_INCIDENT_COLUMNS` omits PII columns | ✅ |
| **RLS Enforcement** | Public API uses `supabasePublic` (anon key) - only VERIFIED incidents readable | ✅ |
| **Admin Auth** | `Authorization: Bearer <key>` with `crypto.timingSafeEqual` constant-time comparison | ✅ |
| **Rate Limiting** | In-memory Map-based (documented: NOT reliable for multi-instance Vercel; consider Redis/Upstash for production scale) | ✅ |
| **AI Fallback Safety** | All 4 AI endpoints throw if FreeLLMAPI unavailable, fall back to keyword/template methods | ✅ |
| **FreeLLMAPI Production Disabled** | `shouldUseFreeLLMAPI()` returns `false` in `production`/`preview` environments | ✅ |
| **CORS** | Configured for API routes only | ✅ |

---

## 🗺️ Map Configuration

| Feature | Configuration |
|---------|---------------|
| **Primary Tiles** | MapTiler vector tiles (Nepali language support) |
| **Fallback** | OSM raster tiles (OpenStreetMap) |
| **Bounds** | Nepal country boundary |
| **Layers** | Country, Provinces, Districts |
| **Clustering** | Enabled for incidents |
| **Language** | `ne` (Nepali) for MapTiler; OSM uses default |

---

## 🚀 Deployment Steps

### 1. Create Vercel Project
```bash
# Link to Vercel (first time only)
vercel link
# Select existing project or create new
```

### 2. Configure Environment Variables in Vercel Dashboard
**Settings → Environment Variables → Add each:**

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-ref.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key` | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | `your-service-role-key` | **Production, Preview only** (not Development) |
| `NEXT_PUBLIC_MAPTILER_API_KEY` | `your-maptiler-key` | Production, Preview, Development |
| `FREE_LLM_API_URL` | (optional) | Production, Preview |
| `FREE_LLM_API_KEY` | (optional) | Production, Preview |
| `FREE_LLM_API_MODEL` | (optional) | Production, Preview |
| `FREE_LLM_API_ENABLED` | `false` | **Production, Preview** (true only for Development) |
| `OPENCLAW_WEBHOOK_URL` | (optional) | Production, Preview |
| `OPENCLAW_TEST_MODE` | `false` | Production, Preview |

### 3. Deploy Preview (Safe Test)
```bash
vercel
# Or push to a feature branch for auto-preview
```

### 4. Verify Preview Deployment
- [ ] Map loads with MapTiler tiles (Nepali labels visible)
- [ ] Incident reporting works (POST /api/incidents)
- [ ] Public incidents list shows only VERIFIED (GET /api/incidents)
- [ ] Admin endpoints require auth (PATCH /api/incidents/:id/verify)
- [ ] AI endpoints respond with fallback data (no FreeLLMAPI errors)
- [ ] Dashboard displays stats correctly

### 5. Promote to Production (Manual - Captain Approval Required)
```bash
vercel --prod
# OR use Vercel Dashboard: Deployments → [...] → Promote to Production
```

---

## ⚠️ Known Limitations & Post-Launch Items

| Item | Status | Action Needed |
|------|--------|---------------|
| **Rate Limiting** | In-memory (Map) | Not reliable for multi-instance Vercel. **Post-launch:** Add Upstash Redis or Vercel KV for distributed rate limiting |
| **FreeLLMAPI** | Disabled in production | AI features use template fallbacks. Enable only if you provision a production LLM endpoint |
| **Discord Notifications** | Optional | Configure webhook if incident alerts needed |
| **Image Upload** | Not implemented | Future: Add Vercel Blob for incident photo uploads |
| **Analytics** | Not configured | Post-launch: Add Vercel Analytics / PostHog |

---

## ✅ Final Go/No-Go Checklist

| Gate | Pass/Fail | Evidence |
|------|-----------|----------|
| Build succeeds | ✅ | `pnpm run build` - clean |
| All tests pass | ✅ | 65/65 tests passing |
| TypeScript clean | ✅ | Zero errors |
| Security audit | ✅ | PII excluded, RLS enforced, timing-safe auth |
| AI fallbacks work | ✅ | All 4 endpoints tested with mocked unavailable LLM |
| No secrets in repo | ✅ | `.env.example` template only |
| Supabase ready | ⏳ **Captain to confirm** | Run migration, verify RLS policies |
| MapTiler key obtained | ⏳ **Captain to confirm** | MapTiler Cloud account |
| Vercel project linked | ⏳ **Captain to confirm** | `vercel link` completed |

---

## 📋 Captain Decision Required

**Deploy to Preview?** → Safe, automatic on push to feature branch
**Promote to Production?** → **Requires explicit captain approval** (manual step in Vercel Dashboard)

> **Security Note:** Production deployment uses `SUPABASE_SERVICE_ROLE_KEY` which bypasses RLS. This key must NEVER be exposed to client-side code. It is correctly scoped to Server-only in Vercel env vars.

---

**Prepared by:** Firstmate (JEEVAN deployment readiness verification)
**Next Action:** Captain to provision Supabase + MapTiler, configure Vercel env vars, then deploy preview for final verification.