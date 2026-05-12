# tech.pulse Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build tech.pulse — a standalone React/Vite SPA that visualizes real-time tech ecosystem data across three modes: Now (live dashboard), Rewind (time travel), and Orbit (animated bubble field).

**Architecture:** Single-page app with client-side mode switching (no router). All data served from a static mock layer in Phase 1; `useData` hook wraps the mock and is the only thing that changes when real APIs are wired in Phase 2. CSS custom properties drive the entire theme system including dark mode and glass morphism.

**Tech Stack:** React 18, Vite 8, Vitest 3, @testing-library/react, vanilla Canvas 2D, CSS custom properties (no Tailwind, no component library)

---

## File Map

```
tech-pulse/
├── index.html
├── vite.config.js
├── vitest.config.js
├── package.json
├── src/
│   ├── main.jsx
│   ├── App.jsx                          # root: mode state, dark toggle, layout
│   ├── styles/
│   │   ├── tokens.css                   # CSS custom properties + dark overrides
│   │   ├── glass.css                    # .glass class, ::after shine, tilt helpers
│   │   ├── layout.css                   # .wrap, .g2-.g4, .g-side, breakpoints
│   │   └── typography.css               # font imports, .slabel, .hc-val, etc.
│   ├── components/
│   │   ├── GlassCard.jsx                # .glass wrapper with useTilt applied
│   │   ├── Nav.jsx                      # logo, tabs (Now/Rewind/Orbit), dark toggle
│   │   ├── Ticker.jsx                   # fixed-bottom scrolling data strip
│   │   ├── now/
│   │   │   ├── NowView.jsx              # assembles all Now-mode sections
│   │   │   ├── HeroStats.jsx            # 4 hero stat cards with live counter
│   │   │   ├── InsightCards.jsx         # 3 insight cards
│   │   │   ├── TruthTable.jsx           # Truth Gap ranked table
│   │   │   ├── GHSidebar.jsx            # trending repos + donut + releases
│   │   │   └── BottomRow.jsx            # downloads + HN/LBST + SO/Dev.to
│   │   ├── rewind/
│   │   │   ├── RewindBar.jsx            # date picker bar with shortcuts
│   │   │   └── RewindView.jsx           # NowView layout with comparison overlays
│   │   └── orbit/
│   │       └── OrbitCanvas.jsx          # canvas bubble animation
│   ├── hooks/
│   │   ├── useData.js                   # fetch + 5-min localStorage cache + mock fallback
│   │   └── useTilt.js                   # 3D perspective tilt on mouse move (lerped)
│   ├── data/
│   │   ├── mock.js                      # static data matching API shape
│   │   └── historical.js               # static snapshots for Rewind date presets
│   └── lib/
│       └── truthGap.js                  # gap scoring: computeGap, gapLabel, gapClass, gapVerdict
├── src/lib/__tests__/
│   └── truthGap.test.js
└── src/hooks/__tests__/
    └── useData.test.js
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `tech-pulse/` (new project root, sibling to `portfolio/`)
- Create: `vite.config.js`
- Create: `vitest.config.js`
- Create: `src/main.jsx`

- [ ] **Step 1: Scaffold Vite + React project**

Run from `/Users/abhiramav/Documents/Projects/Claude/`:
```bash
npm create vite@latest tech-pulse -- --template react
cd tech-pulse
npm install
```

Expected output: project created, `node_modules/` installed.

- [ ] **Step 2: Install test dependencies**

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Configure Vitest**

Replace contents of `vite.config.js`:
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.js'],
  },
});
```

Create `src/test-setup.js`:
```javascript
import '@testing-library/jest-dom';
```

- [ ] **Step 4: Clean default boilerplate**

Delete: `src/App.css`, `src/index.css`, `src/assets/react.svg`, `public/vite.svg`

Replace `src/App.jsx` with:
```jsx
export default function App() {
  return <div>tech.pulse</div>;
}
```

Replace `src/main.jsx` with:
```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Replace `index.html` `<title>` with `tech.pulse` and remove the favicon link.

- [ ] **Step 5: Verify dev server starts**

```bash
npm run dev
```

Expected: Vite dev server running at `http://localhost:5173`. Browser shows "tech.pulse".

- [ ] **Step 6: Verify test runner works**

```bash
npm run test -- --run
```

Expected: "No test files found" — that's correct, no tests yet.

- [ ] **Step 7: Init git and commit**

```bash
git init
echo "node_modules" > .gitignore
echo "dist" >> .gitignore
git add .
git commit -m "feat: scaffold tech-pulse Vite+React project"
```

---

## Task 2: CSS Design System

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/glass.css`
- Create: `src/styles/layout.css`
- Create: `src/styles/typography.css`
- Modify: `src/main.jsx`

- [ ] **Step 1: Create tokens.css**

```css
/* src/styles/tokens.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300;0,14..32,400;0,14..32,500;0,14..32,600;0,14..32,700;1,14..32,400&family=JetBrains+Mono:wght@400;500;700&family=Syne:wght@700;800;900&display=swap');

*,*::before,*::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; scroll-behavior: smooth; }

:root {
  --bg0: #d4c9bc;
  --bg1: #ddd4c6;
  --text: #1c1510;
  --text2: #3a3028;
  --muted: #7a7068;
  --dim: #b0a498;

  --glass: rgba(255,255,255,0.42);
  --glass-hov: rgba(255,255,255,0.58);
  --glass-border: rgba(255,255,255,0.65);
  --glass-nav: rgba(212,201,188,0.8);
  --glass-shadow: 0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6);

  --blob1: rgba(100,80,200,0.15);
  --blob2: rgba(200,100,30,0.12);
  --blob3: rgba(30,140,100,0.10);

  --indigo: #4338ca;  --indigo-lt: rgba(67,56,202,0.12);
  --orange: #c4550a;  --orange-lt: rgba(196,85,10,0.12);
  --forest: #155e36;  --forest-lt: rgba(21,94,54,0.10);
  --mauve:  #5b21b6;  --mauve-lt:  rgba(91,33,182,0.10);
  --teal:   #0f766e;  --teal-lt:   rgba(15,118,110,0.10);
  --rust:   #92400e;  --rust-lt:   rgba(146,64,14,0.10);
}

body.dark {
  --bg0: #18140f;
  --bg1: #1f1a13;
  --text: #f0e8dc;
  --text2: #c8beb2;
  --muted: #7a7068;
  --dim: #3a3530;

  --glass: rgba(255,255,255,0.055);
  --glass-hov: rgba(255,255,255,0.095);
  --glass-border: rgba(255,255,255,0.1);
  --glass-nav: rgba(24,20,15,0.85);
  --glass-shadow: 0 4px 24px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06);

  --blob1: rgba(100,80,220,0.18);
  --blob2: rgba(220,120,30,0.14);
  --blob3: rgba(30,160,100,0.12);

  --indigo: #818cf8;  --indigo-lt: rgba(129,140,248,0.12);
  --orange: #fb923c;  --orange-lt: rgba(251,146,60,0.12);
  --forest: #4ade80;  --forest-lt: rgba(74,222,128,0.10);
  --mauve:  #c084fc;  --mauve-lt:  rgba(192,132,252,0.10);
  --teal:   #2dd4bf;  --teal-lt:   rgba(45,212,191,0.10);
  --rust:   #fbbf24;  --rust-lt:   rgba(251,191,36,0.10);
}

body {
  background: var(--bg0);
  color: var(--text);
  font-family: 'Inter', sans-serif;
  font-feature-settings: 'kern', 'liga', 'calt';
  min-height: 100vh;
  position: relative;
  transition: background 0.4s, color 0.4s;
}

/* Background depth blobs — glass panels blur through these */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background:
    radial-gradient(ellipse 60% 50% at 15% 10%,  var(--blob1), transparent 70%),
    radial-gradient(ellipse 50% 45% at 85% 20%,  var(--blob2), transparent 70%),
    radial-gradient(ellipse 45% 40% at 50% 80%,  var(--blob3), transparent 65%),
    radial-gradient(ellipse 35% 35% at 80% 75%,  var(--blob1), transparent 60%);
  transition: background 0.4s;
}
```

- [ ] **Step 2: Create glass.css**

```css
/* src/styles/glass.css */
.glass {
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: var(--glass-shadow);
  position: relative;
  overflow: hidden;
  will-change: transform;
  transition: background 0.3s, border-color 0.3s, box-shadow 0.3s;
}

/* Mouse-tracking shine highlight — --sx/--sy set by useTilt hook */
.glass::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: radial-gradient(
    circle at var(--sx, 50%) var(--sy, 50%),
    rgba(255,255,255,0.22) 0%,
    transparent 60%
  );
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s;
  z-index: 10;
}
.glass:hover { background: var(--glass-hov); }
.glass:hover::after { opacity: 1; }

.glass-sm {
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
}

/* Colored top accent bar on hero stat cards */
.hero-accent::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: var(--accent, var(--indigo));
  border-radius: 16px 16px 0 0;
}

/* State helpers */
.up   { color: var(--forest); }
.dn   { color: #dc2626; }
.eq   { color: var(--muted); }
.over  { color: #dc2626; }
.under { color: var(--forest); }
.bal   { color: var(--rust); }
.hidden { display: none !important; }
```

- [ ] **Step 3: Create layout.css**

```css
/* src/styles/layout.css */
.wrap {
  max-width: 1180px;
  margin: 0 auto;
  padding: 1.25rem 1.5rem 5rem;
  position: relative;
  z-index: 1;
}
.sec { margin-bottom: 1.5rem; }

.g1 { display: grid; grid-template-columns: 1fr; gap: 0.75rem; }
.g2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem; }
.g3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
.g4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; }
.g-side { display: grid; grid-template-columns: 2fr 1fr; gap: 0.75rem; align-items: start; }

@media (max-width: 1024px) {
  .g4   { grid-template-columns: repeat(2, 1fr); }
  .g3   { grid-template-columns: repeat(2, 1fr); }
  .g-side { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .g2, .g3, .g4, .g-side { grid-template-columns: 1fr; }
  .wrap { padding: 1rem 1rem 5rem; }
}
```

- [ ] **Step 4: Create typography.css**

```css
/* src/styles/typography.css */
.slabel {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--muted);
  margin-bottom: 0.7rem;
  display: flex;
  align-items: center;
  gap: 8px;
}
.slabel::after { content: ''; flex: 1; height: 1px; background: var(--glass-border); }
.slabel .dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

