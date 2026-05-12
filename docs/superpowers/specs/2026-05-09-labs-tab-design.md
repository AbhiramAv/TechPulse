# Labs Tab Design Spec

**Goal:** Replace the Rewind tab with a "Labs" tab showing the AI ecosystem — Hugging Face trending models and live ArXiv research papers.

**Architecture:** Remove `RewindView` and `historical.js`. Add `LabsView` with three sections (hero stats, model grid, paper feed). Fetch data in `useData.js` alongside existing sources using the same `Promise.allSettled` + mock-fallback pattern.

**Tech Stack:** React, Vite, Hugging Face API (no auth), ArXiv Atom/XML feed, DOMParser for XML

---

## Nav Change

- Tab ID `'travel'` → `'labs'`
- Label "Travel" → "Labs"
- Icon: `🧪`
- `App.jsx`: remove `RewindView` import/render; add `LabsView` import/render for `mode === 'labs'`

---

## Data Sources

### Hugging Face
- **URL:** `https://huggingface.co/api/models?sort=downloads&direction=-1&limit=20&full=false`
- **CORS:** yes (open API)
- **Fields used:** `modelId`, `pipeline_tag`, `downloads`, `likes`
- **Derived:**
  - `totalDownloads` = sum of `downloads` across top 20
  - Group by `pipeline_tag` → sorted by group total downloads
  - Each group: `{ task, models: [{ name, downloads, likes }], total }`

### ArXiv
- **URL:** `https://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=8`
- **Format:** Atom XML — parse with `DOMParser` in browser
- **CORS:** yes (open feed)
- **Fields used:** `title`, `author[0]`, `category[0]`, `summary` (truncated to 180 chars), `published`, `id` (link)
- **Derived:**
  - `totalResults` from `opensearch:totalResults` element
  - `papersThisWeek` = totalResults (as reported by ArXiv for recent 7d window)

### Research vs. Deployment Gap
- Computed client-side from both fetches:
  - Map HF `pipeline_tag` → ArXiv category label (e.g., `text-generation` ↔ `cs.CL`)
  - Gap entries: tasks high in papers but low in HF downloads = "Emerging", high HF low papers = "Deployed", balanced = "Converged"

---

## Data Shape (what `fetchLabsData()` returns)

```js
{
  hf: {
    totalModels: 900000,          // hardcoded known count (HF API doesn't expose total easily)
    totalDownloads: 1234567890,   // sum of top-20 downloads
    taskGroups: [
      { task: 'text-generation', total: 40000000, models: [{ name, downloads, likes }] }
    ]
  },
  arxiv: {
    papersThisWeek: 3210,
    papers: [
      { title, author, category, abstract, published, url }
    ]
  },
  gap: [
    { task: 'text-generation', hfRank: 1, arxivRank: 1, verdict: 'Converged' },
    { task: 'reinforcement-learning', hfRank: 8, arxivRank: 2, verdict: 'Emerging' }
  ]
}
```

---

## Mock Fallback (`src/data/mock.js` addition)

Add `labs` key matching the shape above with realistic placeholder values. Used when both APIs fail.

---

## Components

### `src/components/labs/LabsView.jsx`
Top-level container. Renders three sections stacked using `.wrap` (existing layout class).

### `src/components/labs/LabsHero.jsx`
3-card row (reuses `GlassCard` + `.g3` grid):
- Card 1: HF total models (`900k+`), accent `--indigo`
- Card 2: Downloads today from top 20 (formatted `XB/XM`), accent `--mauve`
- Card 3: ArXiv papers this week, accent `--teal`

### `src/components/labs/ModelGrid.jsx`
HF task breakdown. For each `taskGroup`:
- Task label with color chip (color mapped from a fixed `TASK_COLORS` lookup)
- Horizontal bar showing `group.total` relative to max group total
- Top 3 models listed below bar with download count

### `src/components/labs/PaperFeed.jsx`
ArXiv papers as cards in a 2-column grid:
- Category chip (cs.AI / cs.LG / cs.CL) color-coded
- Title (bold, 2-line clamp)
- Author + date (muted)
- Abstract snippet (180 chars, italic, muted)

### `src/components/labs/ResearchGap.jsx`
Table matching the TruthTable visual style:
- Columns: Task | Research rank | Deployment rank | Verdict
- Color-coded verdict: Emerging (teal), Deployed (forest), Converged (muted)

---

## CSS Files
- `src/components/labs/LabsView.css`
- `src/components/labs/ModelGrid.css`
- `src/components/labs/PaperFeed.css`
- `src/components/labs/ResearchGap.css`
- `LabsHero.jsx` uses existing `.g3`, `.sec`, `.hc-*` classes from `HeroStats.css`

---

## Error Handling
- `fetchHuggingFace()` and `fetchArxiv()` each wrapped individually in `Promise.allSettled`
- On failure: return `mockData.labs.hf` / `mockData.labs.arxiv` respectively
- Gap computed after both resolve (uses whichever data is available)
- `fetchLabsData()` always returns the full `{ hf, arxiv, gap }` shape

---

## Files Removed
- `src/components/rewind/RewindView.jsx`
- `src/components/rewind/RewindBar.jsx`
- `src/components/rewind/RewindBar.css`
- `src/data/historical.js`

---

## Spec Self-Review

**Placeholder scan:** No TBDs or TODOs. All fields defined with concrete values.

**Internal consistency:** `fetchLabsData()` shape matches what `LabsView` → child components consume. Mock shape mirrors live shape. Gap computation depends on both `hf.taskGroups` and `arxiv.papers` — both always present (even as empty arrays from mock).

**Scope:** Single spec, single plan. Appropriately scoped.

**Ambiguity:** `totalModels: 900000` is hardcoded — HF API's `/api/models` pagination doesn't return a total count in the response header easily. This is noted in the component as a known approximation updated periodically in mock.
