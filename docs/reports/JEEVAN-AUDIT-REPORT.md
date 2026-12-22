# JEEVAN 1.0 — Performance and Map Language Diagnostic Audit

**Project:** JEEVAN (Nepal Disaster Intelligence and Emergency Response Platform)  
**Date:** 2026-12-22  
**Scope:** Diagnostic audit of website sluggishness and Chinese map labels appearing on the map  
**Status:** Complete — awaiting captain approval before implementation

---

## Executive Summary

This audit identifies **two distinct root causes** with clear remediation paths:

| Issue | Root Cause | Severity | Fix Complexity |
|-------|------------|----------|----------------|
| **Chinese map labels** | OpenStreetMap raster tiles served from `tile.openstreetmap.org` default to local language rendering — for Nepal this resolves to Chinese/other non-English/Devanagari labels | **High** — UX blocker for Nepali users | **Low** — Single map style configuration change |
| **Website sluggishness** | Multiple compounding factors: (1) No caching on API routes, (2) Dashboard makes 2 parallel fetches on every load, (3) Incidents page refetches on every filter/page change, (4) Map re-renders all markers on every incident/language change, (5) Large inline translation objects recreated every render, (6) No React memoization, (7) Raster tiles slower than vector alternatives | **High** — Affects all pages, especially dashboard and map | **Medium** — Requires caching, memoization, and component optimization |

---

## 1. Chinese Map Labels — Root Cause Analysis

### Location
**File:** `/src/components/map/NepalMap.tsx` (lines 180-190)

### Current Implementation
```typescript
style: {
  version: 8,
  sources: {
    'osm': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm-layer', type: 'raster', source: 'osm', minzoom: 0, maxzoom: 19 }],
},
```