/* Hero stat cards */
.hc-val {
  font-family: 'Syne', sans-serif;
  font-size: 2.2rem;
  font-weight: 900;
  letter-spacing: -0.05em;
  line-height: 1;
  color: var(--text);
  font-feature-settings: 'tnum';
  font-variant-numeric: tabular-nums;
}
@media (max-width: 1024px) { .hc-val { font-size: 1.75rem; } }

.hc-lbl {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.6rem;
  color: var(--muted);
  margin-top: 5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.hc-delta {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 0.45rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.6rem;
  font-feature-settings: 'tnum';
}
.hc-ctx {
  font-size: 0.68rem;
  color: var(--muted);
  margin-top: 0.45rem;
  line-height: 1.6;
  padding-top: 0.45rem;
  border-top: 1px solid var(--glass-border);
}
.hc-ctx strong { color: var(--text); font-weight: 600; }

/* Truth table */
.tn {
  font-family: 'Syne', sans-serif;
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--text);
}
.ts {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.52rem;
  color: var(--muted);
  margin-top: 2px;
}
.gap-num {
  font-family: 'Syne', sans-serif;
  font-size: 1rem;
  font-weight: 900;
  font-feature-settings: 'tnum';
  letter-spacing: -0.02em;
}
.gap-word {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.48rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-top: 2px;
}

/* Ticker */
.ti { font-family: 'JetBrains Mono', monospace; font-size: 0.58rem; color: var(--dim); }
.ti b { margin-right: 3px; }
.ti.gh b { color: var(--indigo); }
.ti.hn b { color: var(--orange); }
.ti.npm b { color: var(--forest); }
.ti.py b  { color: var(--mauve); }
.ti.cr b  { color: var(--rust); }
```

- [ ] **Step 5: Import all CSS in main.jsx**

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/tokens.css';
import './styles/glass.css';
import './styles/layout.css';
import './styles/typography.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 6: Verify styles load**

```bash
npm run dev
```

Expected: background becomes warm sand (`#d4c9bc`), Inter font loads from Google Fonts.

- [ ] **Step 7: Commit**

```bash
git add src/styles/ src/main.jsx
git commit -m "feat: add CSS design system (tokens, glass, layout, typography)"
```

---

## Task 3: Truth Gap Algorithm

**Files:**
- Create: `src/lib/truthGap.js`
- Create: `src/lib/__tests__/truthGap.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/__tests__/truthGap.test.js`:
```javascript
import { describe, it, expect } from 'vitest';
import { computeGap, gapLabel, gapClass, gapVerdict } from '../truthGap.js';

describe('computeGap', () => {
  it('returns positive for underrated tech (high use, low hype)', () => {
    // Python: hyp=45 → round(45/10)=5, use=99 → round(99/10)=10 → 10-5 = +5
    expect(computeGap(45, 99)).toBe(5);
  });
  it('returns negative for overhyped tech (high hype, low use)', () => {
    // LLM/AI: hyp=98 → round(98/10)=10, use=52 → round(52/10)=5 → 5-10 = -5
    expect(computeGap(98, 52)).toBe(-5);
  });
  it('returns near-zero for balanced tech', () => {
    // Go: hyp=38 → 4, use=62 → 6 → +2
    expect(computeGap(38, 62)).toBe(2);
  });
  it('returns 0 for exactly balanced scores', () => {
    expect(computeGap(50, 50)).toBe(0);
  });
});

describe('gapLabel', () => {
  it('labels gap > 2 as Underrated', () => expect(gapLabel(5)).toBe('Underrated'));
  it('labels gap < -2 as Overhyped',  () => expect(gapLabel(-5)).toBe('Overhyped'));
  it('labels gap -2 to +2 as Balanced', () => expect(gapLabel(1)).toBe('Balanced'));
  it('labels gap exactly 2 as Balanced', () => expect(gapLabel(2)).toBe('Balanced'));
  it('labels gap exactly -2 as Balanced', () => expect(gapLabel(-2)).toBe('Balanced'));
});

describe('gapClass', () => {
  it('returns "under" for positive gap > 2', () => expect(gapClass(5)).toBe('under'));
  it('returns "over" for negative gap < -2',  () => expect(gapClass(-5)).toBe('over'));
  it('returns "bal" for gap in range',         () => expect(gapClass(0)).toBe('bal'));
});

describe('gapVerdict', () => {
  it('returns underrated verdict for gap > 2', () => {
    expect(gapVerdict(5)).toBe('Silent workhorse. Far more shipped than discussed.');
  });
  it('returns overhyped verdict for gap < -2', () => {
    expect(gapVerdict(-5)).toBe('Hot topic. Far more talked about than downloaded.');
  });
  it('returns balanced verdict for gap in range', () => {
    expect(gapVerdict(1)).toBe('Discourse and usage roughly in sync.');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- --run src/lib/__tests__/truthGap.test.js
```

Expected: FAIL — `Cannot find module '../truthGap.js'`

- [ ] **Step 3: Implement truthGap.js**

Create `src/lib/truthGap.js`:
```javascript
export function computeGap(hypScore, useScore) {
  return Math.round(useScore / 10) - Math.round(hypScore / 10);
}

export function gapLabel(gap) {
  if (gap > 2)  return 'Underrated';
  if (gap < -2) return 'Overhyped';
  return 'Balanced';
}

export function gapClass(gap) {
  if (gap > 2)  return 'under';
  if (gap < -2) return 'over';
  return 'bal';
}

export function gapVerdict(gap) {
  if (gap > 2)  return 'Silent workhorse. Far more shipped than discussed.';
  if (gap < -2) return 'Hot topic. Far more talked about than downloaded.';
  return 'Discourse and usage roughly in sync.';
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- --run src/lib/__tests__/truthGap.test.js
```

