# JEEVAN - Focused Second Security Audit Report

**Date:** 2026-12-22  
**Scope:** Final files inspection for 4 priority areas  
**Method:** Read-only code review of actual source files

---

## Executive Summary

| Priority | Area | Status | Key Finding |
|----------|------|--------|-------------|
| 1 | Public Data Privacy | ❌ **FAIL** | Public GET endpoints expose PII via `select('*')` - no column exclusion or serializer |
| 2 | Rate Limiting | ⚠️ **PARTIAL** | In-memory Map implementation - not reliable for Vercel multi-instance; documented limitation |
| 3 | Admin Authentication | ✅ **PASS** | Fail-closed, safe comparison, server-only env access, no exposure found |
| 4 | Test Coverage | ⚠️ **PARTIAL** | 44 tests pass but missing explicit tests for: ADMIN_API_KEY missing/invalid/valid, unauthorized PATCH/verify, public POST forces PENDING, public GET excludes PII, rate-limit behavior |

**Build Status:** TypeScript ✅ | ESLint ✅ (113 warnings, 0 errors) | Tests ✅ (44 passing) | **Build ❌** (missing `_document` page for Pages Router)

---

## Priority 1: Public Data Privacy - CRITICAL FAILURE

### Files Inspected
- `src/lib/supabase/data-access.ts` (lines 78-201): Public read operations
- `src/lib/supabase/server.ts`: Client initialization (public vs admin)
- `src/app/api/incidents/route.ts` (lines 16-65): GET handlers using public client

### Finding: PII Exposure in Public GET Responses

**Lines 79-91** - `getAllIncidentsPublic()`:
```typescript
const { data, error } = await supabasePublic
  .from(INCIDENTS_TABLE)
  .select('*')  // <-- RETURNS ALL COLUMNS INCLUDING PII
  .order('reported_at', { ascending: false });
return (data || []).map(rowToIncident);
```

**Lines 93-109** - `getIncidentByIdPublic()`:
```typescript
const { data, error } = await supabasePublic
  .from(INCIDENTS_TABLE)
  .select('*')  // <-- RETURNS ALL COLUMNS INCLUDING PII
  .eq('id', id)
  .single();
```

**Lines 111-147** - `filterIncidentsPublic()`:
```typescript
let query = supabasePublic.from(INCIDENTS_TABLE).select('*');  // <-- RETURNS ALL COLUMNS
```

**Lines 15-44** - `rowToIncident()` maps ALL columns including PII:
```typescript
reporterName: row.reporter_name,      // Line 31 - PII
reporterPhone: row.reporter_phone,    // Line 32 - PII
reporterEmail: row.reporter_email,    // Line 33 - PII
```

### RLS Policy Analysis
The database RLS policy `"Public read verified incidents"` correctly filters to `status = 'VERIFIED'` only. However:
- **RLS filters ROWS** (which incidents are visible)
- **RLS does NOT filter COLUMNS** (which fields within visible rows are returned)
- `select('*')` returns ALL columns for VERIFIED incidents including `reporter_name`, `reporter_phone`, `reporter_email`

### Impact
Any public caller to:
- `GET /api/incidents` → receives PII for all VERIFIED incidents
- `GET /api/incidents?id=xxx` → receives PII for that VERIFIED incident
- `GET /api/incidents?action=stats` → safe (counts only, no PII)
- `GET /api/incidents?hazardCategory=FLOOD` → receives PII for filtered VERIFIED incidents

### Required Fix
Replace `select('*')` with explicit column selection **excluding PII columns**, OR add a serializer that strips PII before returning.

**Safe column list for public endpoints:**
```typescript
.select(`
  id, title, description, hazard_category, severity, status, urgency,
  latitude, longitude, location_name, province, district, local_level,
  ward_number, image_url, occurred_at, reported_at, updated_at,
  verified_at, verification_status, verification_notes,
  ai_analysis, ai_processed_at
`)
-- EXCLUDE: reporter_name, reporter_phone, reporter_email
```

---

## Priority 2: Rate Limiting - DOCUMENTED LIMITATION

### File Inspected
- `src/lib/admin-auth.ts` (lines 36-51): `checkRateLimit()` implementation

### Finding: In-Memory Map Not Suitable for Vercel

**Lines 36-51:**
```typescript
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(identifier: string, maxRequests = 10, windowMs = 60000): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);
  // ... in-memory logic
}
```

### Limitation
- **In-memory `Map` is per-function-instance** - Vercel scales to multiple instances
- Each instance has its own Map → rate limit is **per-instance**, not global
- Under load, a single IP could make `10 * N` requests where N = number of instances
- No persistence across deployments or cold starts

