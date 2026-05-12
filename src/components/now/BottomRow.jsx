// src/components/now/BottomRow.jsx
import { GlassCard } from '../GlassCard.jsx';
import './BottomRow.css';

function Bar({ label, value, width, colorVar }) {
  return (
    <div className="brow">
      <div className="bk">{label}</div>
      <div className="btrack"><div className="bfill" style={{ width: `${Math.min(100, width ?? 0)}%`, background: `var(${colorVar})` }} /></div>
      <div className="bv">{value}</div>
    </div>
  );
}

export function BottomRow({ downloads = [], hn = {}, stackoverflow = {}, devto = {}, spike }) {
  const topStories = hn.topStories ?? [];
  const hotTags    = stackoverflow.hotTags ?? [];
  const trending   = devto.trending ?? [];
  return (
    <div className="g3 sec">
      {/* Downloads */}
      <GlassCard style={{ padding: '1.1rem' }}>
        <div className="slabel" style={{ marginBottom: '0.65rem' }}>
          <div className="dot" style={{ background: 'var(--mauve)' }} />
          Package downloads · today
        </div>
        {downloads.map(d => <Bar key={d.label} {...d} />)}
        {spike && (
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
        )}
      </GlassCard>

      {/* HN + Lobste.rs */}
      <GlassCard style={{ padding: '1.1rem' }}>
        <div className="slabel" style={{ marginBottom: '0.5rem' }}>
          <div className="dot" style={{ background: 'var(--orange)' }} />
          Hacker News + Lobste.rs · Top right now
        </div>
        {topStories.map((s, i) => (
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
          Stack Overflow · hot tags right now
        </div>
        {hotTags.map(tag => (
          <div className="brow" key={tag.tag}>
            <div className="bk" style={{ color: tag.colorVar ? `var(${tag.colorVar})` : tag.color }}>{tag.tag}</div>
            <div className="btrack">
              <div className="bfill" style={{ width: `${Math.min(100, tag.width ?? 0)}%`, background: tag.colorVar ? `var(${tag.colorVar})` : tag.color }} />
            </div>
            <div className="bv">{tag.questions}</div>
          </div>
        ))}
        <div style={{ marginTop: '0.7rem', paddingTop: '0.6rem', borderTop: '1px solid var(--glass-border)' }}>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.52rem', color: 'var(--muted)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Dev.to trending
          </div>
          {trending.map((a, i) => (
            <div key={i} style={{ marginBottom: i < trending.length - 1 ? '0.4rem' : 0 }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>{a.title}</div>
              <div style={{ fontSize: '0.58rem', color: 'var(--muted)' }}>{a.hearts} ❤ · {a.readTime} read</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
