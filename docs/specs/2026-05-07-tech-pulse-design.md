# tech.pulse — Design Spec

**Date:** 2026-05-07  
**Status:** Approved  
**Type:** Standalone website (separate repo + domain, linked from portfolio)

---

## 1. Concept

tech.pulse is a real-time tech ecosystem intelligence dashboard. It aggregates data from 8 public APIs and surfaces a single core insight: the gap between what developers *talk about* and what they actually *ship*.

The central invented metric — the **Truth Gap** — is `reality_rank − hype_rank`. Positive = underrated (used more than discussed). Negative = overhyped (discussed more than downloaded).

The site has no user accounts, no login, no backend beyond a lightweight proxy for rate-limited APIs. It is a read-only data experience.

---

## 2. Three Modes

### ◎ Now
Real-time snapshot of the ecosystem. Data refreshes on page load and every 5 minutes.

- **Hero stats** (4 cards): GitHub commits/24h, HN stories/hr, PyPI downloads/today, Stack Overflow questions/today. Each card shows the raw number, a delta vs yesterday, a plain-English context sentence ("33 commits every minute"), and a live counter that ticks up in the browser.
- **Insight cards** (3): Algorithmically surfaced anomalies — most overhyped, biggest spike, GitHub pulse summary.
- **Truth Gap table**: 8 technologies ranked by gap score. Each row shows the tech name, dual progress bars (orange = hype score from HN/Dev.to/Lobste.rs, forest green = usage score from download APIs), the gap number, and a plain-English verdict ("Silent workhorse. Far more shipped than discussed.").
- **GitHub Trending**: Top 6 repos by stars gained today. Shows repo name, language tag, and star count.
- **Language distribution donut**: New repos created today by language (Python 31%, TypeScript 28%, JS 19%, Rust 12%, Go 10%).
- **Releases today**: Latest package releases across npm, PyPI, crates.io.
- **Package downloads bar**: PyPI, npm, react, vite, crates.io — normalized bars with absolute numbers.
- **HN + Lobste.rs top stories**: Score, source badge, title, comment count, age.
- **Stack Overflow hot tags**: Horizontal bars for top 5 tags + question counts.
- **Dev.to trending**: Top 2 articles with heart count and read time.
- **Live ticker** (fixed bottom): Continuous scroll of all key metrics from all sources.

### ⌛ Rewind
Identical layout to Now but data is historical. A date picker bar appears below the nav.

