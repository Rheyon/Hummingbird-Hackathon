# JEEVAN Disaster Intelligence Platform — UI/UX Audit Report

**Date:** 2026-12-22  
**Auditor:** Firstmate AI  
**Scope:** Comprehensive code-level audit of 10 evaluation areas  
**Method:** Static source code inspection (no runtime browser automation)

---

## Executive Summary

JEEVAN is a well-structured Next.js 14+ disaster intelligence platform with strong foundational architecture: TypeScript strict typing, Tailwind CSS with a thoughtful custom color palette, MapLibre GL integration for Nepal map visualization, bilingual English/Nepali support, and a sophisticated AI analysis pipeline via FreeLLMAPI. The codebase demonstrates professional engineering practices—component modularity, type safety, and separation of concerns.

**However**, the UI/UX has significant gaps when measured against modern disaster intelligence platforms (e.g., UNOCHA ReliefWeb, PDC DisasterAWARE, Google Crisis Map, Sahana Eden). The platform currently feels like a **functional prototype** rather than a production-grade operational tool. Critical workflows are missing, mobile experience is untested/underdeveloped, AI integration lacks transparency and trust signals, and the visual design, while consistent, lacks the information density and rapid-scannability required for emergency operations centers.

---

## 1. Dashboard Layout & Visual Hierarchy

### What Currently Exists
- **Root redirect** (`/`) → `/dashboard`
- **Stats grid** (4 cards): Total Incidents, Pending Verification, Verified, Critical — with icons, counts, trend indicators (hardcoded `+12%`, `+3`, `+8%`, `+2`)
- **View toggle**: Map / List buttons with active state styling
- **Filter bar**: Hazard category select, Urgency select, Province select — all single-select dropdowns
- **Incident list**: Cards rendered via `IncidentCard` component, sorted by `reportedAt` descending
- **Empty state**: Illustrated empty state with "No incidents found" and "Report Incident" CTA
- **Layout**: Single-column, max-w-7xl centered, 24px padding, 8px gap between sections

### What Is Underdeveloped
| Issue | Impact |
|-------|--------|
| **No true dashboard density** — stats cards are decorative, not operational | Operators cannot see at-a-glance: active hazards by type, geographic clustering, resource gaps, SLA breaches |
| **Hardcoded trend indicators** — no real delta calculation | Misleading "fake data" erodes trust; trends should compute from time-window comparisons |
| **Single-filter paradigm** — no multi-select, no saved filter presets | Analysts cannot combine "FLOOD + LANDSLIDE in Koshi + Bagmati, CRITICAL + HIGH" in one view |
| **No temporal controls** — no date range picker, no "last 24h / 7d / 30d" quick filters | Disaster ops are inherently time-bound; missing core operational filter |
| **No summary row** — no totals, no "showing X of Y" | Pagination context missing (though current data fits one page) |
| **Map/List toggle is binary** — no split view, no map-driven list filtering | Cannot "click region on map → filter list to that province" |

### What Should Be Improved
1. **Upgrade stats cards to operational KPIs**: Active incidents by hazard, verification backlog age (oldest pending), critical unverified count, avg time-to-verify, incidents per province (mini sparklines)
2. **Real trend computation**: Compare current window vs prior window (e.g., last 24h vs prior 24h)
3. **Multi-select filter chips** with "clear all" and URL-state persistence (shareable links)
4. **Date range picker** with presets (Last 1h, 6h, 24h, 7d, Custom) + relative time display ("Updated 3 min ago")
5. **Split-view mode**: Map left (60%), list right (40%) with synchronized selection
6. **Keyboard shortcuts**: `M`=map, `L`=list, `/`=focus search, `F`=filters, `Esc`=clear selection

### New Functionality Necessary
- **Operational dashboard mode** toggle: "Analyst" (dense, multi-panel) vs "Briefing" (executive summary cards)
- **Real-time indicator**: WebSocket/polling status badge ("Live · 3s ago" vs "Stale · 2m ago")
- **Alert banner** for system-wide events (e.g., "Monsoon alert active — 12 districts elevated")
- **Export controls**: CSV/GeoJSON download of filtered set, PDF briefing pack
- **Saved views**: Named filter combinations per user/role

---

## 2. Sidebar & Navigation

### What Currently Exists
- **No persistent sidebar/navigation component** in the codebase
- **Top navigation only**: JEEVAN logo + 4 text links (Dashboard, Report Incident, Verification, All Incidents) — rendered in `dashboard/page.tsx` header
- **No active state highlighting** beyond `aria-current="page"` on current page
- **No user menu, notifications, settings, language switcher, help**

