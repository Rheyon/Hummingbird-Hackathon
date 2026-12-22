# JEEVAN Supabase Migration Instructions

This document provides step-by-step instructions for migrating JEEVAN's data from JSON file storage to Supabase PostgreSQL, and deploying to Vercel.

## Prerequisites

- A Supabase project (create at https://supabase.com/dashboard)
- Vercel account (https://vercel.com)
- GitHub repository linked to Vercel

---

## Phase 1: Create Supabase Project

1. Go to https://supabase.com/dashboard and create a new project
2. Choose a region close to your users (Singapore `sin1` recommended for Nepal)
3. Wait for project to be ready (1-2 minutes)
4. Go to **Settings → API** and note:
   - **Project URL** (e.g., `https://abcdefghijklmnop.supabase.co`)
   - **anon public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...` - **keep secret!**)

---

## Phase 2: Run Database Schema

1. In Supabase Dashboard, go to **SQL Editor**
2. Create a new query
3. Copy the entire contents of `src/lib/supabase/schema.sql`
4. Paste and click **Run**
5. Verify tables created: Go to **Table Editor** → you should see `incidents` table

### What the schema creates:
- `incidents` table with all 40+ columns matching the Incident type
- CHECK constraints for hazard categories, statuses, urgency levels
- 11 indexes for query performance
- Row Level Security (RLS) policies:
  - Public read access to all incidents (for dashboard/map)
  - Service role full access (for backend operations)
- Auto-updating `updated_at` trigger

---

## Phase 3: Configure Environment Variables

### For Local Development (.env.local)

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional: Local FreeLLMAPI (already works on localhost)
FREE_LLM_API_URL=http://127.0.0.1:31415/v1/chat/completions
FREE_LLM_API_KEY=your-local-token
FREE_LLM_API_ENABLED=true

# Optional: Discord notifications
OPENCLAW_WEBHOOK_URL=https://discord.com/api/webhooks/...
OPENCLAW_TEST_MODE=true
```

### For Vercel (Project Settings → Environment Variables)

Add these variables in Vercel Dashboard for **Production**, **Preview**, and **Development**:

| Variable | Value | Environments |
|----------|-------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project-ref.supabase.co` | All |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key` | All |
| `SUPABASE_SERVICE_ROLE_KEY` | `your-service-role-key` | Production, Preview |
| `FREE_LLM_API_URL` | `https://your-llm-endpoint.com/v1/chat/completions` | All (optional) |
| `FREE_LLM_API_KEY` | `your-bearer-token` | All (optional) |
| `FREE_LLM_API_MODEL` | `auto` | All (optional) |
| `FREE_LLM_API_ENABLED` | `false` | All (optional) |
| `OPENCLAW_WEBHOOK_URL` | `https://discord.com/api/webhooks/...` | Production |
| `OPENCLAW_TEST_MODE` | `true` | All |

**Important:** Mark `SUPABASE_SERVICE_ROLE_KEY` as **Secret** in Vercel (never expose in client bundle).

---

## Phase 4: Migrate Existing Data

### Option A: Local Migration (Recommended)

```bash
# Ensure .env.local has correct Supabase credentials
npx tsx src/lib/supabase/migrate.ts
```

Expected output:
```
Starting JEEVAN migration to Supabase...
=====================================
Supabase URL: https://your-project-ref.supabase.co

Loaded 44 incidents from /path/to/data/incidents.json
Migrating 44 incidents...

Migration complete!
==================
Successfully inserted: 44 incidents
All incidents migrated successfully!
```

### Option B: Supabase Dashboard Import

If local migration fails, use Supabase Dashboard:
1. Go to **Table Editor → incidents**
2. Click **Import** → **From CSV/JSON**
3. Export `data/incidents.json` to CSV first (use a tool like `jq` or online converter)
4. Map columns and import

---

## Phase 5: Verify Migration

1. Start local dev server:
   ```bash
   pnpm run dev
   ```

2. Visit http://localhost:3000/dashboard
3. Verify:
   - Dashboard shows statistics
   - Map displays incident markers
   - Incident list loads 44+ incidents
   - Filters work (hazard, urgency, province)
   - AI features work (if FreeLLMAPI running locally)

4. Test incident creation:
   - Go to `/report`
   - Submit a test incident
   - Verify it appears in dashboard and Supabase Table Editor

---

## Phase 6: Deploy to Vercel

### Option A: Vercel CLI (from local)

```bash
# Install Vercel CLI if not installed
npm i -g vercel@latest

# Login
vercel login

# Link project (select existing or create new)
vercel link

# Deploy preview
vercel

# Deploy production
vercel --prod
```

### Option B: GitHub Integration (Recommended)

1. Push to GitHub (repo: Rheyon/Hummingbird-Hackathon)
2. In Vercel Dashboard: **Add New Project** → Import from GitHub
3. Select `Rheyon/Hummingbird-Hackathon`
4. Configure:
   - Framework Preset: Next.js
   - Build Command: `pnpm run build`
   - Output Directory: `.next`
   - Install Command: `pnpm install`
5. Add Environment Variables (from Phase 3)
6. Click **Deploy**

---

## Phase 7: Post-Deployment Verification

After deployment, verify:

- [ ] Production URL loads dashboard
- [ ] Map renders with incident markers
- [ ] Incident list shows all 44+ incidents
- [ ] Filters work (hazard, urgency, province, district)
- [ ] Report form submits new incidents
- [ ] Verification workflow works (verify/reject)
- [ ] AI features fall back to templates (check `modelUsed` in responses)
- [ ] Discord test notification works (if configured)
- [ ] No console errors in browser DevTools

---

## Phase 8: Production Checklist

### Required
- [ ] Supabase project created and schema applied
- [ ] Environment variables set in Vercel (all 3 environments)
- [ ] Data migrated (44+ incidents in Supabase)
- [ ] Production build passes (`pnpm run build`)
- [ ] All 40 tests pass (`pnpm test`)
- [ ] ESLint passes (`pnpm lint`)
- [ ] TypeScript compiles (`pnpm tsc --noEmit`)

### Recommended
- [ ] Custom domain configured (optional)
- [ ] Vercel Analytics enabled
- [ ] Supabase backups scheduled (daily)
- [ ] Monitoring alerts for API errors
- [ ] Rate limiting on API routes (if needed)

### Optional
- [ ] FreeLLMAPI deployed to cloud for production AI features
- [ ] Vercel Blob for image uploads (if adding image support)
- [ ] Vercel Cron for scheduled tasks (cleanup, reports)
- [ ] Sentry/error tracking integration

---

## Troubleshooting

### Migration fails with "relation incidents does not exist"
- Schema not applied. Run `src/lib/supabase/schema.sql` in Supabase SQL Editor first.

### Migration fails with "duplicate key value violates unique constraint"
- Incidents already migrated. Check Table Editor for existing data.

### Vercel build fails with "Module not found: @/lib/supabase/..."
- Ensure `@vercel/config` is installed: `pnpm add -D @vercel/config`
- Check `tsconfig.json` has correct path aliases

### API routes return 500 on Vercel
- Check Vercel Function logs for error details
- Verify `SUPABASE_SERVICE_ROLE_KEY` is set in Vercel (not just local)
- Ensure RLS policies allow service_role access

### Map doesn't load on Vercel
- Check browser console for CSP errors
- Verify `next.config.js` allows tile server hostnames
- MapLibre GL is client-side only - ensure `'use client'` directive

### AI features not working in production
- Expected behavior: Falls back to keyword/rule/template methods
- Check response includes `modelUsed: "keyword-fallback"` (or similar)
- To enable real AI: Set `FREE_LLM_API_ENABLED=true` and provide cloud LLM endpoint

---

## Rollback Plan

If issues arise after deployment:

1. **Vercel**: Promote previous deployment in Vercel Dashboard
2. **Supabase**: Data is safe - no rollback needed for database
3. **Local**: `.env.local` unchanged - local dev still works with JSON file

---

## Support

- Supabase Docs: https://supabase.com/docs
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Project Issues: https://github.com/Rheyon/Hummingbird-Hackathon/issues