- **Date picker**: Native `<input type="date">` with shortcut buttons (Jan '20, '22, '23, '24, '25).
- **Then/now comparison**: Every hero stat card shows a strikethrough "was" value alongside the current value with a colored delta.
- **Viewing label**: Shows selected date and how long ago it was ("Viewing: Jan 1, 2022 — 4.3 years ago").
- Data for historical dates: served from a cached static dataset (GH Archive + Wayback snapshots) rather than live APIs.

### ◉ Orbit
Full-screen canvas animation — the ecosystem visualized as floating glass bubbles.

- **Bubble encoding**: size = download volume, pulse speed = hype level (fast = more hyped), color = category (language / framework / tool / runtime).
- **13 technologies** rendered: Python, JavaScript, TypeScript, React, Rust, LLM/AI, Go, Next.js, Vite, Docker, Bun, uv, Zig.
- **Hover tooltip**: Glass card showing name, key stats, and source breakdown.
- **Legend**: Glass card bottom-left explaining the encoding.
- No interaction beyond hover. Bubbles bounce off viewport edges with soft physics.

---

## 3. Data Sources

| Source | API | Data |
|---|---|---|
| GitHub | Events API + GH Archive | Commits/hr, push events, trending repos, language stats |
| Hacker News | Firebase Realtime API + Algolia | Story scores, comment counts, topic mentions |
| npm | registry.npmjs.org | Package download counts |
| PyPI | pypistats.org JSON API | Python package downloads, monthly totals |
| Crates.io | crates.io REST API | Rust crate download counts |
| Dev.to | dev.to public API | Article hearts, trending tags |
| Lobste.rs | lobste.rs/hottest.json | Story scores, comment counts |
| Stack Overflow | Stack Exchange API | Question counts by tag, hot questions |

All APIs are public and rate-limit safe at the polling interval used (5-minute refresh). No API keys required for current scope except Stack Exchange (free key, 10k requests/day).

---

## 4. Truth Gap Algorithm

```
hype_score(tech) = weighted_avg(
  HN_mentions_per_week   × 0.35,
  DevTo_articles_30d     × 0.25,
  Lobsters_mentions_30d  × 0.20,
  SO_questions_30d       × 0.20
) → normalized 0–100

usage_score(tech) = weighted_avg(
  package_downloads_day  × 0.50,
  GH_new_repos_30d       × 0.30,
  SO_accepted_answers_30d× 0.20
) → normalized 0–100

truth_gap = round(usage_score/10) − round(hype_score/10)
```

Labels: `gap > +2` → Underrated, `gap < -2` → Overhyped, `-2 to +2` → Balanced.

---

## 5. Design System

### Palette
```
Light mode base:  #d4c9bc (warm sand)
Dark mode base:   #18140f (deep espresso)

Accent colors (same name, different value in dark):
  --indigo   #4338ca / #818cf8
  --orange   #c4550a / #fb923c
  --forest   #155e36 / #4ade80
  --mauve    #5b21b6 / #c084fc
  --teal     #0f766e / #2dd4bf
  --rust     #92400e / #fbbf24
```

### Glass System
```css
backdrop-filter: blur(20px)
background: rgba(255,255,255, 0.42)   /* light */
background: rgba(255,255,255, 0.055)  /* dark */
border: 1px solid rgba(255,255,255, 0.65)
box-shadow: 0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6)
```

Background depth: 4 radial gradient blobs (indigo/orange/forest) fixed-positioned behind all cards so glass has something to blur through.

### Typography
- **Display numbers / tech names**: Syne 900
- **Body / UI text**: Inter 400/500/600
- **Labels / metadata / monospace**: JetBrains Mono 400/700
- All numbers: `font-feature-settings: 'tnum'; font-variant-numeric: tabular-nums`

### Cards
- All cards use the `.glass` class
- Hero stat cards: 3px colored top accent bar via `--accent` CSS variable + `::before`
- 3D tilt on hover: `perspective(900px) rotateX/Y` with lerped JS animation + moving shine highlight via `::after` radial gradient tracking mouse position

### Responsive Grid
```
≥1025px: 4-col hero, 3-col insights/bottom, 2+1 sidebar
768–1024px: 2-col hero, 2-col insights
≤640px: all single column
```

### Dark Mode
- Toggle button in nav
- `body.dark` class flips all CSS custom properties
- Transition: `background .4s, color .4s` on body

---

## 6. Tech Stack

- **Framework**: React 18 + Vite (consistent with portfolio)
- **Styling**: CSS custom properties (no Tailwind — the glass system needs raw CSS)
- **Canvas**: vanilla Canvas 2D API (Orbit view)
- **Data fetching**: native `fetch` with SWR-style local caching (`localStorage` with 5-min TTL)
- **Routing**: none — single page, tab switching via JS state
- **Deployment**: Vercel (matches portfolio pattern)
- **Domain**: `techpulse.dev` or subdomain of existing domain (TBD)

---

## 7. Project Structure

```
tech-pulse/
├── index.html
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx              # root, mode state, dark toggle
│   ├── styles/
│   │   ├── tokens.css       # CSS custom properties + dark overrides
│   │   ├── glass.css        # .glass, .glass-sm, tilt system
│   │   ├── layout.css       # .wrap, .g2-.g4, .g-side, .sec, breakpoints
│   │   └── typography.css   # font imports, .slabel, .hc-val, etc.
│   ├── components/
│   │   ├── Nav.jsx          # logo, tabs, chips, live badge, dark toggle
│   │   ├── Ticker.jsx       # fixed bottom ticker
│   │   ├── now/
│   │   │   ├── HeroStats.jsx
│   │   │   ├── InsightCards.jsx
│   │   │   ├── TruthTable.jsx
│   │   │   ├── GHSidebar.jsx    # trending + donut + releases
│   │   │   └── BottomRow.jsx    # downloads + HN + SO
│   │   ├── rewind/
│   │   │   ├── RewindBar.jsx    # date picker + shortcuts
│   │   │   └── RewindView.jsx   # Now layout with comparison overlays
│   │   └── orbit/
│   │       └── OrbitCanvas.jsx  # canvas bubble animation
│   ├── hooks/
│   │   ├── useData.js       # fetch + 5min cache + fallback to mock
│   │   └── useTilt.js       # 3D tilt logic extracted to hook
│   ├── data/
│   │   ├── mock.js          # static mock data matching API shape
│   │   └── historical.js    # static snapshots for Rewind dates
│   └── lib/
│       └── truthGap.js      # scoring algorithm
```

---

## 8. API Integration Strategy

Phase 1 (launch): All data served from `mock.js` — static values matching the real API shape. Site is fully functional with realistic data. No API calls, no rate limits, no CORS.

Phase 2 (post-launch): Replace mock calls with real fetch in `useData.js`. Add a lightweight Vercel Edge Function as a proxy for Stack Exchange (needs API key) and to cache responses server-side.

Phase 3 (future): Historical data for Rewind backed by a GH Archive query job (BigQuery public dataset, runs weekly, output cached to S3/R2).

---

## 9. Out of Scope

- User accounts or personalization
- Real-time WebSocket updates (polling is sufficient)
- Server-side rendering (static SPA is fine)
- Mobile app
- Notifications or alerts
- Embedding on other sites
