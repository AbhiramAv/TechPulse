// src/components/labs/DatasetsFeed.jsx
import { GlassCard } from '../GlassCard.jsx';
import './DatasetsFeed.css';

function fmtDl(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(0)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
  return String(n);
}

export function DatasetsFeed({ datasets = [] }) {
  if (datasets.length === 0) return null;
  const maxDl = datasets[0]?.downloads ?? 1;
  return (
    <div className="sec">
      <div className="slabel">
        <div className="dot" style={{ background: 'var(--teal)' }} />
        Hugging Face Datasets · Most downloaded training data
      </div>
      <GlassCard style={{ padding: '0.75rem 1.1rem' }}>
        {datasets.map((d, i) => {
          const short = d.name.includes('/') ? d.name.split('/')[1] : d.name;
          const owner = d.name.includes('/') ? d.name.split('/')[0] : '';
          const width = Math.round((d.downloads / maxDl) * 100);
          return (
            <div key={i} className="df-row">
              <div className="df-rank">{i + 1}</div>
              <div className="df-info">
                <div className="df-name">{short}{owner && <span className="df-owner"> · {owner}</span>}</div>
                <div className="df-bar-wrap">
                  <div className="df-bar-track">
                    <div className="df-bar-fill" style={{ width: `${width}%` }} />
                  </div>
                  <div className="df-val">{fmtDl(d.downloads)}/day</div>
                </div>
              </div>
              <div className="df-likes">♥ {d.likes.toLocaleString()}</div>
            </div>
          );
        })}
      </GlassCard>
    </div>
  );
}