### What Is Underdeveloped
| Missing Element | Operational Consequence |
|-----------------|------------------------|
| **Persistent left sidebar** | No consistent access to secondary pages (Admin, Settings, Analytics, Resources, SOPs) |
| **Breadcrumb trail** | Deep pages (incident detail, verification detail) lack context |
| **Notification center** | No inbox for verification requests, AI review flags, system alerts |
| **User/role context** | No distinction between Reporter, Verifier, Analyst, Admin — all see same UI |
| **Language switcher** | Bilingual support exists in forms but no global EN/NE toggle in chrome |
| **Quick actions** | No "New Report" FAB, no "My Assignments", no "Recent" history |

### What Should Be Improved
1. **Add persistent sidebar** with collapsible rail (icon-only) and expanded states
2. **Role-based navigation groups**: Operations (Dashboard, Map, Incidents, Verification), Intelligence (Analytics, Reports, AI Insights), Administration (Users, Settings, Data Sources, Audit Log)
3. **Global language switcher** in top-right (persists to localStorage, applies to all static labels)
4. **Notification bell** with count badge, dropdown with mark-read/archive actions
5. **User avatar menu**: Profile, Preferences, Keyboard shortcuts, Help docs, Sign out

### New Functionality Necessary
- **Command palette** (`Cmd+K`): Fuzzy search across incidents, actions, pages, settings
- **Contextual sidebar**: On incident detail → show related incidents, verification history, AI analysis, map context
- **Responsive behavior**: Sidebar collapses to bottom tab bar on mobile (< 768px)
- **Deep linking**: Every filter state, selection, and view mode reflects in URL for bookmarking/sharing

---

## 3. Nepal Map Quality & Usefulness

### What Currently Exists (`src/components/map/NepalMap.tsx`)
- **MapLibre GL JS** with OpenStreetMap raster tiles (fallback to CartoDB light)
- **Nepal boundary GeoJSON** loaded from `/nepal-provinces.geojson` (province polygons)
- **Incident markers**: Colored by hazard category (8 categories, distinct colors), sized by severity (1–5 → 8–24px radius)
- **Critical/High urgency labels**: Text labels on map for urgency ≥ HIGH
- **Popup on click**: Title, hazard badge, urgency badge, location, description excerpt, "View Details" link
- **Map controls**: Zoom, fullscreen, navigation; fitBounds to incidents or Nepal extent
- **Client-side only** (`use client`), dynamic import with `ssr: false`

### What Is Underdeveloped
| Gap | Why It Matters |
|-----|----------------|
| **Raster tiles only** — no vector tiles, no style customization | Cannot toggle base layers (satellite, terrain, dark mode), no high-DPI crispness, no offline/cacheable style |
| **No hazard layer toggles** | Cannot isolate "show only FLOOD" or "hide LOW urgency" on map |
| **No clustering** | At national zoom, 6 demo markers overlap in Kathmandu valley; real data would be unusable |
| **No heatmap / density layer** | Cannot visualize incident concentration by hazard type or time window |
| **No temporal animation** | No "play timeline" to see incident progression over hours/days |
| **No measurement tools** | Cannot measure distance, area, radius — critical for evacuation planning |
| **No drawing/annotation** | Cannot mark evacuation zones, draw polygons for affected areas, add notes |
| **No coordinate display** | No lat/lng readout on hover, no MGRS/UTM for military/NGO coordination |
| **Popup is basic** | No inline AI summary, no quick actions (verify, assign, escalate), no photo/media preview |
| **Province boundaries only** | No district, municipality, or ward boundaries — too coarse for local response |
| **No offline / export** | Cannot export map image for situation reports, no print layout |

### What Should Be Improved
1. **Vector tile stack** (MapLibre style JSON) with custom JEEVAN style: dark/light modes, hazard-aware color ramps, multilingual labels (EN/NE)
2. **Marker clustering** (supercluster) with cluster count badges, spiderfy on click
3. **Layer control panel**: Base layers (OSM, Satellite, Terrain, Dark) + Overlays (Incidents by hazard, Heatmap, Admin boundaries, Infrastructure: hospitals, roads, shelters)
4. **Time slider** with play/pause, step forward/back, speed control
5. **Enhanced popup**: Tabbed (Summary | AI Analysis | Verification | Media | Actions) with inline triage actions
6. **Responsive sizing**: Map height = viewport - header - filters (not fixed 600px)