Expected: PASS — 12 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/lib/
git commit -m "feat: add truth gap scoring algorithm with tests"
```

---

## Task 4: Mock Data

**Files:**
- Create: `src/data/mock.js`
- Create: `src/data/historical.js`

- [ ] **Step 1: Create mock.js**

Create `src/data/mock.js`:
```javascript
export const mockData = {
  github: {
    commits24h: 48291,
    commitsDelta: 8.4,
    pushEventsPerHr: 2847,
    packagesShippedToday: 847,
    trending: [
      { name: 'anthropics/claude-code', language: 'TypeScript', langColor: '#4338ca', stars: 4218, starsVar: '--indigo' },
      { name: 'astral-sh/uv',           language: 'Python/Rust', langColor: '#7c3aed', stars: 2841, starsVar: '--mauve' },
      { name: 'microsoft/markitdown',   language: 'Python',      langColor: '#7c3aed', stars: 1927, starsVar: '--mauve' },
      { name: 'denoland/deno',          language: 'Rust',         langColor: '#c2410c', stars: 1204, starsVar: '--rust' },
      { name: 'tokio-rs/tokio',         language: 'Rust',         langColor: '#c2410c', stars: 987,  starsVar: '--rust' },
      { name: 'golang/go',              language: 'Go',           langColor: '#0891b2', stars: 891,  starsVar: '--teal' },
    ],
    languages: [
      { name: 'Python',     pct: 31, color: '#6366f1' },
      { name: 'TypeScript', pct: 28, color: '#7c3aed' },
      { name: 'JavaScript', pct: 19, color: '#16a34a' },
      { name: 'Rust',       pct: 12, color: '#c2410c' },
      { name: 'Go',         pct: 10, color: '#0e7490' },
    ],
    totalNewRepos: 12400,
    releases: [
      { name: 'astral-sh/ruff',  version: 'v0.9.4',  registry: 'PyPI',   colorVar: '--mauve' },
      { name: 'vitejs/vite',     version: 'v8.1.0',  registry: 'npm',    colorVar: '--forest' },
      { name: 'tokio-rs/tokio',  version: 'v1.44.1', registry: 'crates', colorVar: '--rust' },
      { name: 'golang/go',       version: '1.23.4',  registry: 'go mod', colorVar: '--teal' },
    ],
  },
  hn: {
    storiesPerHr: 847,
    deltaLabel: '↑ 3-year high',
    topStories: [
      { src: 'HN',   srcColorVar: '--orange', score: 847, title: 'Claude Code hits 1M users',                meta: '312 comments · 2h ago' },
      { src: 'LBST', srcColor: '#e84a5f',     score: 489, title: 'No one owes you supply-chain security',   meta: '89 comments · 3h ago' },
      { src: 'HN',   srcColorVar: '--orange', score: 621, title: 'uv: the pip killer is real',               meta: '198 comments · 4h ago' },
      { src: 'HN',   srcColorVar: '--orange', score: 398, title: 'We rewrote our stack in Rust',             meta: '156 comments · 5h ago' },
      { src: 'LBST', srcColor: '#e84a5f',     score: 341, title: 'Go generics: one year later',             meta: '72 comments · 6h ago' },
    ],
  },
  pypi: {
    downloadsToday: '4.4B',
    downloadsMonth: '136B',
    deltaLabel: '↑ all-time record',
    deltaMeta: 'Mar 2026',
    spike: { name: 'uv', pct: 340, sources: 'HN · Dev.to · SO · PyPI' },
  },
  stackoverflow: {
    questionsToday: 3219,
    deltaLabel: '→ within normal range',
    hotTags: [
      { tag: 'python',     questions: '1,209 Qs', colorVar: '--mauve',  width: 95 },
      { tag: 'javascript', questions: '987 Qs',   color: '#ca8a04',     width: 78 },
      { tag: 'llm',        questions: '743 Qs',   colorVar: '--indigo', width: 58 },
      { tag: 'rust',       questions: '312 Qs',   colorVar: '--rust',   width: 24 },
      { tag: 'docker',     questions: '228 Qs',   colorVar: '--teal',   width: 18 },
    ],
  },
  devto: {
    trending: [
      { title: 'Build AI agents with Claude Code', hearts: '2.1k', readTime: '18 min' },
      { title: 'Why uv is replacing pip in 2026',  hearts: '1.4k', readTime: '8 min' },
    ],
  },
  downloads: [
    { label: 'PyPI',     value: '4.4B', width: 100, colorVar: '--mauve' },
    { label: 'npm',      value: '3.2B', width: 72,  colorVar: '--forest' },
    { label: 'react',    value: '48.2M', width: 38, colorVar: '--indigo' },
    { label: 'vite',     value: '31.7M', width: 28, colorVar: '--indigo' },
    { label: 'crates.io', value: '41M', width: 14,  colorVar: '--rust' },
  ],
  techs: [
    { name: 'Python',     source: 'PyPI · 136B/month',      hyp: 45, use: 99, hypLabel: '4.7k HN/wk',  useLabel: '4.4B PyPI/day' },
    { name: 'TypeScript', source: 'npm · 31.7M/day',        hyp: 68, use: 88, hypLabel: '6.4k HN/wk',  useLabel: '31.7M npm/day' },
    { name: 'JavaScript', source: 'npm · 3.2B/day',         hyp: 55, use: 95, hypLabel: '5.3k HN/wk',  useLabel: '3.2B npm/day' },
    { name: 'Go',         source: 'pkg.go.dev · 9B/month',  hyp: 38, use: 62, hypLabel: '2.9k HN/wk',  useLabel: '9B dl/month' },
    { name: 'LLM / AI',   source: 'pip · HuggingFace',      hyp: 98, use: 52, hypLabel: '9.8k HN/wk',  useLabel: '52M pip/day' },
    { name: 'Rust',       source: 'crates.io · 41M/day',    hyp: 92, use: 28, hypLabel: '12.4k HN/wk', useLabel: '41M crates/day' },
    { name: 'Bun / Deno', source: 'runtime alternatives',   hyp: 74, use: 18, hypLabel: '5.1k HN/wk',  useLabel: '8M dl/day' },
    { name: 'Zig',        source: 'ziglang.org',             hyp: 52, use:  8, hypLabel: '3.8k HN/wk',  useLabel: '0.4M dl/day' },
  ],
  orbit: [
    { name: 'Python',     dl: 4400, hype: 45, cat: 'language',  color: '#7c3aed', info: '4.4B PyPI/day · 31% of new repos · 1,209 SO questions/day' },
    { name: 'JavaScript', dl: 3200, hype: 55, cat: 'language',  color: '#ca8a04', info: '3.2B npm/day · 19% of new GH repos · 987 SO questions/day' },
    { name: 'TypeScript', dl:  800, hype: 68, cat: 'language',  color: '#4338ca', info: '31.7M npm/day · fastest-growing typed language · 3-yr streak' },
    { name: 'React',      dl:  482, hype: 72, cat: 'framework', color: '#0891b2', info: '48.2M npm/day · most depended-on package in npm registry' },
    { name: 'Rust',       dl:   41, hype: 92, cat: 'language',  color: '#c2410c', info: '41M crates/day · 12.4k HN mentions/wk · loved lang 9 years' },
    { name: 'LLM / AI',   dl:  520, hype: 98, cat: 'category', color: '#9333ea', info: "52M pip/day · 9.8k HN mentions/wk · every startup's focus" },
    { name: 'Go',         dl:  300, hype: 38, cat: 'language',  color: '#0f766e', info: '9B downloads/month · Google infra standard · quiet dominance' },
    { name: 'Next.js',    dl:  188, hype: 65, cat: 'framework', color: '#374151', info: '18.8M npm/day · most popular React meta-framework' },
    { name: 'Vite',       dl:  149, hype: 60, cat: 'tool',      color: '#6366f1', info: '14.9M npm/day · new frontend build standard' },
    { name: 'Docker',     dl:  220, hype: 50, cat: 'tool',      color: '#2563eb', info: 'ubiquitous · 228 SO questions today · enterprise bedrock' },
    { name: 'Bun',        dl:   80, hype: 74, cat: 'runtime',   color: '#b45309', info: '8M dl/day · hyped runtime · still catching Node.js' },
    { name: 'uv',         dl:  121, hype: 71, cat: 'tool',      color: '#166534', info: '⚡ SPIKE +340% · 12.1M today · fastest-rising tool this week' },
    { name: 'Zig',        dl:    4, hype: 52, cat: 'language',  color: '#854d0e', info: '0.4M dl/day · high hype · ecosystem very early stage' },
  ],
  ticker: [
    { cls: 'gh',  label: 'GH',            text: '48,291 commits · 24h · ↑8.4%' },
    { cls: 'hn',  label: 'HN/top',        text: 'Claude Code · 847pts · 312 comments' },
    { cls: 'npm', label: 'npm/react',     text: '48.2M downloads/day' },
    { cls: 'py',  label: 'PyPI/March',    text: '136.7B — all-time record' },
    { cls: 'cr',  label: 'Spike',         text: 'uv +340% vs 7-day avg · 4-source confirmed' },
    { cls: 'gh',  label: 'GH/trending #1', text: 'claude-code · ★4,218 today' },
    { cls: 'hn',  label: 'Truth gap',     text: 'Python used 53× more per HN mention than Rust' },
  ],
};
```

- [ ] **Step 2: Create historical.js**

Create `src/data/historical.js`:
```javascript
// Static snapshots for Rewind date preset buttons.
// Shape mirrors mockData fields that show then/now comparisons on hero cards.
export const snapshots = {
  '2025-01-01': {
    github:       { commits24h: 44100, commitsDelta: 5.2 },
    hn:           { storiesPerHr: 791 },
    pypi:         { downloadsToday: '3.9B' },
    stackoverflow:{ questionsToday: 3480 },
  },
  '2024-01-01': {
    github:       { commits24h: 38500, commitsDelta: 3.8 },
    hn:           { storiesPerHr: 720 },
    pypi:         { downloadsToday: '2.8B' },
    stackoverflow:{ questionsToday: 4100 },
  },
  '2023-01-01': {
    github:       { commits24h: 31847, commitsDelta: 2.1 },
    hn:           { storiesPerHr: 612 },
    pypi:         { downloadsToday: '2.1B' },
    stackoverflow:{ questionsToday: 4891 },
  },
  '2022-01-01': {
    github:       { commits24h: 24200, commitsDelta: 1.4 },
    hn:           { storiesPerHr: 540 },
    pypi:         { downloadsToday: '1.4B' },
    stackoverflow:{ questionsToday: 5320 },
  },
  '2020-01-01': {
    github:       { commits24h: 14800, commitsDelta: 0.8 },
    hn:           { storiesPerHr: 410 },
    pypi:         { downloadsToday: '0.7B' },
    stackoverflow:{ questionsToday: 6100 },
  },
};

export const REWIND_SHORTCUTS = [
  { label: "Jan '25", value: '2025-01-01' },
  { label: "Jan '24", value: '2024-01-01' },
  { label: "Jan '23", value: '2023-01-01' },
  { label: "Jan '22", value: '2022-01-01' },
  { label: "Jan '20", value: '2020-01-01' },
];
```

- [ ] **Step 3: Commit**

```bash
git add src/data/
git commit -m "feat: add mock data and historical snapshots"
```

---

## Task 5: Hooks — useData + useTilt

**Files:**
- Create: `src/hooks/useData.js`
- Create: `src/hooks/useTilt.js`
- Create: `src/hooks/__tests__/useData.test.js`

- [ ] **Step 1: Write useData tests**

Create `src/hooks/__tests__/useData.test.js`:
```javascript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useData } from '../useData.js';

const CACHE_KEY = 'tech_pulse_cache';
const MOCK_DATA = { github: { pushEventsPerHr: 1 }, hn: {}, npm: {}, pypi: {}, crates: {}, devto: {}, stackoverflow: {}, techs: [], ticker: [] };

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('useData', () => {
  it('resolves with data and loading=false', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeDefined();
  });

  it('falls back to mockData when all fetches fail', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data.techs).toBeDefined();
    expect(result.current.error).toBeNull();
  });

  it('writes data to localStorage cache after fetch', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    expect(cached).toBeDefined();
    expect(cached.ts).toBeTypeOf('number');
    expect(cached.data).toBeDefined();
  });

  it('reads from localStorage when cache is fresh (< 5 min old)', async () => {
    const freshCache = { ts: Date.now(), data: MOCK_DATA };
    localStorage.setItem(CACHE_KEY, JSON.stringify(freshCache));
    global.fetch = vi.fn();
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.current.data).toEqual(MOCK_DATA);
  });

  it('skips cache and re-fetches when cache is stale (> 5 min)', async () => {
    const staleCache = { ts: Date.now() - 6 * 60 * 1000, data: MOCK_DATA };
    localStorage.setItem(CACHE_KEY, JSON.stringify(staleCache));
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(global.fetch).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- --run src/hooks/__tests__/useData.test.js
```

Expected: FAIL — `Cannot find module '../useData.js'`

- [ ] **Step 3: Implement useData.js with real API fetches**

Create `src/hooks/useData.js`:
```javascript
import { useState, useEffect } from 'react';
import { mockData } from '../data/mock.js';

const CACHE_KEY = 'tech_pulse_cache';
const CACHE_TTL = 5 * 60 * 1000;

// Packages to fetch download counts for
const NPM_PKGS   = ['react', 'vite', 'typescript', 'next', 'bun-types'];
const PYPI_PKGS  = ['requests', 'numpy', 'uv', 'pandas', 'fastapi'];
const CRATES     = ['tokio', 'serde', 'rand'];
const SO_TAGS    = ['python', 'javascript', 'llm', 'rust', 'docker'];
const HN_TOP_N   = 5;

function getCached() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts < CACHE_TTL) return data;
  } catch { /* ignore malformed cache */ }
  return null;
}

function setCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch { /* quota exceeded */ }
}

async function safeFetch(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

// --- individual API fetchers ---

async function fetchGitHub() {
  // Public events endpoint — no auth, paginated push events as proxy for activity
  const events = await safeFetch('https://api.github.com/events?per_page=100');
  const pushCount = events.filter(e => e.type === 'PushEvent').length;
  // Trending repos via search (sorted by stars, pushed last week)
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const trending = await safeFetch(
    `https://api.github.com/search/repositories?q=pushed:>${since}&sort=stars&order=desc&per_page=6`
  );
  const langColorMap = {
    TypeScript: '#4338ca', Python: '#7c3aed', Rust: '#c2410c',
    Go: '#0891b2', JavaScript: '#ca8a04',
  };
  return {
    pushEventsPerHr: Math.round(pushCount * 36), // 100 events → scale to /hr estimate
    pushEventsDelta: null,
    trending: trending.items.slice(0, 6).map(r => ({
      name: r.full_name,
      language: r.language || 'Unknown',
      langColor: langColorMap[r.language] || '#6b7280',
      stars: r.stargazers_count,
      starsVar: '--indigo',
    })),
    languages: mockData.github.languages, // static — no free API for global lang share
    totalNewRepos: trending.total_count,
    releases: mockData.github.releases,   // static — releases API needs auth
  };
}

async function fetchHN() {
  const ids = await safeFetch('https://hacker-news.firebaseio.com/v0/topstories.json');
  const top = ids.slice(0, HN_TOP_N);
  const stories = await Promise.all(
    top.map(id => safeFetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`))
  );
  const now = Date.now() / 1000;
  return {
    storiesPerHr: ids.length,
    deltaLabel: '',
    topStories: stories.map(s => ({
      src: 'HN',
      srcColorVar: '--orange',
      score: s.score,
      title: s.title,
      meta: `${s.descendants ?? 0} comments · ${Math.round((now - s.time) / 3600)}h ago`,
    })),
  };
}

async function fetchNpmDownloads() {
  const results = await Promise.allSettled(
    NPM_PKGS.map(pkg =>
      safeFetch(`https://api.npmjs.org/downloads/point/last-day/${pkg}`)
    )
  );
  const totals = {};
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') totals[NPM_PKGS[i]] = r.value.downloads;
  });
  return totals;
}

