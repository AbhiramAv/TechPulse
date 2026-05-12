// src/components/labs/SpacesFeed.jsx
import { GlassCard } from '../GlassCard.jsx';
import './SpacesFeed.css';

const SDK_META = {
  gradio:     { color: '#f97316', label: 'Gradio' },
  streamlit:  { color: '#ea580c', label: 'Streamlit' },
  static:     { color: '#6b7280', label: 'Static' },
  docker:     { color: '#0891b2', label: 'Docker' },
};

function fmtNum(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function SpacesFeed({ spaces = [] }) {
  if (spaces.length === 0) return null;
  return (
    <div className="sec">
      <div className="slabel">
        <div className="dot" style={{ background: 'var(--mauve)' }} />
        Hugging Face Spaces · Trending AI demos
      </div>
      <div className="sf-grid">
        {spaces.map((s, i) => {
          const sdk   = SDK_META[s.sdk] ?? { color: '#6b7280', label: s.sdk };
          const short = s.name.includes('/') ? s.name.split('/')[1] : s.name;
          const owner = s.name.includes('/') ? s.name.split('/')[0] : '';
          return (
            <GlassCard key={i} className="hero-accent sf-card" style={{ '--accent': sdk.color }}>
              <div className="sf-sdk-badge" style={{ color: sdk.color, borderColor: sdk.color + '44' }}>{sdk.label}</div>
              <div className="sf-name">{short}</div>
              {owner && <div className="sf-owner">{owner}</div>}
              <div className="sf-likes">
                <span className="sf-heart">♥</span>
                <span>{fmtNum(s.likes)}</span>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
