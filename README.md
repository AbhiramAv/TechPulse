# tech.pulse

A live tech ecosystem dashboard. Pulls real-time data from public APIs — no backend, no auth, no mock data.

## Tabs

| Tab | Route | Content |
|---|---|---|
| **Signals** | `/#signal` | GitHub activity, Hacker News top stories, Stack Overflow trends, download charts, Truth Gap table |
| **AI Research** | `/#labs` | Hugging Face models / spaces / datasets, ArXiv latest papers, research vs. deployment gap |
| **Ecosystem** | `/#orbit` | Live tech ranking by usage, hype vs. download comparison, category filters |

## Data sources

All fetched client-side with `Promise.allSettled` — individual failures degrade gracefully.

| Source | API | Used for |
|---|---|---|
| GitHub | `api.github.com/events`, `search/repositories` | Push events/hr, trending repos, language breakdown |
| Hacker News | Firebase API | Top stories, scores, comments |
| npm | `api.npmjs.org/downloads` | Daily download counts for tracked packages |
| PyPI | `pypistats.org/api` | Daily download counts (CORS-limited; degrades gracefully) |
| Crates.io | `crates.io/api/v1` | Recent download counts |
| Stack Overflow | `api.stackexchange.com` | Question counts by tag |
| Dev.to | `dev.to/api/articles` | Trending articles for Signals ticker |
| Hugging Face | `huggingface.co/api/models`, `/spaces`, `/datasets` | Model downloads, trending spaces, popular datasets |
| ArXiv | `export.arxiv.org/api/query` | Latest cs.AI / cs.LG / cs.CL / cs.CV papers |

## Stack

- React 19 + Vite 8
- No state management library — local `useState` / `useEffect`
- 5-minute `localStorage` cache per session
- CSS custom properties for theming (dark/light toggle)
- Fonts: Space Grotesk (headings), JetBrains Mono (data), Bebas Neue (hero numbers)

## Commands

```bash
npm run dev      # local dev server
npm run build    # production build → dist/
npm run preview  # serve dist/ locally
npm test         # vitest unit tests
npm run lint     # eslint
```

## Deployment

Static site — deploy the `dist/` folder anywhere:

```bash
npm run build
# upload dist/ to Vercel / Netlify / GitHub Pages / Cloudflare Pages
```

No environment variables or server-side config needed.

## Project structure

```
src/
  App.jsx                  # root — routing, dark mode, data load
  main.jsx                 # React entry point
  hooks/
    useData.js             # all API fetching, caching, data shaping
    useTilt.js             # 3D tilt effect for GlassCard
  components/
    Nav.jsx                # top nav — tabs + source chips + dark toggle
    Ticker.jsx             # bottom scrolling live ticker
    GlassCard.jsx          # shared card wrapper with tilt effect
    now/                   # Signals tab
      NowView.jsx
      HeroStats.jsx        # 3 live metric cards
      GHSidebar.jsx        # trending repos + language bars
      InsightCards.jsx     # top HN stories
      BottomRow.jsx        # downloads + Truth Gap
      TruthTable.jsx       # hype vs. usage comparison table
    labs/                  # AI Research tab
      LabsView.jsx
      LabsHero.jsx         # HF stat cards
      ModelGrid.jsx        # top HF tasks by downloads
      SpacesFeed.jsx       # trending HF Spaces
      DatasetsFeed.jsx     # top HF datasets
      ResearchGap.jsx      # HF rank vs ArXiv rank per task
      PaperFeed.jsx        # latest ArXiv papers
    orbit/                 # Ecosystem tab
      CosmosView.jsx       # ranked tech table grouped by category
  lib/
    truthGap.js            # pure functions: computeGap, gapLabel, gapClass, gapVerdict
  styles/
    tokens.css             # CSS custom properties (colors, radii, shadows)
    glass.css              # glass card base styles
    layout.css             # wrap, sec, grid helpers
    typography.css         # font imports + global type rules
```
