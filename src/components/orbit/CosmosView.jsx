// src/components/orbit/CosmosView.jsx
import { GlassCard } from '../GlassCard.jsx';
import './CosmosView.css';

const CAT_ORDER  = ['language', 'framework', 'runtime', 'tool', 'category', 'AI model'];
const CAT_LABELS = {
  'language':  'Languages',
  'framework': 'Frameworks',
  'runtime':   'Runtimes',
  'tool':      'Tools',
  'category':  'Ecosystem',
  'AI model':  'AI Models',
};
const CAT_COLOR = {
  'language':  '#7c3aed',
  'framework': '#0891b2',
  'runtime':   '#b45309',
  'tool':      '#6366f1',
  'category':  '#9333ea',
  'AI model':  '#4338ca',
};

function fmt(dl) {
  return dl >= 1000 ? `${(dl / 1000).toFixed(1)}B` : `${dl}M`;
}

function verdict(hype, dlNorm) {
  const hi = hype >= 55, big = dlNorm >= 0.5;
  if (hi  && big)  return { label: 'dominant',  color: '#4f46e5' };
  if (hi  && !big) return { label: 'overhyped', color: '#db2777' };
  if (!hi && big)  return { label: 'workhorse', color: '#16a34a' };
  return                   { label: 'niche',     color: '#6b7280' };
}

export function CosmosView({ nodes = [] }) {
  if (nodes.length === 0) return null;

  const allLogs = nodes.map(n => Math.log10(Math.max(n.dl, 1)));
  const minLog  = Math.min(...allLogs);
  const maxLog  = Math.max(...allLogs);
  const norm    = dl => (Math.log10(Math.max(dl, 1)) - minLog) / (maxLog - minLog || 1);

  const groups = {};
  for (const n of nodes) {
    (groups[n.cat] ??= []).push(n);
  }
  for (const cat in groups) groups[cat].sort((a, b) => b.dl - a.dl);

  return (
    <div className="wrap">
      <div className="sec">
        <div className="slabel">
          <div className="dot" style={{ background: 'var(--indigo)' }} />
          Cosmos · tech ecosystem ranked by usage
        </div>
      </div>

      {CAT_ORDER.filter(c => groups[c]).map(cat => (
        <div key={cat} className="sec">
          <div className="cv-group-hd" style={{ color: CAT_COLOR[cat] }}>
            <span className="cv-cat-dot" style={{ background: CAT_COLOR[cat] }} />
            {CAT_LABELS[cat]}
            <span className="cv-count">{groups[cat].length}</span>
          </div>
          <GlassCard style={{ padding: 0 }}>
            {groups[cat].map((n, i) => {
              const dlNorm = norm(n.dl);
              const v      = verdict(n.hype, dlNorm);
              return (
                <div key={n.name} className="cv-row">
                  <span className="cv-rank">#{i + 1}</span>

                  <div className="cv-name">
                    <span className="cv-dot" style={{ background: n.color }} />
                    <span className="cv-label">{n.name}</span>
                    {n.ring && <span className="cv-ai-tag">HF</span>}
                  </div>

                  <div className="cv-bars">
                    <div className="cv-bar-row">
                      <span className="cv-axis">usage</span>
                      <div className="cv-track">
                        <div className="cv-fill" style={{ width: `${dlNorm * 100}%`, background: n.color }} />
                      </div>
                    </div>
                    <div className="cv-bar-row">
                      <span className="cv-axis">hype</span>
                      <div className="cv-track">
                        <div className="cv-fill cv-fill-hype" style={{ width: `${n.hype}%`, background: n.color + 'aa' }} />
                      </div>
                    </div>
                  </div>

                  <span className="cv-dl">{fmt(n.dl)}</span>

                  <span className="cv-verdict" style={{ color: v.color, borderColor: v.color + '55' }}>
                    {v.label}
                  </span>
                </div>
              );
            })}
          </GlassCard>
        </div>
      ))}
    </div>
  );
}