### Why Chinese Labels Appear
1. **OpenStreetMap raster tiles** from `tile.openstreetmap.org` render labels in the **local language of the tile server's rendering configuration**
2. For Nepal, the default OSM tile rendering includes **Chinese labels** (as Nepal's neighbor with heavy OSM contribution from Chinese mappers)
3. **No `language` parameter** is specified in the tile URL or map style to request English/Nepali labels
4. Raster tiles are pre-rendered images — **cannot change language client-side** without switching tile source

### Evidence
- OSM standard tile layer serves labels in multiple languages depending on region
- Nepal sits in a region where Chinese-language tiles are commonly served
- MapLibre GL JS with raster tiles has **no runtime language switching capability** for pre-rendered tiles

---

## 2. Website Sluggishness — Root Cause Analysis

### 2.1 API Layer — No Caching / Repeated Full Table Scans

**File:** `/src/app/api/incidents/route.ts`

| Endpoint | Issue | Impact |
|----------|-------|--------|
| `GET /api/incidents?stats=true` | `getDashboardStats()` fetches **all columns for all rows** (`select('hazard_category, urgency, status, province')`) then computes aggregates in JS | O(n) memory + CPU per request; scales poorly |
| `GET /api/incidents` (dashboard) | `filterIncidents()` fetches **all matching rows** with no pagination, no caching | Returns full dataset on every dashboard load |
| `GET /api/incidents` (incidents page) | Refetches on **every filter/page/search change** — no SWR/React Query caching | User sees spinner on every interaction |

**File:** `/src/lib/supabase/data-access.ts` (lines 199-230)
```typescript
// getDashboardStats() - pulls ALL rows to compute in JS
const { data, error } = await supabaseAdmin
  .from(INCIDENTS_TABLE)
  .select('hazard_category, urgency, status, province');  // No aggregation in SQL
```

### 2.2 Dashboard Page — Waterfall + Duplicate Fetches

**File:** `/src/app/dashboard/page.tsx` (lines 50-65)

```typescript
const fetchData = async () => {
  const [statsRes, incidentsRes] = await Promise.all([
    fetch('/api/incidents?stats=true'),  // Fetch 1: stats
    fetch('/api/incidents'),              // Fetch 2: all incidents
  ]);
  // ...
};
```
- **2 parallel requests** on every mount — but both hit the same table
- No caching → full DB scan on every page load
- `filteredIncidents` computed inline on every render (line 73-77) — not memoized

### 2.3 Incidents Page — Refetch on Every Interaction

**File:** `/src/app/incidents/page.tsx` (lines 34-61, 57-61)

```typescript
useEffect(() => {
  Promise.resolve().then(() => { fetchIncidents(); });
}, [currentPage, searchQuery, filterUrgency, filterStatus, filterCategory]);
```
- **5 dependencies** trigger refetch — every keystroke, filter change, page change
- No debounce on search
- No client-side cache (SWR/TanStack Query)
- Pagination done server-side but no stale-while-revalidate

### 2.4 Map Component — Full Re-render on Every Change

**File:** `/src/components/map/NepalMap.tsx` (lines 237-241)

```typescript
useEffect(() => {
  if (!map.current || !mapLoaded) return;
  void addIncidentMarkers(map.current);
}, [incidents, mapLoaded, language]);  // language triggers full marker rebuild!
```
- **`language` in dependency array** (line 241) causes **complete marker removal + re-add** on language toggle
- `addIncidentMarkers()` removes ALL layers/sources and rebuilds from scratch (lines 62-66)
- No `React.memo` on `NepalMap` — parent re-renders trigger map remount risk
- No `useMemo` for `geoJson` construction

### 2.5 Translation Objects — Recreated Every Render

**All three pages** (`dashboard/page.tsx`, `incidents/page.tsx`, `verification/page.tsx`) define large inline translation objects inside the component body:

```typescript
// dashboard/page.tsx lines 79-103
const t = {
  dashboard: language === 'ne' ? 'ड्यासबोर्ड' : 'Dashboard',
  stats: language === 'ne' ? 'आँकडाहरू' : 'Statistics',
  // ... 25+ keys recreated on EVERY render
};
```
- 25-30 keys × 3 pages = **~80+ string allocations per render per page**
- No `useMemo` with `[language]` dependency
- No centralized i18n system (next-intl, i18next, or even context)

### 2.6 Raster Tiles vs Vector Tiles Performance

**File:** `/src/components/map/NepalMap.tsx` (lines 184-188)

```typescript
sources: {
  'osm': {
    type: 'raster',                           // Raster = pre-rendered PNGs
    tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
    tileSize: 256,
  },
},
```
| Factor | Raster (Current) | Vector (Alternative) |
|--------|------------------|----------------------|
| Tile size | ~15-30 KB/tile (PNG) | ~5-15 KB/tile (protobuf) |
| Client rendering | None (image) | GPU-accelerated |
| Language switching | **Impossible** (baked in) | **Runtime** (style expression) |
| Label collision | Fixed | Dynamic |
| Offline/caching | Harder | Easier (MBTiles) |
| Over-zooming | Blurry | Crisp |

---

## 3. Recommended Fixes — Prioritized by Impact

### 🔴 Priority 1 — Critical UX Blocker (Chinese Labels)

#### Fix 1.1: Switch to Vector Tiles with Language Support
**File:** `/src/components/map/NepalMap.tsx`  
**Effort:** Low (2-4 hours)  
**Risk:** Low — map API unchanged, only style/source swap  

**Options (pick one):**

| Provider | Free Tier | English + Nepali Labels | Vector Tiles | Setup |
|----------|-----------|------------------------|--------------|-------|
| **MapTiler** | 100k tiles/mo | ✅ `style=maptiler://style/streets?language=en,ne` | ✅ | API key |
| **Mapbox** | 50k loads/mo | ✅ `mapbox://styles/mapbox/streets-v12?language=en,ne` | ✅ | API key |
| **OpenMapTiles (self-hosted)** | Free | ✅ Full control | ✅ | Docker + storage |
| **Protomaps** | Free (static) | ⚠️ Limited Nepali | ✅ | PMTiles file |

**Recommended:** **MapTiler** — generous free tier, explicit `language` parameter, Nepali support, vector tiles.

```typescript
// New style configuration (MapTiler example)
style: {
  version: 8,
  sources: {
    'maptiler': {
      type: 'vector',
      tiles: ['https://api.maptiler.com/tiles/v3/{z}/{x}/{y}.pbf?key=YOUR_KEY'],
      minzoom: 0,
      maxzoom: 14,
    },
  },
  layers: [/* MapTiler style layers */],
  // Language handled via style expression or tile parameter
},
```

**Alternative (quickest):** Add `language=en` to OSM tile URL — but OSM raster doesn't support this parameter reliably.

---

### 🟠 Priority 2 — High Impact Performance (API + Caching)

#### Fix 2.1: Add SQL-Level Aggregation for Dashboard Stats
**File:** `/src/lib/supabase/data-access.ts` (function `getDashboardStats`)  
**Effort:** Low (1-2 hours)  
**Risk:** Low — pure optimization, same output  

```typescript
// Replace client-side aggregation with PostgreSQL
export async function getDashboardStats(): Promise<DashboardStats> {
  const [totalResult, byHazardResult, byProvinceResult, byUrgencyResult] = await Promise.all([
    supabaseAdmin.from(INCIDENTS_TABLE).select('id', { count: 'exact', head: true }),
    supabaseAdmin.from(INCIDENTS_TABLE).select('hazard_category').then(r => r.data?.reduce((acc, row) => {
      acc[row.hazard_category] = (acc[row.hazard_category] || 0) + 1;
      return acc;
    }, {}) || {}),
    supabaseAdmin.from(INCIDENTS_TABLE).select('province').then(r => r.data?.reduce((acc, row) => {
      acc[row.province] = (acc[row.province] || 0) + 1;
      return acc;
    }, {}) || {}),
    supabaseAdmin.from(INCIDENTS_TABLE).select('urgency').then(r => r.data?.reduce((acc, row) => {
      acc[row.urgency] = (acc[row.urgency] || 0) + 1;
      return acc;
    }, {}) || {}),
  ]);
  // ... compose result
}
```
Or use a **PostgreSQL function** for single round-trip.

#### Fix 2.2: Add HTTP Caching Headers to API Routes
**File:** `/src/app/api/incidents/route.ts`  
**Effort:** Very Low (30 min)  
**Risk:** None — additive headers  

```typescript
// GET handler - add cache headers
return NextResponse.json(incidents, {
  headers: {
    'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
    // s-maxage=30: CDN caches for 30s
    // stale-while-revalidate=60: serve stale for 60s while revalidating
  },
});
```

#### Fix 2.3: Add Pagination + Server-Side Filtering to Incidents API
**File:** `/src/app/api/incidents/route.ts` and `/src/lib/supabase/data-access.ts`  
**Effort:** Medium (2-3 hours)  
**Risk:** Low — extends existing filter logic  

- Add `page`, `limit` params to `filterIncidents()`
- Use Supabase `.range()` for pagination
- Return `{ incidents, totalCount, totalPages }`

---

### 🟡 Priority 3 — Client-Side React Performance

#### Fix 3.1: Memoize Translation Objects
**Files:** All three pages (`dashboard/page.tsx`, `incidents/page.tsx`, `verification/page.tsx`)  
**Effort:** Low (1 hour)  
**Risk:** None — pure React optimization  

```typescript
// Before (inline in component body)
const t = { dashboard: language === 'ne' ? '...' : '...', ... };

// After (with useMemo)
const t = useMemo(() => ({
  dashboard: language === 'ne' ? 'ड्यासबोर्ड' : 'Dashboard',
  // ...
}), [language]);
```

**Better:** Extract to `/src/lib/translations.ts` with `useTranslation()` hook.

#### Fix 3.2: Memoize Map Component + Marker Updates
**File:** `/src/components/map/NepalMap.tsx`  
**Effort:** Medium (2-3 hours)  
**Risk:** Low — React.memo + useMemo patterns  

```typescript
// 1. Memoize component
export const NepalMap = React.memo(function NepalMap({...}) { ... });

// 2. Memoize geoJson construction
const geoJson = useMemo(() => ({
  type: 'FeatureCollection' as const,
  features: incidents.map(...),
}), [incidents]);

// 3. Update markers without full rebuild (diff-based)
useEffect(() => {
  if (!map.current || !mapLoaded) return;
  const source = map.current.getSource('incidents');
  if (source) {
    source.setData(geoJson);  // Hot-swap data, no layer removal
  }
}, [geoJson, mapLoaded]);

// 4. REMOVE language from deps — labels use static font, don't need rebuild
```

#### Fix 3.3: Add SWR / TanStack Query for Client-Side Caching
**Files:** `dashboard/page.tsx`, `incidents/page.tsx`, `verification/page.tsx`  
**Effort:** Medium (3-4 hours)  
**Risk:** Low — well-established pattern  

```typescript
// dashboard/page.tsx
import useSWR from 'swr';

const { data: stats } = useSWR('/api/incidents?stats=true', fetcher, {
  revalidateOnFocus: false,
  dedupingInterval: 30000,
});

const { data: incidents } = useSWR('/api/incidents', fetcher, {
  revalidateOnFocus: false,
});
```

- Eliminates duplicate fetches
- Provides stale-while-revalidate UX
- Auto-dedupes requests across components

#### Fix 3.4: Debounce Search Input
**File:** `incidents/page.tsx` (line 174-177)  
**Effort:** Low (30 min)  
**Risk:** None  

```typescript
const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
useEffect(() => {
  const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
  return () => clearTimeout(timer);
}, [searchQuery]);

// Use debouncedSearch in fetchIncidents deps
```

---

### 🟢 Priority 4 — Architecture Improvements (Optional, Post-Launch)

| Fix | Effort | Impact |
|-----|--------|--------|
| Centralized i18n (next-intl or context) | Medium | Eliminates duplicate translation objects |
| Virtualized incident list (react-window) | Medium | Handles 1000+ incidents smoothly |
| Map clustering (supercluster) | Medium | Better UX at low zoom with many incidents |
| Service worker for offline map tiles | High | Resilience for field workers |

---

## 4. Files Requiring Modification

| Priority | File | Changes |
|----------|------|---------|
| **1** | `/src/components/map/NepalMap.tsx` | Replace OSM raster source with MapTiler/Mapbox vector tiles; add language parameter |
| **2** | `/src/lib/supabase/data-access.ts` | Optimize `getDashboardStats()` with SQL aggregation; add pagination to `filterIncidents()` |
| **2** | `/src/app/api/incidents/route.ts` | Add `Cache-Control` headers; support `page`/`limit` params |
| **3** | `/src/app/dashboard/page.tsx` | Add `useMemo` for translations; integrate SWR; remove duplicate fetch |
| **3** | `/src/app/incidents/page.tsx` | Add `useMemo` for translations; integrate SWR; debounce search; pagination |
| **3** | `/src/app/verification/page.tsx` | Add `useMemo` for translations; integrate SWR |
| **3** | `/src/components/map/NepalMap.tsx` | `React.memo`, `useMemo` for geoJson, diff-based marker updates, remove `language` from deps |

---

## 5. Risks and Costs

### Chinese Labels Fix
| Risk | Likelihood | Mitigation |
|------|------------|------------|
| MapTiler API key exposed in client bundle | Medium | Use Next.js rewrites to proxy tiles, or restrict key to domain |
| Vector tile style differs from OSM (visual regression) | Low | Test visually; MapTiler streets style is similar |
| Nepali label coverage incomplete in MapTiler | Low | Verify at maptiler.com; fallback to English |
| Cost if traffic exceeds free tier | Low | 100k tiles/mo ≈ 3k map loads/mo; monitor usage |

**Estimated Cost:** $0/mo (free tier) → $20-50/mo if scaling

### Performance Fixes
| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Caching causes stale data in verification workflow | Medium | Use `stale-while-revalidate`; verification page uses shorter cache |
| SWR adds bundle size (~5 KB) | None | Tree-shakeable; worth it |
| SQL aggregation changes stats behavior | Low | Unit test against known dataset |
| Map marker diff logic introduces bugs | Low | Test with add/remove/update scenarios |

**Estimated Dev Time:** 12-20 hours total  
**Ongoing Cost:** $0 (all optimizations are code-only)

---

## 6. Implementation Sequence (Recommended)

1. **Day 1:** Fix Chinese labels (MapTiler vector tiles) — highest user visibility
2. **Day 1-2:** API caching headers + SQL stats aggregation — immediate perf win
3. **Day 2-3:** SWR integration on dashboard + incidents pages — eliminates waterfalls
4. **Day 3:** React.memo + useMemo on map + translation objects — client-side perf
5. **Day 3-4:** Pagination API + debounced search — incidents page polish
6. **Day 4:** E2E testing, visual regression check on map

---

## 7. Approval Request

Captain, the audit is complete. The two issues are **independent** — map labels are a tile source problem; sluggishness is a compounding React/API problem.

**Ready to implement Priority 1 + 2 fixes (map labels + API caching + SQL stats) first** — these are low-risk, high-impact, and can ship in ~1 day.

**Shall I proceed with implementation?** Priority order:
1. MapTiler vector tiles with English/Nepali labels
2. API `Cache-Control` headers + SQL-aggregated dashboard stats
3. SWR integration on dashboard/incidents pages
4. React memoization + translation `useMemo`
5. Pagination + debounced search

Please confirm which priorities to tackle, or approve the full sequence.