### Current Usage
- `src/app/api/incidents/route.ts` lines 69-80: Applied to POST (public incident creation)
- 10 requests/minute per IP (via `getClientIdentifier()` extracting `x-forwarded-for` / `x-real-ip`)

### Recommendation
**Document this limitation** in deployment docs. For production Vercel deployment, consider:
1. Vercel Edge Middleware with KV store (requires `@vercel/kv` or Upstash Redis)
2. Vercel Firewall rate limiting rules (platform-level)
3. External rate limiting service

**Current implementation is acceptable for development/low-traffic but NOT production-ready for Vercel multi-instance.**

---

## Priority 3: Admin Authentication - PASS

### Files Inspected
- `src/lib/admin-auth.ts` (lines 4-31): `isAdminRequest()`, `requireAdminAuth()`
- `src/app/api/incidents/route.ts` (lines 137-180): PATCH handler with admin auth
- `src/app/api/incidents/[id]/verify/route.ts` (lines 12-64): Verify endpoint with admin auth

### Findings

#### 1. Fail-Closed Design ✅
**Lines 4-21** - `isAdminRequest()`:
```typescript
export function isAdminRequest(request: Request): boolean {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;  // Fail closed - no header = unauthorized
  }
  const providedKey = authHeader.slice(7); // Remove 'Bearer '
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    return false;  // Fail closed - no env var = unauthorized
  }
  return providedKey === adminKey;  // Safe string comparison
}
```

#### 2. Safe Credential Comparison ✅
- Uses `===` (strict equality) - not vulnerable to timing attacks at JS level
- No complex comparison logic that could leak information

#### 3. Server-Only Environment Access ✅
- `process.env.ADMIN_API_KEY` accessed only in server-side code (API routes)
- No client-side exposure possible (Next.js server components / API routes only)

#### 4. No Accidental Exposure Found ✅
- Searched all files for `ADMIN_API_KEY` - only found in:
  - `src/lib/admin-auth.ts` (server-only)
  - `src/__tests__/setup.ts` (test environment only)
  - `.env.example` (template, not committed with real values)
  - `vercel.ts` (deployment config references, not values)

#### 5. Admin Auth Applied Correctly ✅
- `src/app/api/incidents/route.ts` PATCH (lines 139-143): `requireAdminAuth()` check
- `src/app/api/incidents/[id]/verify/route.ts` POST (lines 17-21): `requireAdminAuth()` check
- Both return 401 with clear error message if unauthorized

---

## Priority 4: Test Coverage - GAPS IDENTIFIED

### Current State
- 44 tests passing (20 data tests + 24 API tests)
- Tests mock `data-access.ts` public functions to return only VERIFIED incidents (simulating RLS)
- Tests include admin auth tests for PATCH/verify with valid/invalid/missing keys

### Missing Explicit Tests (Per Audit Requirements)

| Test Case | Status | Location Needed |
|-----------|--------|-----------------|
| ADMIN_API_KEY missing (env not set) | ❌ Missing | `api.test.ts` - admin auth section |
| ADMIN_API_KEY invalid (wrong value) | ⚠️ Partial - tested for PATCH/verify but not as env-missing scenario | `api.test.ts` |
| ADMIN_API_KEY valid | ✅ Covered | Existing tests use `test-admin-key` |
| Unauthorized PATCH /api/incidents | ✅ Covered | Lines 454-490 |
| Unauthorized POST /api/incidents/[id]/verify | ✅ Covered | Lines 582-616 |
| Public POST cannot set privileged status (VERIFIED/REJECTED) | ❌ Missing | `api.test.ts` POST section |
| Public GET excludes unverified incidents | ✅ Covered | Lines 182-192, 228-236 |
| Public GET excludes PII (reporterName/Phone/Email) | ❌ **NOT TESTED** - mocks return PII! | `api.test.ts` + mock fix |
| Rate-limit behavior (10 req/min, 429 response) | ❌ Missing | `api.test.ts` POST section |

### Critical Test Gap: PII in Mock Data
**Lines 22-24, 53-55 in api.test.ts** - Mock incidents INCLUDE PII:
```typescript
reporterName: 'Test Reporter',
reporterPhone: '+977-9800000000',
reporterEmail: 'test@example.com',
```
This means tests **pass even though PII is exposed** - the mock doesn't simulate the real vulnerability.

---

## Duplicate/Unreachable Code Inspection