async function fetchPypiDownloads() {
  const results = await Promise.allSettled(
    PYPI_PKGS.map(pkg =>
      safeFetch(`https://pypistats.org/api/packages/${pkg}/recent`)
    )
  );
  const totals = {};
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') totals[PYPI_PKGS[i]] = r.value.data?.last_day ?? 0;
  });
  return totals;
}

async function fetchCratesDownloads() {
  const results = await Promise.allSettled(
    CRATES.map(name =>
      safeFetch(`https://crates.io/api/v1/crates/${name}`)
    )
  );
  const totals = {};
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') totals[CRATES[i]] = r.value.crate?.recent_downloads ?? 0;
  });
  return totals;
}

async function fetchDevTo() {
  const articles = await safeFetch('https://dev.to/api/articles?top=7&per_page=5');
  return {
    trending: articles.slice(0, 2).map(a => ({
      title: a.title,
      hearts: a.positive_reactions_count >= 1000
        ? `${(a.positive_reactions_count / 1000).toFixed(1)}k`
        : String(a.positive_reactions_count),
      readTime: `${a.reading_time_minutes} min`,
    })),
  };
}

async function fetchStackOverflow() {
  const results = await Promise.allSettled(
    SO_TAGS.map(tag =>
      safeFetch(
        `https://api.stackexchange.com/2.3/search?site=stackoverflow&tagged=${tag}&pagesize=1&filter=total`
      )
    )
  );
  const questionsToday = results.reduce((sum, r) =>
    sum + (r.status === 'fulfilled' ? (r.value.total ?? 0) : 0), 0
  );
  return {
    questionsToday,
    deltaLabel: '',
    hotTags: mockData.stackoverflow.hotTags, // shape from mock, count from SO
  };
}

// Compute hyp/use scores from fetched download data for Truth Gap table
function buildTechs(npmDl, pypiDl, cratesDl) {
  const total = (obj) => Object.values(obj).reduce((s, v) => s + v, 0);
  const npmTotal = total(npmDl);
  const pypiTotal = total(pypiDl);

  // Normalize each tech's use score to 0-99 relative to highest
  const maxUse = Math.max(
    (npmDl['react'] ?? 0) + (npmDl['typescript'] ?? 0),
    pypiTotal,
    npmTotal,
  );
  const norm = (v) => Math.min(99, Math.round((v / maxUse) * 99));

  return mockData.techs.map(t => {
    let useScore = t.use;
    if (t.name === 'Python')     useScore = norm(pypiTotal);
    if (t.name === 'JavaScript') useScore = norm(npmTotal);
    if (t.name === 'TypeScript') useScore = norm((npmDl['typescript'] ?? 0) + (npmDl['next'] ?? 0));
    if (t.name === 'Rust')       useScore = norm(total(cratesDl));
    return { ...t, use: useScore };
  });
}

async function fetchAll() {
  const [ghResult, hnResult, npmResult, pypiResult, cratesResult, devtoResult, soResult] =
    await Promise.allSettled([
      fetchGitHub(),
      fetchHN(),
      fetchNpmDownloads(),
      fetchPypiDownloads(),
      fetchCratesDownloads(),
      fetchDevTo(),
      fetchStackOverflow(),
    ]);

  const gh    = ghResult.status    === 'fulfilled' ? ghResult.value    : mockData.github;
  const hn    = hnResult.status    === 'fulfilled' ? hnResult.value    : mockData.hn;
  const npm   = npmResult.status   === 'fulfilled' ? npmResult.value   : {};
  const pypi  = pypiResult.status  === 'fulfilled' ? pypiResult.value  : {};
  const crate = cratesResult.status === 'fulfilled' ? cratesResult.value : {};
  const devto = devtoResult.status  === 'fulfilled' ? devtoResult.value  : mockData.devto;
  const so    = soResult.status     === 'fulfilled' ? soResult.value     : mockData.stackoverflow;

  const pypiTodayRaw = Object.values(pypi).reduce((s, v) => s + v, 0);
  const pypiToday = pypiTodayRaw > 1e9
    ? `${(pypiTodayRaw / 1e9).toFixed(1)}B`
    : `${(pypiTodayRaw / 1e6).toFixed(0)}M`;

  const techs = buildTechs(npm, pypi, crate);

  const npmDlReact = npm['react'] ?? mockData.downloads[2].value;

  const ticker = [
    { cls: 'gh',  label: 'GH/events',   text: `${gh.pushEventsPerHr?.toLocaleString() ?? '—'} push events/hr` },
    { cls: 'hn',  label: 'HN/top',      text: `${hn.topStories?.[0]?.title ?? '—'} · ${hn.topStories?.[0]?.score ?? '—'}pts` },
    { cls: 'npm', label: 'npm/react',   text: `${typeof npmDlReact === 'number' ? npmDlReact.toLocaleString() : npmDlReact} downloads/day` },
    { cls: 'py',  label: 'PyPI/today',  text: `${pypiToday} across top packages` },
    { cls: 'cr',  label: 'crates/tokio', text: `${(crate['tokio'] ?? 0).toLocaleString()} recent downloads` },
    ...mockData.ticker.slice(5), // static context items
  ];

  return {
    github: gh,
    hn,
    pypi: {
      ...mockData.pypi,
      downloadsToday: pypiToday,
    },
    stackoverflow: so,
    devto,
    downloads: [
      { label: 'PyPI',  value: pypiToday,                                        width: 100, colorVar: '--mauve' },
      { label: 'npm',   value: `${((npm['react'] ?? 0) / 1e6).toFixed(1)}M`,    width: 72,  colorVar: '--forest' },
      { label: 'react', value: `${((npm['react'] ?? 0) / 1e6).toFixed(1)}M`,    width: 38,  colorVar: '--indigo' },
      { label: 'vite',  value: `${((npm['vite'] ?? 0) / 1e6).toFixed(1)}M`,     width: 28,  colorVar: '--indigo' },
      { label: 'crates.io', value: `${(total => `${(total/1e6).toFixed(0)}M`)(Object.values(crate).reduce((s,v)=>s+v,0))}`, width: 14, colorVar: '--rust' },
    ],
    techs,
    orbit: mockData.orbit,   // static — orbit uses relative sizing, not live counts
    ticker,
  };
}

export function useData() {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    const cached = getCached();
    if (cached) {
      setState({ data: cached, loading: false, error: null });
      return;
    }

    fetchAll()
      .then(data => {
        setCache(data);
        setState({ data, loading: false, error: null });
      })
      .catch(() => {
        // All APIs failed — fall back to static mock so the page is never blank
        setCache(mockData);
        setState({ data: mockData, loading: false, error: null });
      });
  }, []);

  return state;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- --run src/hooks/__tests__/useData.test.js
```

Expected: PASS — 5 tests passing.

- [ ] **Step 5: Implement useTilt.js**

Create `src/hooks/useTilt.js`:
```javascript
import { useEffect } from 'react';