### New Functionality Necessary
- **Situation map mode**: Split screen — map left, incident timeline right; synchronized selection
- **Resource overlay**: Shelters, hospitals, warehouses, response teams as toggleable layers with capacity/occupancy
- **Impact radius visualization**: Buffer zones around incidents (flood extent, landslide runout, earthquake shake map)
- **Collaborative annotations**: Multi-user drawing with attribution, saved to incident record
- **Print/export layout**: A4/A3 situation map with legend, scale bar, north arrow, timestamp, classification banner
- **Mobile touch gestures**: Pinch-zoom, two-finger rotate, long-press for context menu

---

## 4. Typography, Spacing, Colours & Consistency

### What Currently Exists
**Typography** (`tailwind.config.ts`, `globals.css`):
- **Font families**: `font-sans` = Inter (Latin), `font-devanagari` = Noto Sans Devanagari (Nepali)
- **Class utilities**: `.font-sans`, `.font-devanagari`, `.text-balance`
- **No explicit type scale** — relies on Tailwind defaults (`text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`)

**Spacing**: Tailwind default scale (4px base). Used consistently in components (p-4, p-6, gap-4, gap-6, space-y-4).

**Colors** (`tailwind.config.ts`):
```ts
primary: { 50–950 } // Blue: 500=#3b82f6, 600=#2563eb, 700=#1d4ed8
danger: { 50–950 }  // Red: 500=#ef4444, 600=#dc2626
warning: { 50–950 } // Amber: 500=#f59e0b, 600=#d97706
success: { 50–950 } // Emerald: 500=#10b981, 600=#059669
```
**Hazard category colors** (`globals.css`): `.hazard-flood` (blue), `.hazard-landslide` (brown), `.hazard-fire` (orange), `.hazard-earthquake` (purple), `.hazard-storm` (indigo), `.hazard-lightning` (yellow), `.hazard-epidemic` (pink), `.hazard-other` (gray).

**Urgency colors**: `.urgency-critical` (danger-600), `.urgency-high` (danger-500), `.urgency-moderate` (warning-500), `.urgency-low` (success-500).

**Status colors**: `.status-verified` (success), `.status-pending` (warning), `.status-ai-processing` (primary), `.status-ai-complete` (primary), `.status-under-verification` (primary), `.status-rejected` (danger), `.status-archived` (gray).

**Component primitives**: `Card`, `Badge`, `Button`, `Input`, `Select`, `Textarea` — all in `src/components/ui/` with consistent APIs.

