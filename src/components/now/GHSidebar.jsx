// src/components/now/GHSidebar.jsx
import { GlassCard } from '../GlassCard.jsx';
import './GHSidebar.css';

function fmtStars(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function GHSidebar({ github = {} }) {
  const trending  = github.trending  ?? [];
  const languages = github.languages ?? [];
  const releases  = github.releases  ?? [];
  const maxPct    = Math.max(...languages.map(l => l.pct), 1);

  return (
    <div className="g-side sec">
      {/* Trending repos */}
      <GlassCard style={{ padding: '1.1rem' }}>
        <div className="slabel" style={{ marginBottom: '0.6rem' }}>
          <div className="dot" style={{ background: 'var(--indigo)' }} />
          GitHub Trending · Stars gained today
        </div>
        {trending.map((repo, i) => (
          <div className="repo-row" key={repo.name}>
            <div className="repo-rank">{i + 1}</div>
            <div className="repo-name">{repo.name}</div>
            <div className="repo-lang" style={{ background: `${repo.langColor}18`, color: repo.langColor }}>
              {repo.language}
            </div>
            <div className="repo-stars" style={{ color: `var(${repo.starsVar})` }}>
              ★ {fmtStars(repo.stars)}
            </div>
          </div>
        ))}
      </GlassCard>

      {/* Right column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {/* Language bars */}
        <GlassCard style={{ padding: '1.1rem' }}>
          <div className="slabel" style={{ marginBottom: '0.75rem' }}>
            <div className="dot" style={{ background: 'var(--indigo)' }} />
            New repos by language · {((github.totalNewRepos ?? 0) / 1000).toFixed(1)}k today
          </div>
          <div className="lang-list">
            {languages.map(l => (
              <div key={l.name} className="lang-row">
                <div className="lang-name">{l.name}</div>
                <div className="lang-track">
                  <div className="lang-fill" style={{ width: `${(l.pct / maxPct) * 100}%`, background: l.color }} />
                </div>
                <div className="lang-pct" style={{ color: l.color }}>{l.pct}%</div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Releases */}
        {releases.length > 0 && (
          <GlassCard style={{ padding: '1rem' }}>
            <div className="slabel" style={{ marginBottom: '0.5rem' }}>
              <div className="dot" style={{ background: 'var(--forest)' }} />
              Releases today
            </div>
            {releases.map(r => (
              <div key={r.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text)' }}>{r.name}</span>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.56rem', color: `var(${r.colorVar})` }}>
                  {r.version} · {r.registry}
                </span>
              </div>
            ))}
          </GlassCard>
        )}
      </div>
    </div>
  );
}
