// src/components/labs/PaperFeed.jsx
import { GlassCard } from '../GlassCard.jsx';
import './PaperFeed.css';

const CAT_HEX = {
  'cs.AI': '#ea580c',
  'cs.LG': '#4f46e5',
  'cs.CL': '#0891b2',
  'cs.CV': '#9333ea',
  'cs.RO': '#16a34a',
  'cs.SD': '#d97706',
};

export function PaperFeed({ papers = [] }) {
  return (
    <div className="sec">
      <div className="slabel">
        <div className="dot" style={{ background: 'var(--teal)' }} />
        ArXiv · Latest CS/AI/ML papers this week
      </div>
      <GlassCard style={{ padding: 0 }}>
        {papers.length === 0 && (
          <div style={{ padding: '2rem 1.5rem', textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', color: 'var(--muted)', lineHeight: 1.8 }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>📡</div>
            <div>Loading latest papers from ArXiv…</div>
          </div>
        )}
        {papers.map((p, i) => {
          const color = CAT_HEX[p.category] ?? '#6b7280';
          return (
            <div
              key={i}
              className="pf-row"
              onClick={p.url ? () => window.open(p.url, '_blank', 'noopener,noreferrer') : undefined}
              style={p.url ? { cursor: 'pointer' } : undefined}
            >
              <div className="pf-accent" style={{ background: color }} />
              <div className="pf-content">
                <div className="pf-top">
                  <span className="pf-cat" style={{ background: color + '1a', color }}>{p.category}</span>
                  <span className="pf-date">{p.published}</span>
                  {p.url && <span className="pf-link-hint">↗</span>}
                </div>
                <div className="pf-title">{p.title}</div>
                <div className="pf-author">{p.author}</div>
                <div className="pf-abstract">{p.abstract}{(p.abstract?.length ?? 0) >= 180 ? '…' : ''}</div>
              </div>
            </div>
          );
        })}
      </GlassCard>
    </div>
  );
}