### What Is Underdeveloped
| Issue | Evidence |
|-------|----------|
| **No design token system** | Colors duplicated in Tailwind config AND CSS utilities; hazard/urgency/status colors not derived from single source |
| **Type scale undefined** | Heading hierarchy inconsistent: Dashboard uses `text-2xl font-bold`, Report uses `text-3xl`, Verification uses `text-2xl`; no semantic tokens (`heading-1`, `body-lg`, `caption`) |
| **Spacing inconsistencies** | Card padding: `p-6` (dashboard), `p-4` (incident card), `p-6` (verification); gap: `gap-4` vs `gap-6` vs `space-y-4` mixed |
| **No focus-visible consistency** | Buttons use `focus:ring-2 focus:ring-primary-500` but Input/Select use `focus:ring-2 focus:ring-primary-500 focus:border-primary-500` — outline offset varies |
| **Dark mode absent** | No `dark:` variants in Tailwind config; CSS variables defined but not used; `prefers-color-scheme` media query missing |
| **Nepali typography gaps** | `font-devanagari` applied only via class; no automatic language-based font switching; line-height for Devanagari not optimized (needs ~1.6–1.8) |
| **Color contrast unverified** | Danger-500 (#ef4444) on white = 4.5:1 (AA large only); Warning-500 (#f59e0b) on white = 2.8:1 (FAILS AA); hazard-yellow on white fails |
| **No motion/reduced-motion** | No `prefers-reduced-motion` handling; transitions on hover/focus but no global opt-out |

### What Should Be Improved
1. **Centralize design tokens** in `tailwind.config.ts` as single source; generate CSS variables from it; remove duplicate `.hazard-*`, `.urgency-*`, `.status-*` utilities
2. **Define semantic type scale**: `display`, `heading-1/2/3`, `body-lg`, `body`, `body-sm`, `caption`, `overline` — map to Tailwind `font-size`/`line-height`/`font-weight`
3. **Semantic color aliases**: `color-fg-primary`, `color-fg-muted`, `color-bg-surface`, `color-border`, `color-focus` — enable dark mode via `dark:` variants
4. **Fix contrast failures**: Warning/amber needs darker shade (e.g., `#b45309` = warning-700) for text on white; provide `on-warning` token
5. **Consistent focus ring**: `focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500` globally
6. **Spacing rhythm**: 4px base; use `space-y-4` for vertical stacks, `gap-4` for grids, `p-4`/`p-6` for cards (sm/lg)

### New Functionality Necessary
- **Dark mode toggle** (system / light / dark) persisted to localStorage, applied to `<html>` class
- **High contrast mode** for field/low-light use
- **RTL-ready layout primitives** (though Nepali is LTR, future-proofing)
- **Design token documentation** (Storybook or static page) for contributor onboarding
- **Automated contrast testing** in CI (axe-core / lighthouse)

---

## 5. Incident Reporting Experience

### What Currently Exists (`src/components/incidents/IncidentForm.tsx`, `/report/page.tsx`)
- **Comprehensive single-page form** with 6 field groups: Incident Details, Location, Hazard Classification, Casualties & Impact, Reporter Information, Additional Information
- **Bilingual labels** (EN/NE) for every field via `labels[lang]` object
- **Client-side validation** with inline error messages (red text, `aria-invalid`, `aria-describedby`)
- **Hazard category selector** with icon + name + description cards (radio-group style)
- **Urgency selector** with color-coded badges and guidance text
- **Location cascade**: Province → District → Local Level → Ward (selects populated from `NEPAL_PROVINCES` + hardcoded district maps)
- **Coordinate input** (lat/lng) with "Use My Location" button (Geolocation API)
- **Casualty counters**: Deaths/Injured/Missing number inputs with min=0
- **Affected counts**: Families/Individuals/Households
- **Infrastructure damage**: Houses destroyed/damaged, roads/bridges/schools/health facilities (text inputs)
- **Response actions & needs**: Multi-line textareas
- **AI analysis results display** (after submit): Classification, Extraction, Summary (EN/NE), Triage — each in expandable card with confidence badges
- **Submit flow**: Loading state, success toast with incident ID, reset form

### What Is Underdeveloped
| Gap | Operational Impact |
|-----|-------------------|
| **No progressive disclosure** | All fields visible at once — overwhelming for citizen reporters; should be wizard/stepper |
| **No offline / draft saving** | Field reporters in poor connectivity lose data; no localStorage autosave |
| **No photo/media upload** | Critical for verification — no image/video/document attachment |
| **No voice input** | Low-literacy reporters cannot use text-heavy form; Nepali voice-to-text missing |
| **No template/quick-report modes** | "Flood", "Landslide", "Fire" templates with pre-filled hazard-specific fields would accelerate reporting |
| **AI analysis runs only post-submit** | No real-time AI assistance while typing (hazard suggestion, severity estimate, duplicate detection) |
| **No duplicate detection** | Could check nearby recent incidents (same hazard, within 5km, 24h) before submit |
| **No offline map for location picking** | "Use My Location" only works with GPS; no map picker for manual pin placement |
| **No reporter verification** | Anonymous submissions allowed; no SMS/email OTP, no identity proofing |
| **No multi-language form state** | Language toggle switches labels but user-entered text stays in one language; no translation aid |
| **Accessibility gaps** | Radio groups for hazard/urgency lack `fieldset`/`legend`; error summary at top missing; focus management on step change absent |

### What Should Be Improved
1. **Wizard/stepper mode** (default for public): Step 1: What happened (hazard + description), Step 2: Where (map + address), Step 3: Impact (casualties + infrastructure), Step 4: Who (reporter), Step 5: Review & Submit
2. **Expert mode** (toggle): Single-page dense form for trained operators
3. **Real-time AI assist**: Debounced analysis on description blur → shows suggested hazard, severity, urgency, extraction preview
4. **Duplicate warning banner**: "Similar incident reported 2km away 3 hours ago — [View] [Continue Anyway]"
5. **Media upload**: Drag-drop zone, camera capture, max 10 files, 10MB each, EXIF GPS extraction
6. **Auto-save draft** to localStorage every 30s; restore on return with "Continue draft" banner
7. **Voice input button** per textarea (Web Speech API) with Nepali language support
8. **Keyboard-first**: `Tab` navigation logical, `Enter` submits only on final step, `Esc` cancels/closes modals

### New Functionality Necessary
- **Public reporting URL** (no auth) vs **Operator reporting** (authenticated, pre-filled org)
- **SMS/WhatsApp/IVR ingestion** webhook endpoints for non-smartphone reporters
- **Incident template library**: Admin-configurable hazard-specific forms
- **Offline-first PWA**: Service worker caches form, queues submissions, syncs on reconnect
- **Translation helper**: "Write in Nepali → auto-translate to English for intl partners" (and vice versa)
- **Submission receipt**: PDF/QR code with incident ID, timestamp, key details for reporter reference

---

## 6. Incident Management & Verification Interfaces

### What Currently Exists
**All Incidents** (`/incidents/page.tsx`):
- Search input (debounced 300ms) with "Search..." placeholder
- Filter bar: Hazard, Urgency, Status, Province (single-select each)
- Pagination: 10 per page, prev/next, page numbers, "Showing X–Y of Z"
- Table-ish card list via `IncidentCard` (same as dashboard)
- Client-side filtering + pagination on full dataset

**Verification** (`/verification/page.tsx`):
- Stats cards: Pending Verification, Under Review, Verified Today, Rejected
- Same filter bar + search + pagination
- `IncidentCard` with additional "Verify" button (opens verification modal)
- Verification modal: Status select (Approved/Rejected/Request More Info), Notes textarea, Submit
- No verification history, no assignment, no SLA tracking

**IncidentCard** (`src/components/incidents/IncidentCard.tsx`):
- Hazard icon + category badge + urgency badge + status badge
- Title, location, time, description excerpt
- Expandable AI Analysis section (Classification, Extraction, Summary, Triage)
- Verification status badge with notes excerpt
- "View Details" link (non-functional — no detail page exists)

### What Is Underdeveloped
| Missing Capability | Why Critical |
|-------------------|--------------|
| **Incident detail page** | No deep-dive view: full description, all AI tabs, verification timeline, media gallery, map context, related incidents, audit log |
| **Verification workflow** | Single modal with 3 statuses — no assignment, no multi-reviewer consensus, no evidence checklist, no SLA timer, no escalation |
| **Bulk actions** | Cannot verify/reject/assign/export multiple incidents at once |
| **Verification queue management** | No "My Queue", "Unassigned", "Overdue", "Escalated" views; no round-robin or skill-based assignment |
| **Evidence management** | No attachment viewer, no geospatial verification (compare report coords vs satellite), no cross-reference with other sources |
| **Verification history / audit trail** | Modal shows only current status; no log of who changed what when |
| **Related incidents** | No auto-linking: same hazard nearby, same reporter, follow-up reports |
| **Status workflow** | `PENDING → AI_PROCESSING → AI_COMPLETE → UNDER_VERIFICATION → VERIFIED/REJECTED` exists in types but UI only exposes final step |
| **Communication thread** | No comments/notes thread between verifier, reporter, analyst |
| **Export / reporting** | No "Verification report" PDF, no CSV of verified incidents with all fields |

### What Should Be Improved
1. **Incident detail route** (`/incidents/[id]`): Full-screen layout — map left (50%), details right (50%) with tabs: Overview | AI Analysis | Verification | Media | Timeline | Related
2. **Verification workbench** (`/verification/[id]`): Split view — report left, verification form right; checklist: "Location confirmed", "Casualties verified", "Hazard type correct", "Photos match", "No duplicate"
3. **Assignment & SLA**: Auto-assign to verifier by province/hazard; show countdown timer; escalate after 4h (configurable)
4. **Bulk verification table**: Checkbox column, multi-select toolbar (Assign, Approve, Reject, Export, Request Info)
5. **Verification analytics**: Avg time-to-verify, verification rate by verifier, false positive/negative rates, backlog trend

### New Functionality Necessary
- **Multi-reviewer consensus**: Require 2 independent approvals for CRITICAL; show agreement/disagreement
- **Evidence comparison**: Side-by-side reporter photo vs satellite imagery vs OSM
- **AI-assisted verification**: Highlight discrepancies between AI extraction and manual entry; auto-flag inconsistencies
- **Verification templates**: Checklists per hazard type (flood: water level, inundation extent, shelter status; landslide: blockage length, debris volume, slope angle)
- **Mobile verification app**: Offline-capable PWA for field verifiers with GPS-stamped photos
- **Integration hooks**: Push verified incidents to external systems (OCHA API, government DMIS, Sahana, custom webhooks)

---

## 7. AI Integration & Visibility

### What Currently Exists
**Backend types** (`src/lib/data.ts`, `src/types/index.ts`):
- **Four-stage pipeline**: Classification → Extraction → Summary → Triage
- **Rich output types**: Each stage has structured schema with confidence scores, reasoning, alternatives, bilingual summaries
- **Demo data** includes full AI analysis for 6 incidents — demonstrates intended richness

**Frontend display** (`IncidentCard.tsx`):
- Expandable "AI Analysis" section with 4 cards: Classification, Extraction, Summary, Triage
- Confidence badges (High ≥80% green, Medium 50-79% yellow, Low <50% red)
- Classification shows hazard, confidence, reasoning, alternatives, severity estimate, keywords
- Extraction shows structured counts (casualties, affected, infrastructure, location, response, needs)
- Summary shows EN/NE bilingual text, key points, urgency indicators
- Triage shows priority, recommended actions (with urgency + resources), risk factors, confidence, review requirement

**Report page**: After form submit, displays full AI analysis results in same card layout

### What Is Underdeveloped
| Gap | Trust/Usability Impact |
|-----|------------------------|
| **No "AI processing" state visibility** | `AI_PROCESSING` status exists but no UI shows spinner/progress; user sees nothing until complete |
| **No confidence calibration explanation** | "87% confidence" means nothing to operators — no tooltip: "Based on 1,243 similar historical incidents" |
| **No human-in-the-loop correction** | Verifiers cannot edit AI outputs; no "Accept / Edit / Reject" per field; corrections don't feed back to model |
| **No model version / provenance** | No display of which model/version produced analysis; no timestamp of analysis vs report time |
| **No uncertainty visualization** | Alternatives shown but not visually weighted; no "low confidence → flag for review" banner |
| **No AI explanation for triage actions** | Why "Deploy medical teams"? No link back to extraction findings (e.g., "12 injured → medical teams needed") |
| **No batch AI re-analysis** | Cannot re-run AI on existing incidents after model update |
| **No AI performance dashboard** | No metrics: classification accuracy, extraction F1, summary quality, triage precision/recall |
| **No fallback for API failure** | If FreeLLMAPI down, no degraded mode (manual classification only) |
| **Language consistency** | AI outputs have `language: 'en'` field but no guarantee Nepali summary quality; no side-by-side comparison |

### What Should Be Improved
1. **Processing indicator**: Inline skeleton/animation on card while `AI_PROCESSING`; toast on completion
2. **Confidence tooltips**: Hover → "Confidence based on similarity to N verified incidents of this hazard type"
3. **Editable AI fields**: Each extraction field shows AI value + manual override input; "Accept AI" button copies to manual
4. **Traceability links**: Triage action → highlight supporting extraction entities (casualties, infrastructure, needs)
5. **Model badge**: "Analyzed by Llama-3.1-70B · v2026.07 · 2.3s" in card footer
6. **Disagreement flag**: If verifier changes hazard/urgency → mark "Human-AI discrepancy" for review queue

### New Functionality Necessary
- **AI model management page**: Register models, set active, A/B test, view performance metrics
- **Human feedback loop**: "Was this analysis helpful?" per field → logs to fine-tuning dataset
- **Explainable AI panel**: SHAP/attention visualization for classification; entity highlighting for extraction
- **Batch re-processing**: Select incidents → "Re-analyze with current model" → progress queue
- **Degraded mode banner**: "AI service unavailable — manual classification required" with simplified form
- **Multilingual quality audit**: Side-by-side EN/NE summary comparison with native speaker rating
- **AI-assisted duplicate detection**: "This report resembles incident #DEMO-1 (92% similar) — [Merge] [Keep Separate]"

---

## 8. Mobile Responsiveness

### What Currently Exists
- **Tailwind responsive prefixes** used sporadically: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` (stats), `flex-col md:flex-row` (filter bars), `hidden md:block` (some labels)
- **Viewport meta** in `layout.tsx`: `width=device-width, initial-scale=1`
- **Touch targets**: Buttons use `px-4 py-2` (~44px height), inputs `h-10` — meet minimum
- **Map component**: Fixed `h-[600px]` — **not responsive**

### What Is Underdeveloped
| Component | Mobile Issue |
|-----------|-------------|
| **Dashboard stats** | 4 cards stack vertically (ok) but no horizontal scroll alternative for dense view |
| **Filter bar** | 4 selects stack → 4 full-width dropdowns = excessive scroll; no collapsible "Filters" drawer |
| **Incident cards** | Full-width cards ok, but AI analysis expandables become very long; no accordion limit |
| **Map** | **Fixed 600px height** — on mobile pushes content way down; no full-screen map toggle |
| **Report form** | Single-column stack works but 50+ fields = huge scroll; no stepper/wizard (see §5) |
| **Verification modal** | Fixed width `max-w-2xl` — on mobile overflows; no full-screen sheet |
| **Pagination** | Page numbers wrap awkwardly; no "Load more" infinite scroll option |
| **Navigation** | Top nav links wrap to 2 lines; no hamburger menu, no bottom tab bar |
| **Tables/lists** | No horizontal scroll containers for wide data; cards are only pattern |

### What Should Be Improved
1. **Map**: `h-[calc(100vh-200px)]` with `max-h-[600px]`; add "Fullscreen map" button → mobile sheet
2. **Filters**: Collapsible drawer on mobile (`< 768px`) with "Filters (3 active)" badge; apply/clear in drawer
3. **Navigation**: Hamburger menu → sidebar drawer; bottom tab bar for primary actions (Dashboard, Report, Map, Alerts)
3. **Incident cards**: Mobile-first — compact default, tap to expand; AI analysis in bottom sheet
4. **Forms**: Wizard/stepper mandatory on mobile (see §5)
5. **Modals**: `max-w-screen-sm` → full-screen sheet on mobile with drag handle
6. **Touch gestures**: Swipe between incident cards in detail view; pull-to-refresh on lists

### New Functionality Necessary
- **PWA manifest**: Installable, offline-capable, background sync for reports
- **Mobile-first map**: Vector tiles, touch-optimized controls, gesture handling
- **Field mode**: Simplified UI for reporters (large buttons, voice input, camera-first)
- **Responsive breakpoints audit**: Test at 320, 375, 428, 768, 1024, 1440; document component behavior at each
- **Performance budget**: < 3s TTI on 3G; map tiles lazy-loaded; code-split by route

---

## 9. Missing Pages & Important Workflows

### Pages That Do Not Exist But Are Essential

| Page / Route | Purpose | Priority |
|--------------|---------|----------|
| `/incidents/[id]` | Incident detail — full context, map, AI, verification, media, timeline, related | **Critical** |
| `/verification/[id]` | Verification workbench — evidence review, checklist, assignment, communication | **Critical** |
| `/analytics` | Trends, hazard patterns, geographic hotspots, verification performance, AI accuracy | **High** |
| `/resources` | Shelters, hospitals, warehouses, response teams — capacity, occupancy, contact | **High** |
| `/alerts` | Active alerts/warnings (monsoon, earthquake, landslide risk) — subscription, history | **High** |
| `/reports` | Generated situation reports, briefing packs, export templates, schedule | **Medium** |
| `/admin/users` | User management, roles, permissions, audit log | **Medium** |
| `/admin/data-sources` | API connectors, satellite feeds, sensor networks, webhook endpoints | **Medium** |
| `/admin/ai-models` | Model registry, evaluation, promotion, feedback review | **Medium** |
| `/settings` | User preferences: language, notifications, map style, units, display density | **Medium** |
| `/login` `/auth/*` | Authentication (OIDC/SAML), MFA, session management | **High** |
| `/onboarding` | Role-based guided tour, keyboard shortcuts, sample data walkthrough | **Low** |

### Workflows That Are Missing or Incomplete

| Workflow | Current State | Needed |
|----------|---------------|--------|
| **Incident lifecycle** | `PENDING → AI_PROCESSING → AI_COMPLETE → UNDER_VERIFICATION → VERIFIED/REJECTED` (types only) | Enforced state machine with UI transitions, SLA timers, automatic escalation |
| **Verification assignment** | None — modal shows all pending | Auto-assign by geography/hazard/workload; manual override; reassign |
| **Multi-level verification** | Single verifier | Level 1 (field), Level 2 (district), Level 3 (province/national) for CRITICAL |
| **Resource request & allocation** | None | Verified incident → resource request form → allocation dashboard → dispatch tracking |
| **Situation report generation** | None | Template-based SITREP: auto-populate from verified incidents → review → PDF/email |
| **Alert dissemination** | None | Create alert → select channels (SMS, app push, email, radio, TV) → target geography → send → track receipt |
| **After-action review** | None | Post-event: timeline reconstruction, lessons learned, update SOPs/hazard models |
| **Data import/export** | Manual JSON file | Scheduled imports (API, CSV, GeoJSON, KML, CAP/XML); exports with filters |
| **Multi-language content management** | Static labels only | CMS for dynamic content (alerts, SOPs, help) with translation workflow |
| **Audit & compliance** | None | Immutable log of all mutations (who, what, when, why) for legal/accountability |

---

## 10. Overall Professional Quality vs Modern Disaster Intelligence Platforms

### Benchmark Comparison

| Dimension | JEEVAN (Current) | Modern Standard (DisasterAWARE, ReliefWeb, CrisisMap) | Gap |
|-----------|------------------|------------------------------------------------------|-----|
| **Information density** | Low — spacious cards, lots of whitespace | High — compact tables, dense maps, multi-panel layouts | **Large** |
| **Real-time feel** | Static — no live indicators, no polling | Live — WebSocket updates, "updated 5s ago", auto-refresh | **Large** |
| **Map sophistication** | Basic markers + popups | Vector tiles, layers, clustering, heatmaps, time animation, measurement, annotation, offline | **Large** |
| **Verification workflow** | Single modal, 3 statuses | Multi-reviewer, checklists, SLA, evidence mgmt, audit trail, consensus, escalation | **Large** |
| **AI transparency** | Output display only | Explainable, editable, feedback loop, performance dashboards, model mgmt | **Large** |
| **Mobile/field readiness** | Untested, fixed-height map | PWA, offline-first, field modes, camera/GPS integration, voice | **Large** |
| **Multi-tenancy/roles** | None — single view | Role-based UI (Reporter, Verifier, Analyst, Admin, Public), org hierarchy | **Large** |
| **Interoperability** | None | CAP/XML, OCHA API, GeoRSS, WMS/WFS, STAC, custom webhooks | **Large** |
| **Accessibility** | Partial (ARIA labels, focus rings) | WCAG 2.1 AA certified, high contrast, screen reader tested, keyboard-first | **Medium** |
| **Design system** | Ad-hoc Tailwind + CSS utilities | Documented tokens, component library, Storybook, automated visual regression | **Medium** |
| **Code quality** | **Good** — TypeScript strict, modular, typed data layer | Comparable | **Small (strength)** |

### Honest Assessment

**JEEVAN is a strong prototype with production-grade code architecture but prototype-grade UX.**

**Strengths to preserve:**
- Clean TypeScript types modeling the domain accurately
- Well-structured component hierarchy with clear separation
- Bilingual support built into the data model (not bolted on)
- AI pipeline designed for richness (4 stages, structured outputs, confidence)
- MapLibre integration with Nepal GeoJSON — correct technical choice
- File-based persistence for MVP — pragmatic, no external DB dependency

**Critical weaknesses that block operational use:**
1. **No incident detail page** — the single most important view for analysts/verifiers
2. **Verification is a toy** — no assignment, SLA, evidence, audit, consensus
3. **Map is a visualization, not a tool** — no layers, clustering, measurement, annotation
4. **AI is a black box** — no explanation, correction, feedback, or performance visibility
5. **Mobile untested** — fixed map height, no field mode, no PWA
6. **No auth/roles** — cannot deploy multi-user
7. **No real-time** — static data, no live updates, no alerting
8. **Missing core workflows** — resource mgmt, SITREP, alert dissemination, AAR

### Recommended Next Steps (Priority Order)

| # | Initiative | Effort | Prerequisites |
|---|------------|--------|---------------|
| 1 | **Incident detail page** (`/incidents/[id]`) | 1–2 weeks | — |
| 2 | **Verification workbench** (`/verification/[id]`) | 2–3 weeks | #1 |
| 3 | **Map v2**: vector tiles, clustering, layer control, time slider | 3–4 weeks | MapLibre style design |
| 4 | **Auth + RBAC** (NextAuth/OIDC) | 2–3 weeks | Identity provider decision |
| 5 | **Mobile field mode + PWA** | 3–4 weeks | #1, #2 |
| 6 | **AI transparency panel** (explainable, editable, feedback) | 2–3 weeks | AI pipeline instrumented |
| 7 | **Analytics dashboard** | 2–3 weeks | Data warehouse / aggregation layer |
| 8 | **Resource & alert modules** | 4–6 weeks | #4, external integrations |
| 9 | **Design system hardening** (tokens, dark mode, a11y audit) | 2–3 weeks | Can parallelize |
| 10 | **Interoperability adapters** (CAP, OCHA, WMS) | Ongoing | Partner requirements |

---

## Appendix: Code Quality Observations (Non-UX)

> These are noted because they affect UX delivery velocity.

| Area | Observation |
|------|-------------|
| **Type safety** | Excellent — `strict: true`, no `any`, discriminated unions for status/urgency/hazard |
| **Component structure** | Good — UI primitives separated, page components compose cleanly |
| **Data layer** | Well-designed — file-based persistence with demo seed, clear CRUD, filter functions |
| **AI types** | Comprehensive — covers classification, extraction, summary, triage with bilingual support |
| **Error boundaries** | Missing — no React error boundaries, no global error UI |
| **Loading states** | Partial — form submit has loading, but no skeleton screens, no suspense boundaries |
| **Testing** | None visible — no unit, integration, or e2e tests |
| **CI/CD** | None visible — no GitHub Actions, no lint/typecheck/test in pipeline |
| **Bundle size** | Unknown — no `next build` analysis, MapLibre GL is heavy (~500KB gz) |
| **Performance** | No `next/image`, no dynamic imports for heavy components (map, charts), no caching headers |

---

*End of Audit Report*