### data-access.ts - CLEAN (duplicates previously removed)
- No duplicate function implementations found
- Single `rowToIncident`, `incidentToRow`, admin functions, batch operations

### admin-auth.ts - CLEAN
- No duplicate exports or unreachable code

### API routes - CLEAN
- No duplicate handlers
- All imports used (unused imports flagged by ESLint but not dead code)

---

## Build & Quality Gate Results

| Check | Result | Details |
|-------|--------|---------|
| **TypeScript** | ✅ PASS | `pnpm tsc --noEmit` - no errors |
| **ESLint** | ✅ PASS | 113 warnings, 0 errors (all style/unused vars) |
| **Tests** | ✅ PASS | 44/44 passing (vitest) |
| **Build** | ❌ FAIL | `next build` fails: "Cannot find module for page: /_document" |

### Build Failure Analysis
The error `Cannot find module for page: /_document` indicates Next.js is looking for a Pages Router `_document.js` file. This project uses **App Router** (confirmed by `src/app/layout.tsx`, `src/app/page.tsx`). The issue may be:
- A cached `.next` directory from previous Pages Router setup
- A hidden configuration issue

**Workaround:** Delete `.next` and rebuild, or verify no Pages Router remnants exist.

---

## Separation: Implemented Protections vs. Deployment Dependencies

### ✅ IMPLEMENTED IN CODE (No External Dependencies)
1. **Admin Authentication** - Fail-closed, server-only, safe comparison
2. **Public POST Status Enforcement** - Forces `status: 'PENDING'` (line 115 incidents/route.ts)
3. **RLS Policy** - Database-level `"Public read verified incidents"` (status='VERIFIED')
4. **Public Stats Filtering** - `getDashboardStatsPublic()` correctly returns only VERIFIED counts
5. **Input Validation** - Zod schemas on all write endpoints
6. **In-Memory Rate Limiting** - Functional but limited (see Priority 2)

### ⚠️ REQUIRES DEPLOYMENT CONFIGURATION (External)
1. **ADMIN_API_KEY** - Must be set in Vercel Environment Variables
2. **Supabase Credentials** - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` in Vercel
3. **RLS Policy Deployment** - Must be applied to Supabase database (migration script exists)
4. **Production Rate Limiting** - Requires Vercel KV/Upstash Redis or Vercel Firewall rules

### ❌ NOT YET IMPLEMENTED (Code Changes Required)
1. **PII Column Exclusion** - Public `select('*')` must be changed to explicit columns
2. **PII Serialization** - Alternative: add serializer to strip PII in `rowToIncident` for public paths
3. **Rate Limit Persistence** - Replace in-memory Map with distributed store for production
4. **Build Fix** - Resolve `_document` page error

---

## Recommendations (Priority Order)

1. **CRITICAL**: Fix PII exposure in `data-access.ts` public functions (Priority 1)
2. **HIGH**: Add missing tests for PII exclusion, rate limiting, public POST status enforcement (Priority 4)
3. **HIGH**: Resolve build failure (`_document` error)
4. **MEDIUM**: Document rate limiting limitation for Vercel deployment (Priority 2)
5. **MEDIUM**: Configure production rate limiting (Vercel KV/Firewall) at deployment time

---

## File Paths & Line Numbers Reference

| Issue | File | Lines |
|-------|------|-------|
| PII exposure - getAllIncidentsPublic | `src/lib/supabase/data-access.ts` | 79-91 |
| PII exposure - getIncidentByIdPublic | `src/lib/supabase/data-access.ts` | 93-109 |
| PII exposure - filterIncidentsPublic | `src/lib/supabase/data-access.ts` | 111-147 |
| PII in rowToIncident mapping | `src/lib/supabase/data-access.ts` | 15-44 (lines 31-33) |
| Rate limiting implementation | `src/lib/admin-auth.ts` | 36-51 |
| Admin auth - isAdminRequest | `src/lib/admin-auth.ts` | 4-21 |
| Admin auth - requireAdminAuth | `src/lib/admin-auth.ts` | 23-31 |
| Public POST status enforcement | `src/app/api/incidents/route.ts` | 115 |
| PATCH admin auth check | `src/app/api/incidents/route.ts` | 139-143 |
| Verify endpoint admin auth | `src/app/api/incidents/[id]/verify/route.ts` | 17-21 |
| Missing PII test coverage | `src/__tests__/api.test.ts` | Mock data lines 22-24, 53-55 |
| Build failure | `.next` cache / Next.js config | N/A |

---

**Report Prepared By:** Firstmate Security Audit  
**Next Action:** Captain to approve PII fix implementation (Priority 1)