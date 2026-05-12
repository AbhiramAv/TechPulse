# CLAUDE.md — tech.pulse developer context

## What this project is

A real-time tech dashboard built entirely in the browser. No backend, no auth, no mock data.
All data comes from free public APIs fetched client-side. Every section degrades gracefully if its API fails.

## Core rules

- **No mock data.** The user will host this publicly and wants every number to be live.
- **No abbreviations in the UI.** Write "Hacker News", not "HN". "Stack Overflow", not "SO".
- **No mocked fallbacks on API failure.** Empty state is correct; silent fake data is not.

## Adding a new data source

1. Write a `fetchXxx()` async function in `src/hooks/useData.js` using `safeFetch()`.
2. Add it to the `Promise.allSettled([...])` array in `fetchAll()`.
3. Destructure its result and handle the failure case with an empty fallback.
4. Pass the data into the relevant section of the returned object.
5. Update `CHIPS` in `src/components/Nav.jsx` and the source count in `README.md`.

## Adding a new tab

1. Create `src/components/<name>/<Name>View.jsx`.
2. Add `{ id: '<id>', icon: '…', label: '<Label>' }` to `TABS` in `Nav.jsx`.
3. Import and wire `{mode === '<id>' && <NameView ... />}` in `App.jsx`.

## Styling conventions

- Colors via CSS vars: `--indigo`, `--mauve`, `--teal`, `--orange`, `--rust`, `--forest` (defined in `tokens.css`).
- Spacing: use `.sec` (section wrapper), `.g3` / `.g4` (3/4-col grids), `.slabel` (section label row).
- Glass cards: `<GlassCard>` from `components/GlassCard.jsx`. Supports `--accent` var for top border color.
- Typography: `'Space Grotesk'` for names/labels, `'JetBrains Mono'` for data/meta, `'Bebas Neue'` for large numbers.
- Dark mode: toggled via `document.body.classList.toggle('dark')`. CSS vars switch in `tokens.css`.

## Data shape (what useData returns)

```js
{
  github:      { pushEventsPerHr, trending[], languages[], totalNewRepos },
  hn:          { storiesPerHr, topStories[] },
  pypi:        { downloadsToday, deltaLabel },
  stackoverflow: { questionsToday, hotTags[] },
  devto:       { trending[] },
  downloads:   [{ label, value, width, colorVar }],
  techs:       [{ name, source, hyp, use, hypLabel, useLabel }],
  orbit:       [{ name, dl, hype, cat, color, info, ring? }],
  ticker:      [{ cls, label, text }],
  labs: {
    hf:       { totalDownloads, taskGroups[] },
    papers:   [{ title, author, category, published, abstract, url }],
    spaces:   [{ name, sdk, likes }],
    datasets: [{ name, downloads, likes }],
    gap:      [{ task, hfRank, arxivRank, verdict }],
  },
}
```

## Known API limitations

| Source | Issue |
|---|---|
| PyPI (pypistats.org) | No CORS headers — downloads will be 0 in browser; degrades gracefully |
| GitHub Search | Rate-limited at 10 req/min unauthenticated |
| ArXiv | Returns Atom XML — parsed with `DOMParser` in `fetchArxiv()` |

## Tests

```bash
npm test
```

- `src/hooks/__tests__/useData.test.js` — integration tests for data fetching and caching
- `src/lib/__tests__/truthGap.test.js` — unit tests for gap scoring pure functions

When all fetches fail, `useData` returns a fully-shaped object with empty arrays — **not** an error state and **not** mock data.

## Cache

5-minute `localStorage` cache keyed to `tech_pulse_cache`. Clear it in DevTools → Application → Local Storage to force a fresh fetch during development.