export function useTilt(ref) {
  useEffect(() => {
    const card = ref.current;
    if (!card) return;

    let targetRX = 0, targetRY = 0;
    let currentRX = 0, currentRY = 0;
    let hovering = false;
    let raf = null;

    function tick() {
      const lerpF = hovering ? 0.12 : 0.08;
      currentRX += (targetRX - currentRX) * lerpF;
      currentRY += (targetRY - currentRY) * lerpF;
      const done = Math.abs(targetRX - currentRX) < 0.01
                && Math.abs(targetRY - currentRY) < 0.01;
      if (done) {
        card.style.transform = hovering
          ? `perspective(900px) rotateX(${targetRX}deg) rotateY(${targetRY}deg) scale(1.018)`
          : '';
        raf = null;
      } else {
        card.style.transform = `perspective(900px) rotateX(${currentRX}deg) rotateY(${currentRY}deg) scale(${hovering ? 1.018 : 1})`;
        raf = requestAnimationFrame(tick);
      }
    }

    function onEnter() { hovering = true; }

    function onMove(e) {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      targetRX = -((y / r.height - 0.5) * 2) * 9;
      targetRY =  ((x / r.width  - 0.5) * 2) * 9;
      card.style.setProperty('--sx', `${(x / r.width)  * 100}%`);
      card.style.setProperty('--sy', `${(y / r.height) * 100}%`);
      if (!raf) tick();
    }

    function onLeave() {
      hovering = false;
      targetRX = 0; targetRY = 0;
      if (!raf) tick();
    }

    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);

    return () => {
      card.removeEventListener('mouseenter', onEnter);
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}
```

- [ ] **Step 6: Commit**

```bash
git add src/hooks/
git commit -m "feat: add useData (real APIs + 5-min cache + mock fallback) and useTilt (3D hover) hooks"
```

---

## Task 6: GlassCard + Nav + Ticker

**Files:**
- Create: `src/components/GlassCard.jsx`
- Create: `src/components/Nav.jsx`
- Create: `src/components/Nav.css`
- Create: `src/components/Ticker.jsx`
- Create: `src/components/Ticker.css`

- [ ] **Step 1: Create GlassCard.jsx**

```jsx
// src/components/GlassCard.jsx
import { useRef } from 'react';
import { useTilt } from '../hooks/useTilt.js';

export function GlassCard({ children, className = '', style, ...rest }) {
  const ref = useRef(null);
  useTilt(ref);
  return (
    <div ref={ref} className={`glass ${className}`} style={style} {...rest}>
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Create Nav.css**

```css
/* src/components/Nav.css */
nav {
  position: sticky;
  top: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.6rem 1.5rem;
  background: var(--glass-nav);
  border-bottom: 1px solid var(--glass-border);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  transition: background 0.4s;
}

.logo {
  font-family: 'Syne', sans-serif;
  font-size: 0.95rem;
  font-weight: 900;
  letter-spacing: -0.03em;
  color: var(--text);
  flex-shrink: 0;
}
.logo em { font-style: normal; color: var(--indigo); }

.tabs {
  display: flex;
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: 10px;
  overflow: hidden;
  backdrop-filter: blur(12px);
}
.tab {
  padding: 0.38rem 0.9rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;
  color: var(--muted);
  transition: all 0.25s;
  border-right: 1px solid var(--glass-border);
  white-space: nowrap;
  background: none;
  border-top: none;
  border-bottom: none;
  border-left: none;
}
.tab:last-child { border-right: none; }
.tab.active { background: var(--text); color: var(--bg0); }

.dark-btn {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: 99px;
  padding: 0.3rem 0.75rem;
  cursor: pointer;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  color: var(--muted);
  transition: all 0.25s;
  white-space: nowrap;
  flex-shrink: 0;
}
.dark-btn:hover { background: var(--glass-hov); color: var(--text); }

.live {
  display: flex;
  align-items: center;
  gap: 5px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.58rem;
  color: var(--forest);
  white-space: nowrap;
  flex-shrink: 0;
}
.ldot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--forest);
  animation: lp 2s ease-in-out infinite;
}
@keyframes lp {
  0%, 100% { box-shadow: 0 0 0 0 rgba(21,94,54,0.5); }
  60%       { box-shadow: 0 0 0 5px rgba(21,94,54,0); }
}
body.dark .ldot { animation: lp-d 2s ease-in-out infinite; }
@keyframes lp-d {
  0%, 100% { box-shadow: 0 0 0 0 rgba(74,222,128,0.5); }
  60%       { box-shadow: 0 0 0 5px rgba(74,222,128,0); }
}

.src-chips { display: flex; gap: 0.3rem; flex-wrap: nowrap; overflow: hidden; }
@media (max-width: 900px) { .src-chips { display: none; } }
.chip {
  padding: 2px 7px;
  border-radius: 4px;
  border: 1px solid var(--glass-border);
  background: var(--glass);
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.52rem;
  color: var(--muted);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 3px;
}
.chip-dot { width: 4px; height: 4px; border-radius: 50%; }

@media (max-width: 640px) { nav { gap: 0.5rem; padding: 0.5rem 1rem; } }
```

- [ ] **Step 3: Create Nav.jsx**

```jsx
// src/components/Nav.jsx
import './Nav.css';

const CHIPS = [
  { label: 'GitHub', colorVar: '--indigo' },
  { label: 'HN',     colorVar: '--orange' },
  { label: 'npm',    colorVar: '--forest' },
  { label: 'PyPI',   colorVar: '--mauve' },
  { label: 'Crates', colorVar: '--rust' },
  { label: 'SO',     colorVar: '--teal' },
];

const TABS = [
  { id: 'signal', icon: '◎', label: 'Now' },
  { id: 'travel', icon: '⌛', label: 'Rewind' },
  { id: 'orbit',  icon: '◉', label: 'Orbit' },
];

export function Nav({ mode, onMode, dark, onDark }) {
  return (
    <nav>
      <div className="logo">tech<em>.</em>pulse</div>

      <div className="tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab${mode === t.id ? ' active' : ''}`}
            onClick={() => onMode(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="src-chips">
        {CHIPS.map(c => (
          <div className="chip" key={c.label}>
            <div className="chip-dot" style={{ background: `var(${c.colorVar})` }} />
            {c.label}
          </div>
        ))}
      </div>

      <div className="live">
        <div className="ldot" />
        <span>Live · 8 sources</span>
      </div>

      <button className="dark-btn" onClick={onDark}>
        <span>{dark ? '☀️' : '🌙'}</span>
        <span>{dark ? 'Light' : 'Dark'}</span>
      </button>
    </nav>
  );
}
```

- [ ] **Step 4: Create Ticker.css**

```css
/* src/components/Ticker.css */
.ticker {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--glass-nav);
  border-top: 1px solid var(--glass-border);
  backdrop-filter: blur(20px);
  padding: 0.38rem 0;
  overflow: hidden;
  z-index: 300;
}
.ticker-inner {
  display: inline-flex;
  gap: 2rem;
  white-space: nowrap;
  animation: tick 40s linear infinite;
}
@keyframes tick {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
```

- [ ] **Step 5: Create Ticker.jsx**

```jsx
// src/components/Ticker.jsx
import './Ticker.css';

export function Ticker({ items }) {
  // Duplicate items so seamless loop works (ticker-inner = 2× content)
  const doubled = [...items, ...items];
  return (
    <div className="ticker">
      <div className="ticker-inner">
        {doubled.map((item, i) => (
          <span key={i} className={`ti ${item.cls}`}>
            <b>{item.label}:</b>{item.text}
          </span>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add src/components/GlassCard.jsx src/components/Nav.jsx src/components/Nav.css src/components/Ticker.jsx src/components/Ticker.css
git commit -m "feat: add GlassCard, Nav, and Ticker components"
```

---

## Task 7: HeroStats + InsightCards

**Files:**
- Create: `src/components/now/HeroStats.jsx`
- Create: `src/components/now/HeroStats.css`
- Create: `src/components/now/InsightCards.jsx`

- [ ] **Step 1: Create HeroStats.css**

```css
/* src/components/now/HeroStats.css */
.hero-card {
  padding: 1.1rem;
  position: relative;
  overflow: hidden;
}
.hc-icon { font-size: 1.15rem; margin-bottom: 0.5rem; }

.tt-compare {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.58rem;
  margin-top: 0.35rem;
  font-feature-settings: 'tnum';
}
.tt-was { color: var(--dim); text-decoration: line-through; }
.tt-arr { color: var(--indigo); }
.tt-now { color: var(--forest); font-weight: 700; }
```

- [ ] **Step 2: Create HeroStats.jsx**

```jsx
// src/components/now/HeroStats.jsx
import { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard.jsx';
import './HeroStats.css';

function pct(now, then) {
  const p = ((now - then) / then * 100).toFixed(1);
  return p > 0 ? `+${p}%` : `${p}%`;
}

export function HeroStats({ data, showCompare, snapshot }) {
  // Live-ticking commit counter
  const [commits, setCommits] = useState(data.github.commits24h);
  useEffect(() => {
    const t = setInterval(() => setCommits(c => c + Math.floor(Math.random() * 4) + 1), 3000);
    return () => clearInterval(t);
  }, []);

  const cards = [
    {
      icon: '⚡', accent: 'var(--indigo)',
      val: commits.toLocaleString(),
      lbl: 'GitHub commits · last 24h',
      delta: { cls: 'up', text: `↑ ${data.github.commitsDelta}%`, meta: 'vs yesterday' },
      ctx: <>That's <strong>33 commits every minute</strong>, around the clock.</>,
      compare: snapshot ? { was: snapshot.github.commits24h.toLocaleString(), now: `${commits.toLocaleString()} (${pct(commits, snapshot.github.commits24h)})` } : null,
    },
    {
      icon: '🔥', accent: 'var(--orange)',
      val: data.hn.storiesPerHr.toLocaleString(),
      lbl: 'HN stories · per hour',
      delta: { cls: 'up', text: data.hn.deltaLabel },
      ctx: <>Every <strong>4.3 seconds</strong>, a new story hits Hacker News.</>,
      compare: snapshot ? { was: `${snapshot.hn.storiesPerHr}/hr`, now: `${data.hn.storiesPerHr}/hr (${pct(data.hn.storiesPerHr, snapshot.hn.storiesPerHr)})` } : null,
    },
    {
      icon: '📦', accent: 'var(--mauve)',
      val: data.pypi.downloadsToday,
      lbl: 'PyPI downloads · today',
      delta: { cls: 'up', text: data.pypi.deltaLabel, meta: data.pypi.deltaMeta },
      ctx: <><strong>{data.pypi.downloadsMonth} packages/month.</strong> Python feeds every AI pipeline on Earth.</>,
      compare: snapshot ? { was: `${snapshot.pypi.downloadsToday}/day`, now: `${data.pypi.downloadsToday}/day` } : null,
    },
    {
      icon: '❓', accent: 'var(--teal)',
      val: data.stackoverflow.questionsToday.toLocaleString(),
      lbl: 'Stack Overflow questions · today',
      delta: { cls: 'eq', text: data.stackoverflow.deltaLabel },
      ctx: <>Every question = someone <strong>learning to build</strong> something new.</>,
      compare: snapshot ? { was: snapshot.stackoverflow.questionsToday.toLocaleString(), now: `${data.stackoverflow.questionsToday.toLocaleString()} (${pct(data.stackoverflow.questionsToday, snapshot.stackoverflow.questionsToday)})` } : null,
    },
  ];

  return (
    <div className="g4 sec">
      {cards.map((c, i) => (
        <GlassCard key={i} className="hero-card hero-accent" style={{ '--accent': c.accent }}>
          <div className="hc-icon">{c.icon}</div>
          <div className="hc-val">{c.val}</div>
          <div className="hc-lbl">{c.lbl}</div>
          <div className="hc-delta">
            <span className={c.delta.cls}>{c.delta.text}</span>
            {c.delta.meta && <span style={{ color: 'var(--muted)' }}>{c.delta.meta}</span>}
          </div>
          <div className="hc-ctx">{c.ctx}</div>
          {showCompare && c.compare && (
            <div className="tt-compare">
              <span className="tt-was">{c.compare.was}</span>
              <span className="tt-arr">→</span>
              <span className="tt-now">{c.compare.now}</span>
            </div>
          )}
        </GlassCard>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create InsightCards.jsx**

```jsx
// src/components/now/InsightCards.jsx
import { GlassCard } from '../GlassCard.jsx';

const INSIGHTS = [
  {
    icon: '🔴',
    borderColor: 'rgba(220,38,38,.25)',
    body: (<><strong>Most overhyped right now</strong> — Rust gets <strong>12,400 HN mentions/week</strong> but only 41M crates downloads/day. Python gets 4,700 HN mentions but <strong>4.4 billion</strong> PyPI downloads/day. That's a 53× usage gap per mention.</>),
  },
  {
    icon: '📈',
    borderColor: 'rgba(21,94,54,.25)',
    body: (<><strong>Biggest anomaly today</strong> — <strong>uv</strong> is up <strong>+340%</strong> downloads vs its 7-day average. Spike confirmed across 4 independent sources: HN front page, Dev.to trending, SO +219 new questions, PyPI download surge.</>),
  },
  {
    icon: '⚡',
    borderColor: 'rgba(67,56,202,.25)',
    body: (<><strong>GitHub pulse</strong> — <strong>2,847 push events/hr</strong> right now. Python-tagged repos lead new repo creation (31%), TypeScript follows (28%). 847 packages shipped today — 14% above 30-day average.</>),
  },
];

export function InsightCards() {
  return (
    <div className="g3 sec">
      {INSIGHTS.map((ins, i) => (
        <GlassCard key={i} style={{ borderColor: ins.borderColor }}>
          <div style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
            <div style={{ fontSize: '0.9rem', flexShrink: 0, marginTop: 1 }}>{ins.icon}</div>
            <div style={{ fontSize: '0.72rem', lineHeight: 1.7, color: 'var(--muted)' }}>{ins.body}</div>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/now/HeroStats.jsx src/components/now/HeroStats.css src/components/now/InsightCards.jsx
git commit -m "feat: add HeroStats and InsightCards components"
```

---

## Task 8: TruthTable

**Files:**
- Create: `src/components/now/TruthTable.jsx`
- Create: `src/components/now/TruthTable.css`

- [ ] **Step 1: Create TruthTable.css**

```css
/* src/components/now/TruthTable.css */
.tt-scroll { overflow-x: auto; }

.tt-scroll table {
  width: 100%;
  border-collapse: collapse;
  min-width: 560px;
}
.tt-scroll th {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.54rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--dim);
  padding: 0.4rem 0.65rem;
  border-bottom: 2px solid var(--glass-border);
  text-align: left;
}
.tt-scroll th.r { text-align: right; }
.tt-scroll td {
  padding: 0.75rem 0.65rem;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  vertical-align: middle;
}
body:not(.dark) .tt-scroll td { border-bottom: 1px solid rgba(0,0,0,0.06); }
.tt-scroll tr:hover td { background: var(--glass-hov); }

.dbar-row { display: flex; align-items: center; gap: 5px; margin-bottom: 5px; }
.dbar-k { font-family: 'JetBrains Mono', monospace; font-size: 0.52rem; width: 38px; flex-shrink: 0; text-transform: uppercase; letter-spacing: 0.05em; }
.dbar-track { flex: 1; height: 5px; background: rgba(0,0,0,0.08); border-radius: 2px; overflow: hidden; }
body.dark .dbar-track { background: rgba(255,255,255,0.08); }
.dbar-fill { height: 100%; border-radius: 2px; transition: width 0.9s cubic-bezier(0.4,0,0.2,1); }
.dbar-v { font-family: 'JetBrains Mono', monospace; font-size: 0.52rem; width: 52px; text-align: right; flex-shrink: 0; font-feature-settings: 'tnum'; }
```

- [ ] **Step 2: Create TruthTable.jsx**

```jsx
// src/components/now/TruthTable.jsx
import { GlassCard } from '../GlassCard.jsx';
import { computeGap, gapLabel, gapClass, gapVerdict } from '../../lib/truthGap.js';
import './TruthTable.css';

function DualBar({ hypScore, hypLabel, useScore, useLabel }) {
  return (
    <div style={{ minWidth: 200 }}>
      <div className="dbar-row">
        <div className="dbar-k" style={{ color: 'var(--orange)' }}>Hype</div>
        <div className="dbar-track">
          <div className="dbar-fill" style={{ width: `${hypScore}%`, background: 'var(--orange)' }} />
        </div>
        <div className="dbar-v" style={{ color: 'var(--orange)' }}>{hypLabel}</div>
      </div>
      <div className="dbar-row">
        <div className="dbar-k" style={{ color: 'var(--forest)' }}>Usage</div>
        <div className="dbar-track">
          <div className="dbar-fill" style={{ width: `${useScore}%`, background: 'var(--forest)' }} />
        </div>
        <div className="dbar-v" style={{ color: 'var(--forest)' }}>{useLabel}</div>
      </div>
    </div>
  );
}

export function TruthTable({ techs }) {
  return (
    <div className="sec">
      <div className="slabel">
        <div className="dot" style={{ background: 'var(--orange)' }} />
        Truth Gap — Discourse vs Actual Usage · 8 sources aggregated
      </div>
      <GlassCard style={{ padding: 0 }}>
        <div className="tt-scroll">
          <table>
            <thead>
              <tr>
                <th style={{ width: 22 }}>#</th>
                <th>Technology</th>
                <th>What people say vs. what they actually ship</th>
                <th className="r">Gap</th>
                <th className="r" style={{ minWidth: 120 }}>What it means</th>
              </tr>
            </thead>
            <tbody>
              {techs.map((tech, i) => {
                const gap = computeGap(tech.hyp, tech.use);
                const cls = gapClass(gap);
                return (
                  <tr key={tech.name}>
                    <td style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.62rem', color: 'var(--dim)', fontFeatureSettings: "'tnum'" }}>{i + 1}</td>
                    <td>
                      <div className="tn">{tech.name}</div>
                      <div className="ts">{tech.source}</div>
                      {gap > 2 && <div style={{ color: 'var(--forest)', fontSize: '0.48rem' }}>↑ used more than discussed</div>}
                      {gap < -2 && <div style={{ color: '#dc2626', fontSize: '0.48rem' }}>↓ discussed more than used</div>}
                    </td>
                    <td>
                      <DualBar hypScore={tech.hyp} hypLabel={tech.hypLabel} useScore={tech.use} useLabel={tech.useLabel} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className={`gap-num ${cls}`}>{gap > 0 ? `+${gap}` : gap}</div>
                      <div className={`gap-word ${cls}`}>{gapLabel(gap)}</div>
                    </td>
                    <td style={{ textAlign: 'right', fontSize: '0.62rem', color: 'var(--muted)', maxWidth: 130, lineHeight: 1.5 }}>
                      {gapVerdict(gap)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/now/TruthTable.jsx src/components/now/TruthTable.css
git commit -m "feat: add TruthTable component with live gap scoring"
```

---

## Task 9: GHSidebar + BottomRow

**Files:**
- Create: `src/components/now/GHSidebar.jsx`
- Create: `src/components/now/GHSidebar.css`
- Create: `src/components/now/BottomRow.jsx`
- Create: `src/components/now/BottomRow.css`

- [ ] **Step 1: Create GHSidebar.css**

```css
/* src/components/now/GHSidebar.css */
.repo-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.52rem 0;
  border-bottom: 1px solid rgba(0,0,0,0.06);
}
body.dark .repo-row { border-color: rgba(255,255,255,0.06); }
.repo-row:last-child { border: none; }
.repo-rank { font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; color: var(--dim); width: 18px; text-align: right; flex-shrink: 0; font-feature-settings: 'tnum'; }
.repo-name { font-size: 0.72rem; font-weight: 500; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text); }
.repo-lang { font-family: 'JetBrains Mono', monospace; font-size: 0.5rem; padding: 2px 7px; border-radius: 4px; font-weight: 700; flex-shrink: 0; }
.repo-stars { font-family: 'JetBrains Mono', monospace; font-size: 0.64rem; font-weight: 700; flex-shrink: 0; font-feature-settings: 'tnum'; }

.donut-wrap { display: flex; align-items: center; gap: 1rem; }
.donut { position: relative; width: 75px; height: 75px; flex-shrink: 0; }
.donut svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.donut-val { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: 'Syne', sans-serif; font-size: 0.82rem; font-weight: 900; color: var(--text); font-feature-settings: 'tnum'; }
.donut-legend { display: flex; flex-direction: column; gap: 5px; flex: 1; }
.dl-row { display: flex; align-items: center; gap: 5px; }
.dl-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.dl-name { flex: 1; color: var(--muted); font-size: 0.62rem; }
.dl-val { font-family: 'JetBrains Mono', monospace; font-size: 0.58rem; color: var(--text); font-feature-settings: 'tnum'; }
```

- [ ] **Step 2: Create GHSidebar.jsx**

```jsx
// src/components/now/GHSidebar.jsx
import { GlassCard } from '../GlassCard.jsx';
import './GHSidebar.css';

function DonutSegments({ languages }) {
  let offset = 0;
  return languages.map((lang, i) => {
    const seg = (
      <circle key={i} cx="18" cy="18" r="14" fill="none"
        stroke={lang.color} strokeWidth="5"
        strokeDasharray={`${lang.pct} ${100 - lang.pct}`}
        strokeDashoffset={-offset}
      />
    );
    offset += lang.pct;
    return seg;
  });
}

export function GHSidebar({ github }) {
  return (
    <div className="g-side sec">
      {/* Trending repos */}
      <GlassCard style={{ padding: '1.1rem' }}>
        <div className="slabel" style={{ marginBottom: '0.6rem' }}>
          <div className="dot" style={{ background: 'var(--indigo)' }} />
          GitHub Trending · Stars gained today
        </div>
        {github.trending.map((repo, i) => (
          <div className="repo-row" key={repo.name}>
            <div className="repo-rank">{i + 1}</div>
            <div className="repo-name">{repo.name}</div>
            <div className="repo-lang" style={{ background: `${repo.langColor}18`, color: repo.langColor }}>
              {repo.language}
            </div>
            <div className="repo-stars" style={{ color: `var(${repo.starsVar})` }}>
              ★ {repo.stars.toLocaleString()}
            </div>
          </div>
        ))}
      </GlassCard>

      {/* Right column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {/* Donut chart */}
        <GlassCard style={{ padding: '1.1rem' }}>
          <div className="slabel" style={{ marginBottom: '0.6rem' }}>
            <div className="dot" style={{ background: 'var(--indigo)' }} />
            New repos by language
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <svg viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(0,0,0,.07)" strokeWidth="5" />
                <DonutSegments languages={github.languages} />
              </svg>
              <div className="donut-val">{(github.totalNewRepos / 1000).toFixed(1)}k</div>
            </div>
            <div className="donut-legend">
              {github.languages.map(l => (
                <div className="dl-row" key={l.name}>
                  <div className="dl-dot" style={{ background: l.color }} />
                  <div className="dl-name">{l.name}</div>
                  <div className="dl-val">{l.pct}%</div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Releases */}
        <GlassCard style={{ padding: '1rem' }}>
          <div className="slabel" style={{ marginBottom: '0.5rem' }}>
            <div className="dot" style={{ background: 'var(--indigo)' }} />
            Releases today
          </div>
          {github.releases.map(r => (
            <div key={r.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text)' }}>{r.name}</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.56rem', color: `var(${r.colorVar})` }}>
                {r.version} · {r.registry}
              </span>
            </div>
          ))}
        </GlassCard>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create BottomRow.css**

```css
/* src/components/now/BottomRow.css */
.brow { display: flex; align-items: center; gap: 6px; margin-bottom: 7px; }
.bk { font-family: 'JetBrains Mono', monospace; font-size: 0.54rem; width: 66px; flex-shrink: 0; color: var(--muted); }
.btrack { flex: 1; height: 5px; background: rgba(0,0,0,0.08); border-radius: 2px; overflow: hidden; }
body.dark .btrack { background: rgba(255,255,255,0.08); }
.bfill { height: 100%; border-radius: 2px; transition: width 0.8s ease; }
.bv { font-family: 'JetBrains Mono', monospace; font-size: 0.54rem; width: 42px; text-align: right; flex-shrink: 0; color: var(--muted); font-feature-settings: 'tnum'; }

.spike-box { margin-top: 0.75rem; padding: 0.65rem 0.85rem; border-radius: 10px; background: var(--forest-lt); border: 1px solid rgba(21,94,54,.2); }
body.dark .spike-box { border-color: rgba(74,222,128,.2); }
.spike-name { font-family: 'Syne', sans-serif; font-size: 0.8rem; font-weight: 800; letter-spacing: -0.02em; color: var(--text); }
.spike-pct  { font-family: 'JetBrains Mono', monospace; font-size: 0.72rem; font-weight: 700; color: var(--forest); font-feature-settings: 'tnum'; }

.hn-item { display: flex; align-items: flex-start; gap: 0.5rem; padding: 0.46rem 0; border-bottom: 1px solid rgba(0,0,0,.06); }
body.dark .hn-item { border-color: rgba(255,255,255,.06); }
.hn-item:last-child { border: none; }
.hn-score { font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; font-weight: 700; width: 30px; flex-shrink: 0; font-feature-settings: 'tnum'; }
.hn-src { font-family: 'JetBrains Mono', monospace; font-size: 0.46rem; padding: 1px 5px; border-radius: 3px; border: 1px solid var(--glass-border); color: var(--muted); margin-right: 3px; }
.hn-title { font-size: 0.72rem; font-weight: 500; line-height: 1.45; color: var(--text); }
.hn-meta  { font-size: 0.58rem; color: var(--muted); margin-top: 2px; }
```

- [ ] **Step 4: Create BottomRow.jsx**

```jsx
// src/components/now/BottomRow.jsx
import { GlassCard } from '../GlassCard.jsx';
import './BottomRow.css';

function Bar({ label, value, width, colorVar }) {
  return (
    <div className="brow">
      <div className="bk">{label}</div>
      <div className="btrack"><div className="bfill" style={{ width: `${width}%`, background: `var(${colorVar})` }} /></div>
      <div className="bv">{value}</div>
    </div>
  );
}

export function BottomRow({ downloads, hn, stackoverflow, devto, spike }) {
  return (
    <div className="g3 sec">
      {/* Downloads */}
      <GlassCard style={{ padding: '1.1rem' }}>
        <div className="slabel" style={{ marginBottom: '0.65rem' }}>
          <div className="dot" style={{ background: 'var(--mauve)' }} />
          Package downloads · today
        </div>
        {downloads.map(d => <Bar key={d.label} {...d} />)}
        <div className="spike-box">
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.52rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>
            ⚡ Spike detected
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
            <span className="spike-name">{spike.name}</span>
            <span className="spike-pct">+{spike.pct}%</span>
            <span style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>vs 7-day avg</span>
          </div>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.52rem', color: 'var(--muted)', marginTop: 3 }}>
            confirmed: {spike.sources}
          </div>
        </div>
      </GlassCard>

      {/* HN + Lobste.rs */}
      <GlassCard style={{ padding: '1.1rem' }}>
        <div className="slabel" style={{ marginBottom: '0.5rem' }}>
          <div className="dot" style={{ background: 'var(--orange)' }} />
          HN + Lobste.rs · Top right now
        </div>
        {hn.topStories.map((s, i) => (
          <div className="hn-item" key={i}>
            <div className="hn-score" style={{ color: s.srcColorVar ? `var(${s.srcColorVar})` : s.srcColor }}>
              {s.score}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginBottom: 2 }}>
                <span className="hn-src">{s.src}</span>
                <div className="hn-title">{s.title}</div>
              </div>
              <div className="hn-meta">{s.meta}</div>
            </div>
          </div>
        ))}
      </GlassCard>

      {/* SO + Dev.to */}
      <GlassCard style={{ padding: '1.1rem' }}>
        <div className="slabel" style={{ marginBottom: '0.65rem' }}>
          <div className="dot" style={{ background: 'var(--teal)' }} />
          Stack Overflow · hot tags today
        </div>
        {stackoverflow.hotTags.map(tag => (
          <div className="brow" key={tag.tag}>
            <div className="bk" style={{ color: tag.colorVar ? `var(${tag.colorVar})` : tag.color }}>{tag.tag}</div>
            <div className="btrack">
              <div className="bfill" style={{ width: `${tag.width}%`, background: tag.colorVar ? `var(${tag.colorVar})` : tag.color }} />
            </div>
            <div className="bv">{tag.questions}</div>
          </div>
        ))}
        <div style={{ marginTop: '0.7rem', paddingTop: '0.6rem', borderTop: '1px solid var(--glass-border)' }}>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.52rem', color: 'var(--muted)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Dev.to trending
          </div>
          {devto.trending.map((a, i) => (
            <div key={i} style={{ marginBottom: i < devto.trending.length - 1 ? '0.4rem' : 0 }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>{a.title}</div>
              <div style={{ fontSize: '0.58rem', color: 'var(--muted)' }}>{a.hearts} ❤ · {a.readTime} read</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/now/GHSidebar.jsx src/components/now/GHSidebar.css src/components/now/BottomRow.jsx src/components/now/BottomRow.css
git commit -m "feat: add GHSidebar and BottomRow components"
```

---

## Task 10: NowView Assembly + RewindBar + RewindView

**Files:**
- Create: `src/components/now/NowView.jsx`
- Create: `src/components/rewind/RewindBar.jsx`
- Create: `src/components/rewind/RewindBar.css`
- Create: `src/components/rewind/RewindView.jsx`

- [ ] **Step 1: Create NowView.jsx**

```jsx
// src/components/now/NowView.jsx
import { HeroStats }    from './HeroStats.jsx';
import { InsightCards } from './InsightCards.jsx';
import { TruthTable }   from './TruthTable.jsx';
import { GHSidebar }    from './GHSidebar.jsx';
import { BottomRow }    from './BottomRow.jsx';

export function NowView({ data, showCompare = false, snapshot = null }) {
  return (
    <div className="wrap">
      <HeroStats data={data} showCompare={showCompare} snapshot={snapshot} />
      <InsightCards />
      <TruthTable techs={data.techs} />
      <GHSidebar github={data.github} />
      <BottomRow
        downloads={data.downloads}
        hn={data.hn}
        stackoverflow={data.stackoverflow}
        devto={data.devto}
        spike={data.pypi.spike}
      />
    </div>
  );
}
```

- [ ] **Step 2: Create RewindBar.css**

```css
/* src/components/rewind/RewindBar.css */
.rewind-bar {
  background: var(--glass);
  border-bottom: 1px solid var(--glass-border);
  backdrop-filter: blur(16px);
  padding: 0.55rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  transition: background 0.4s;
}
.rw-label { font-family: 'JetBrains Mono', monospace; font-size: 0.58rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.1em; white-space: nowrap; }
.rw-input {
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: 8px;
  padding: 0.3rem 0.75rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.7rem;
  color: var(--text);
  cursor: pointer;
  backdrop-filter: blur(8px);
}
.rw-shortcuts { display: flex; gap: 0.3rem; flex-wrap: wrap; }
.rw-btn {
  padding: 0.25rem 0.65rem;
  border-radius: 5px;
  border: 1px solid var(--glass-border);
  background: var(--glass);
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.55rem;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.2s;
}
.rw-btn:hover { background: var(--glass-hov); color: var(--text); }
.rw-viewing { font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; color: var(--indigo); margin-left: auto; white-space: nowrap; }
@media (max-width: 600px) { .rw-viewing { margin-left: 0; width: 100%; } }
```

- [ ] **Step 3: Create RewindBar.jsx**

```jsx
// src/components/rewind/RewindBar.jsx
import './RewindBar.css';
import { REWIND_SHORTCUTS } from '../../data/historical.js';

export function RewindBar({ date, onDate }) {
  const now = new Date('2026-05-07');
  const sel = new Date(date);
  const yearsAgo = ((now - sel) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(1);
  const label = sel.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="rewind-bar">
      <div className="rw-label">📅 Viewing</div>
      <input
        type="date"
        className="rw-input"
        value={date}
        max="2026-05-06"
        min="2015-01-01"
        onChange={e => onDate(e.target.value)}
      />
      <div className="rw-shortcuts">
        {REWIND_SHORTCUTS.map(s => (
          <button key={s.value} className="rw-btn" onClick={() => onDate(s.value)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="rw-viewing">
        Viewing: {label} — {yearsAgo}y ago
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create RewindView.jsx**

```jsx
// src/components/rewind/RewindView.jsx
import { useState } from 'react';
import { RewindBar } from './RewindBar.jsx';
import { NowView }   from '../now/NowView.jsx';
import { snapshots } from '../../data/historical.js';

export function RewindView({ data }) {
  const [date, setDate] = useState('2025-01-01');

  // Find closest preset snapshot or null (interpolation is out of scope)
  const snapshot = snapshots[date] || null;

  return (
    <>
      <RewindBar date={date} onDate={setDate} />
      <NowView data={data} showCompare={!!snapshot} snapshot={snapshot} />
    </>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/now/NowView.jsx src/components/rewind/
git commit -m "feat: add NowView assembly and Rewind mode components"
```

---

## Task 11: OrbitCanvas

**Files:**
- Create: `src/components/orbit/OrbitCanvas.jsx`
- Create: `src/components/orbit/OrbitCanvas.css`

- [ ] **Step 1: Create OrbitCanvas.css**

```css
/* src/components/orbit/OrbitCanvas.css */
.orbit-wrap {
  position: relative;
  height: calc(100vh - 110px);
  overflow: hidden;
  background: transparent;
}
.orbit-wrap canvas { width: 100%; height: 100%; display: block; }

.orbit-header {
  position: absolute;
  top: 1rem; left: 0; right: 0;
  text-align: center;
  z-index: 2;
  font-family: 'Syne', sans-serif;
  font-size: 1.1rem;
  font-weight: 900;
  color: var(--text);
  opacity: 0.35;
  letter-spacing: -0.02em;
  pointer-events: none;
}

.orbit-tooltip {
  position: absolute;
  background: var(--glass);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  padding: 0.7rem 1rem;
  pointer-events: none;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.6rem;
  line-height: 1.7;
  z-index: 50;
  opacity: 0;
  transition: opacity 0.2s;
  max-width: 210px;
  backdrop-filter: blur(20px);
  color: var(--text);
}
.orbit-tooltip strong {
  font-family: 'Syne', sans-serif;
  font-size: 0.78rem;
  font-weight: 800;
  display: block;
  margin-bottom: 0.25rem;
}

.orbit-legend {
  position: absolute;
  bottom: 1.5rem;
  left: 1.5rem;
  padding: 0.7rem 1rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.54rem;
  color: var(--muted);
}
.legend-title { font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0.45rem; }
.legend-row { display: flex; align-items: center; gap: 0.45rem; margin-bottom: 3px; }
.legend-swatch { width: 10px; height: 10px; border-radius: 50%; opacity: 0.7; }
```

- [ ] **Step 2: Create OrbitCanvas.jsx**

```jsx
// src/components/orbit/OrbitCanvas.jsx
import { useEffect, useRef } from 'react';
import { GlassCard } from '../GlassCard.jsx';
import './OrbitCanvas.css';

function initBubbles(nodes, W, H) {
  const maxDl = Math.max(...nodes.map(n => n.dl));
  return nodes.map(n => ({
    ...n,
    r: 20 + (n.dl / maxDl) * 85,
    x: Math.random() * W * 0.8 + W * 0.1,
    y: Math.random() * H * 0.8 + H * 0.1,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    phase: Math.random() * Math.PI * 2,
  }));
}

export function OrbitCanvas({ nodes, dark }) {
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const stateRef = useRef({ bubbles: [], raf: null });

  useEffect(() => {
    const canvas = canvasRef.current;
    const tooltip = tooltipRef.current;
    if (!canvas || !tooltip) return;

    const ctx = canvas.getContext('2d');
    const state = stateRef.current;

    function resize() {
      canvas.width  = canvas.offsetWidth  * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
      state.bubbles = initBubbles(nodes, canvas.offsetWidth, canvas.offsetHeight);
    }
    resize();

    function drawFrame() {
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      const t = Date.now() / 1000;
      ctx.clearRect(0, 0, W, H);

      state.bubbles.forEach(b => {
        b.x += b.vx; b.y += b.vy;
        if (b.x - b.r < 0 || b.x + b.r > W) b.vx *= -1;
        if (b.y - b.r < 0 || b.y + b.r > H) b.vy *= -1;

        const cr = b.r * (1 + Math.sin(t * b.hype / 28 + b.phase) * 0.055);

        // Glow
        const grd = ctx.createRadialGradient(b.x, b.y, cr * 0.2, b.x, b.y, cr * 1.8);
        grd.addColorStop(0, b.color + '28'); grd.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(b.x, b.y, cr * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = grd; ctx.fill();

        // Glass fill
        ctx.beginPath(); ctx.arc(b.x, b.y, cr, 0, Math.PI * 2);
        ctx.fillStyle = b.color + '18';
        ctx.strokeStyle = b.color + '66';
        ctx.lineWidth = 1.5;
        ctx.fill(); ctx.stroke();

        // Inner shine
        const shine = ctx.createRadialGradient(b.x - cr * 0.25, b.y - cr * 0.25, 0, b.x, b.y, cr);
        shine.addColorStop(0, 'rgba(255,255,255,0.22)'); shine.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(b.x, b.y, cr, 0, Math.PI * 2);
        ctx.fillStyle = shine; ctx.fill();

        // Label
        const fs = Math.max(9, cr * 0.22);
        ctx.fillStyle = dark ? b.color + 'ee' : b.color + 'cc';
        ctx.font = `700 ${fs}px 'Inter', sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(b.name, b.x, b.y - 3);
        if (cr > 30) {
          ctx.font = `${Math.max(8, cr * 0.15)}px 'JetBrains Mono', monospace`;
          ctx.fillStyle = b.color + '88';
          ctx.fillText(b.dl + 'M dl', b.x, b.y + cr * 0.28);
        }
      });

      state.raf = requestAnimationFrame(drawFrame);
    }
    drawFrame();

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const hit = state.bubbles.find(b => Math.hypot(mx - b.x, my - b.y) < b.r * 1.1);
      if (hit) {
        tooltip.style.opacity = '1';
        tooltip.style.left = Math.min(mx + 16, rect.width - 220) + 'px';
        tooltip.style.top  = Math.max(my - 80, 8) + 'px';
        tooltip.innerHTML = `<strong>${hit.name}</strong>${hit.info}`;
      } else {
        tooltip.style.opacity = '0';
      }
    }

    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onMove);

    return () => {
      cancelAnimationFrame(state.raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
    };
  }, [nodes, dark]);

  return (
    <div className="orbit-wrap" style={{ position: 'relative', zIndex: 1 }}>
      <div className="orbit-header">Orbit — everything in the ecosystem, by mass</div>
      <canvas ref={canvasRef} />
      <div className="orbit-tooltip" ref={tooltipRef} />
      <GlassCard className="orbit-legend">
        <div className="legend-title">How to read</div>
        <div className="legend-row"><div className="legend-swatch" style={{ background: 'var(--mauve)' }} />Size = download volume</div>
        <div className="legend-row"><div className="legend-swatch" style={{ background: 'var(--orange)' }} />Pulse speed = hype level</div>
        <div className="legend-row"><div className="legend-swatch" style={{ background: 'var(--forest)' }} />Color = category</div>
        <div style={{ marginTop: '0.4rem', fontSize: '0.5rem', color: 'var(--dim)' }}>Hover any bubble for details</div>
      </GlassCard>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/orbit/
git commit -m "feat: add OrbitCanvas bubble visualization"
```

---

## Task 12: App.jsx — Root Wiring + Dark Mode

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Write App.jsx**

```jsx
// src/App.jsx
import { useState } from 'react';
import { useData }       from './hooks/useData.js';
import { Nav }           from './components/Nav.jsx';
import { Ticker }        from './components/Ticker.jsx';
import { NowView }       from './components/now/NowView.jsx';
import { RewindView }    from './components/rewind/RewindView.jsx';
import { OrbitCanvas }   from './components/orbit/OrbitCanvas.jsx';

export default function App() {
  const [mode, setMode] = useState('signal');
  const [dark, setDark] = useState(false);
  const { data, loading } = useData();

  function toggleDark() {
    setDark(d => {
      document.body.classList.toggle('dark', !d);
      return !d;
    });
  }

  if (loading || !data) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: "'JetBrains Mono', monospace", color: 'var(--muted)', fontSize: '0.7rem' }}>
        Loading ecosystem data…
      </div>
    );
  }

  return (
    <>
      <Nav mode={mode} onMode={setMode} dark={dark} onDark={toggleDark} />

      {mode === 'signal' && <NowView data={data} />}
      {mode === 'travel' && <RewindView data={data} />}
      {mode === 'orbit'  && <OrbitCanvas nodes={data.orbit} dark={dark} />}

      <Ticker items={data.ticker} />
    </>
  );
}
```

- [ ] **Step 2: Start dev server and verify full app**

```bash
npm run dev
```

Open `http://localhost:5173`. Check:
- [ ] Warm sand background loads
- [ ] Nav shows "tech.pulse" logo + Now/Rewind/Orbit tabs
- [ ] Now tab: 4 hero cards with live-ticking commit counter
- [ ] Cards tilt in 3D on mouse hover with moving shine
- [ ] Truth Gap table renders with orange/green dual bars
- [ ] Rewind tab: date picker bar appears, hero cards show strikethrough comparisons
- [ ] Orbit tab: 13 bubbles float and pulse, hover shows tooltip
- [ ] Dark mode toggle: background switches to espresso, all accents update
- [ ] Ticker scrolls continuously at bottom

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx
git commit -m "feat: wire up App root with mode switching and dark mode"
```

---

## Task 13: Responsive QA + Production Build

**Files:**
- No new files — verify existing CSS breakpoints

- [ ] **Step 1: Test at 1280px (desktop)**

```bash
npm run dev
```

Open DevTools → set viewport to 1280px. Verify:
- 4-column hero grid
- 3-column insight + bottom row
- 2+1 GitHub sidebar

- [ ] **Step 2: Test at 900px (tablet)**

Set viewport to 900px. Verify:
- 2-column hero grid
- 2-column insight + bottom row
- source chips in nav hidden
- GitHub sidebar stacks vertically

- [ ] **Step 3: Test at 375px (mobile)**

Set viewport to 375px. Verify:
- Single-column everything
- Nav wraps cleanly (logo + tabs + dark toggle on separate lines)
- Truth table scrolls horizontally
- Orbit canvas fills screen

- [ ] **Step 4: Run all tests**

```bash
npm test -- --run
```

Expected: All tests pass (truthGap.test.js × 12, useData.test.js × 4).

- [ ] **Step 5: Production build**

```bash
npm run build
```

Expected: `dist/` created, no build errors. Output shows bundle size.

- [ ] **Step 6: Preview production build**

```bash
npm run preview
```

Open `http://localhost:4173`. Verify the built app works identically to dev.

- [ ] **Step 7: Final commit**

```bash
git add -A
git commit -m "feat: responsive QA complete, production build verified"
```

---

## Self-Review Checklist

**Spec coverage:**
- ✅ Now mode — all sections implemented (HeroStats, InsightCards, TruthTable, GHSidebar, BottomRow)
- ✅ Rewind mode — date picker bar + then/now comparisons in HeroStats
- ✅ Orbit mode — canvas bubble animation with hover tooltips
- ✅ Truth Gap algorithm — truthGap.js with full test coverage
- ✅ Glass morphism system — tokens.css + glass.css + GlassCard
- ✅ 3D card tilt — useTilt.js applied via GlassCard wrapper
- ✅ Dark mode — CSS custom property swap via body.dark class
- ✅ Responsive grid — 4→2→1 breakpoints at 1024px + 640px
- ✅ Live ticker — Ticker.jsx fixed to bottom
- ✅ Live counter — commit count ticks up in HeroStats
- ✅ Phase 1 mock data — useData returns mockData, wired to localStorage cache
- ✅ Historical snapshots — historical.js with 5 date presets for Rewind

**Type consistency:**
- `computeGap(hyp, use)` used consistently in TruthTable.jsx and tests
- `data.orbit` (array of bubble nodes) passed to `OrbitCanvas` as `nodes` prop
- `snapshot` shape (github/hn/pypi/stackoverflow sub-objects) matches historical.js and HeroStats consumption
- `colorVar` pattern (`'--indigo'`) used in mock.js, consumed with `var(${colorVar})` in components

**No placeholders found.**
