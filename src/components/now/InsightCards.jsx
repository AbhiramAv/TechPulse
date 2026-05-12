// src/components/now/InsightCards.jsx
import { GlassCard } from '../GlassCard.jsx';
import './InsightCards.css';

function minsAgo(n) {
  return n === 0 ? 'just now' : `${n}m ago`;
}

export function InsightCards({ data = {} }) {
  const spike    = data.pypi?.spike;
  const trending = data.github?.trending?.[0];
  const pushRate = data.github?.pushEventsPerHr;
  const topHN    = data.hn?.topStories?.[0];
  const soToday  = data.stackoverflow?.questionsToday;
  const techs    = data.techs ?? [];

  const overhyped = [...techs]
    .map(t => ({ name: t.name, gap: (t.hyp ?? 0) - (t.use ?? 0) }))
    .sort((a, b) => b.gap - a.gap)[0];

  const signals = [
    spike && {
      icon: '⚡', color: '#16a34a',
      text: `${spike.name} up +${spike.pct}% on PyPI`,
      sub:  'confirmed across 4 sources · spike in progress',
      t: 0,
    },
    trending && {
      icon: '⭐', color: '#d97706',
      text: `${trending.name} trending on GitHub`,
      sub:  `${trending.stars.toLocaleString()} stars · ${trending.language}`,
      t: 1,
    },
    topHN && {
      icon: '🔥', color: '#ea580c',
      text: topHN.title.length > 65 ? topHN.title.slice(0, 65) + '…' : topHN.title,
      sub:  `Hacker News · ${topHN.score} pts`,
      t: 3,
    },
    pushRate && {
      icon: '⚡', color: '#4f46e5',
      text: `${pushRate.toLocaleString()} push events/hr across GitHub`,
      sub:  'global developer activity right now',
      t: 6,
    },
    overhyped && {
      icon: '📊', color: '#db2777',
      text: `${overhyped.name} has the biggest hype-reality gap`,
      sub:  `buzz score ${overhyped.gap > 0 ? '+' : ''}${Math.round(overhyped.gap)} pts above actual usage`,
      t: 9,
    },
    soToday && {
      icon: '❓', color: '#0891b2',
      text: `${soToday.toLocaleString()} questions answered on Stack Overflow today`,
      sub:  'LLM · Python · Docker leading tags',
      t: 14,
    },
  ].filter(Boolean);

  return (
    <div className="sec">
      <GlassCard style={{ padding: 0 }}>
        <div className="sf-header">
          <span className="sf-live-dot" />
          <span className="sf-live-label">LIVE</span>
          <span className="sf-title">Signal Feed</span>
        </div>
        <div className="sf-list">
          {signals.map((s, i) => (
            <div key={i} className="sf-row">
              <div className="sf-icon-col">
                <span className="sf-icon">{s.icon}</span>
                {i < signals.length - 1 && <div className="sf-line" />}
              </div>
              <div className="sf-body">
                <div className="sf-text">{s.text}</div>
                <div className="sf-sub">{s.sub}</div>
              </div>
              <div className="sf-time" style={{ color: s.color }}>{minsAgo(s.t)}</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
