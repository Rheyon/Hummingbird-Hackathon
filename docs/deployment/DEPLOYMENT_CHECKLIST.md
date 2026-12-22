# JEEVAN Deployment Checklist

Use this checklist before and after deploying to Vercel.

## Pre-Deployment (Local)

### Code Quality
- [ ] TypeScript compiles without errors: `pnpm tsc --noEmit`
- [ ] ESLint passes: `pnpm lint`
- [ ] All tests pass: `pnpm test` (40/40)
- [ ] Production build succeeds: `pnpm run build`
- [ ] No console errors in local dev server

### Supabase Setup
- [ ] Supabase project created
- [ ] Schema applied (`src/lib/supabase/schema.sql` run in SQL Editor)
- [ ] `incidents` table exists with all columns
- [ ] RLS policies enabled
- [ ] Indexes created (11 indexes)
- [ ] Service role key obtained (Settings → API)

### Environment Variables (Local .env.local)
- [ ] `NEXT_PUBLIC_SUPABASE_URL` set
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` set
- [ ] `SUPABASE_SERVICE_ROLE_KEY` set
- [ ] Local FreeLLMAPI running (optional, for AI features)
- [ ] `FREE_LLM_API_ENABLED=true` in .env.local

### Data Migration
- [ ] Migration script runs: `npx tsx src/lib/supabase/migrate.ts`
- [ ] All 44+ incidents inserted successfully
- [ ] Verified in Supabase Table Editor
- [ ] Local dev server shows migrated data

### Feature Verification (Local)
- [ ] Dashboard loads with stats
- [ ] Map renders with incident markers
- [ ] Incident list shows all incidents
- [ ] Filters work (hazard, urgency, province, district)
- [ ] Report form creates new incident
- [ ] Verification workflow (verify/reject) works
- [ ] AI classification works (with FreeLLMAPI)
- [ ] AI extraction works
- [ ] AI triage works
- [ ] AI summarization works
- [ ] Discord test notification sends (if configured)

## Vercel Configuration

### Project Settings
- [ ] Project imported from GitHub (Rheyon/Hummingbird-Hackathon)
- [ ] Framework: Next.js (auto-detected)
- [ ] Build Command: `pnpm run build`
- [ ] Output Directory: `.next`
- [ ] Install Command: `pnpm install`
- [ ] Node.js Version: 18.x or 20.x

### Environment Variables (Vercel Dashboard)
- [ ] `NEXT_PUBLIC_SUPABASE_URL` - All environments
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` - All environments
- [ ] `SUPABASE_SERVICE_ROLE_KEY` - Production, Preview (mark as Secret)
- [ ] `FREE_LLM_API_URL` - All environments (optional)
- [ ] `FREE_LLM_API_KEY` - All environments (optional)
- [ ] `FREE_LLM_API_MODEL` - All environments (optional)
- [ ] `FREE_LLM_API_ENABLED` - All environments (optional, default false)
- [ ] `OPENCLAW_WEBHOOK_URL` - Production only
- [ ] `OPENCLAW_TEST_MODE` - All environments (default true)

### Vercel Config (vercel.ts)
- [ ] `vercel.ts` present in project root
- [ ] Regions: `['sin1']` (Singapore)
- [ ] Function maxDuration: 30s for API routes
- [ ] CORS headers configured for `/api/*`

## Deployment

### Preview Deployment
- [ ] Preview deployment triggered (push to branch or PR)
- [ ] Build succeeds in Vercel
- [ ] Preview URL accessible
- [ ] All features work on preview

### Production Deployment
- [ ] Promote preview to production OR deploy directly to production
- [ ] Production build succeeds
- [ ] Production URL accessible
- [ ] Custom domain configured (if applicable)

## Post-Deployment Verification

### Core Functionality
- [ ] Dashboard loads at production URL
- [ ] Statistics cards show correct counts
- [ ] Map renders with all incident markers
- [ ] Incident list loads and paginates
- [ ] Filters work (hazard, urgency, province, district)
- [ ] Incident detail modal opens correctly

### Incident Management
- [ ] Report form submits successfully
- [ ] New incident appears in dashboard immediately
- [ ] Incident appears in Supabase Table Editor
- [ ] Verification workflow: VERIFIED/REJECTED works
- [ ] Verified incidents show on public map
- [ ] Verification notes saved

### AI Features
- [ ] Classification endpoint returns response
- [ ] Response includes `modelUsed` field
- [ ] Falls back to `keyword-fallback` if no LLM configured
- [ ] Extraction endpoint works (fallback: `keyword-fallback`)
- [ ] Triage endpoint works (fallback: `rule-fallback`)
- [ ] Summarize endpoint works (fallback: `template-fallback`)
- [ ] Bilingual summaries (EN/NE) generated

### Notifications
- [ ] Discord webhook receives test payload (if configured)
- [ ] `OPENCLAW_TEST_MODE=true` prevents real alerts
- [ ] Bilingual messages render correctly

### Performance & Monitoring
- [ ] Page load times acceptable (< 3s)
- [ ] API response times < 5s (AI may take longer)
- [ ] No 5xx errors in Vercel Function logs
- [ ] No CORS errors in browser console
- [ ] Map tiles load without CSP errors

### Security
- [ ] No secrets in client bundle (check Network tab)
- [ ] `SUPABASE_SERVICE_ROLE_KEY` not exposed to client
- [ ] API routes accept only expected methods
- [ ] Input validation on all endpoints

## Rollback Plan

If critical issues found:
- [ ] Previous deployment promoted in Vercel Dashboard
- [ ] Supabase data unaffected (no rollback needed)
- [ ] Local development unchanged

## Sign-Off

| Check | Verified By | Date |
|-------|-------------|------|
| Pre-deployment | | |
| Vercel config | | |
| Preview deploy | | |
| Production deploy | | |
| Post-deployment | | |

---

## Quick Commands Reference

```bash
# Local development
pnpm run dev              # Start dev server
pnpm run build            # Production build
pnpm run start            # Start production server
pnpm lint                 # Run ESLint
pnpm test                 # Run tests
pnpm tsc --noEmit         # Type check

# Migration
npx tsx src/lib/supabase/migrate.ts

# Vercel CLI
vercel login              # Authenticate
vercel link               # Link project
vercel                    # Preview deploy
vercel --prod             # Production deploy
vercel env pull           # Pull env vars locally
vercel logs <deployment>  # View function logs
```