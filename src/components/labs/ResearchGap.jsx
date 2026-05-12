// src/components/labs/ResearchGap.jsx
import { GlassCard } from '../GlassCard.jsx';
import './ResearchGap.css';

const VERDICT_META = {
  Deployed:  { color: '#16a34a', desc: 'Industry ahead of research' },
  Emerging:  { color: '#0891b2', desc: 'Research ahead of industry' },
  Converged: { color: '#6b7280', desc: 'Research ↔ deployment aligned' },
};

export function ResearchGap({ gap = [] }) {
  const maxRank = Math.max(...gap.map(g => Math.max(g.hfRank, g.arxivRank < 99 ? g.arxivRank : 0)), 6);

  function barW(rank) {
    if (rank >= 99) return 0;
    return Math.round(((maxRank + 1 - rank) / maxRank) * 100);
  }

  return (
    <div className="sec">
      <div className="slabel">
        <div className="dot" style={{ background: 'var(--orange)' }} />
        Research vs. Deployment Gap
      </div>
      <GlassCard style={{ padding: '1rem 1.1rem' }}>
        {/* Axis labels */}
        <div className="rg-axis">
          <span style={{ color: '#4f46e5' }}>← Deployed (HF rank)</span>
          <span style={{ color: '#0891b2' }}>Research (ArXiv rank) →</span>
        </div>

        {gap.map(g => {
          const meta    = VERDICT_META[g.verdict] ?? VERDICT_META.Converged;
          const depW    = barW(g.hfRank);
          const resW    = barW(g.arxivRank);
          return (
            <div key={g.task} className="rg-row">
              {/* Left (deployment) bar — grows right-to-left */}
              <div className="rg-left">
                <div className="rg-dep-fill" style={{ width: `${depW}%`, background: '#4f46e5' }} />
              </div>

              {/* Center: task name + rank labels */}
              <div className="rg-center">
                <div className="rg-task">{g.task}</div>
                <div className="rg-ranks">
                  <span style={{ color: '#4f46e5' }}>#{g.hfRank}</span>
                  <span className="rg-ranks-sep">vs</span>
                  <span style={{ color: '#0891b2' }}>{g.arxivRank >= 99 ? '—' : `#${g.arxivRank}`}</span>
                </div>
              </div>

              {/* Right (research) bar — grows left-to-right */}
              <div className="rg-right">
                <div className="rg-res-fill" style={{ width: `${resW}%`, background: '#0891b2' }} />
              </div>

              {/* Verdict */}
              <span className="rg-verdict" style={{ color: meta.color, borderColor: meta.color + '55' }}>
                {g.verdict}
              </span>
            </div>
          );
        })}

        {/* Legend */}
        <div className="rg-legend">
          {Object.entries(VERDICT_META).map(([k, v]) => (
            <div key={k} className="rg-legend-item">
              <span className="rg-legend-dot" style={{ background: v.color }} />
              <span style={{ color: v.color, fontWeight: 700 }}>{k}</span>
              <span>{v.desc}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
