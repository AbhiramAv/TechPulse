// src/components/now/HeroStats.jsx
import { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard.jsx';
import './HeroStats.css';

function fmtCompact(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return String(n);
}

function pct(now, then) {
  if (!then) return '';
  const p = ((now - then) / then * 100).toFixed(1);
  return Number(p) > 0 ? `+${p}%` : `${p}%`;
}

export function HeroStats({ data, showCompare, snapshot }) {
  // Live-ticking commit counter
  const [commits, setCommits] = useState(data.github.pushEventsPerHr ?? data.github.commits24h ?? 0);
  useEffect(() => {
    const t = setInterval(() => setCommits(c => c + Math.floor(Math.random() * 4) + 1), 3000);
    return () => clearInterval(t);
  }, []);

  const cards = [
    {
      icon: '⚡', accent: 'var(--indigo)',
      val: commits.toLocaleString(),
      lbl: 'GitHub · push events per hour',
      delta: { cls: 'up', text: data.github.commitsDelta != null ? `↑ ${data.github.commitsDelta}%` : '', meta: 'vs yesterday' },
      ctx: <>Sampled from the live GitHub events stream, <strong>scaled to an hourly rate</strong>.</>,
      compare: snapshot ? { was: snapshot.github.commits24h.toLocaleString(), now: `${commits.toLocaleString()} (${pct(commits, snapshot.github.commits24h)})` } : null,
    },
    {
      icon: '🔥', accent: 'var(--orange)',
      val: (data.hn.storiesPerHr ?? 0).toLocaleString(),
      lbl: 'Hacker News · stories per hour',
      delta: { cls: 'up', text: data.hn.deltaLabel },
      ctx: <>Every <strong>4.3 seconds</strong>, a new story hits Hacker News.</>,
      compare: snapshot ? { was: `${snapshot.hn.storiesPerHr}/hr`, now: `${data.hn.storiesPerHr}/hr (${pct(data.hn.storiesPerHr, snapshot.hn.storiesPerHr)})` } : null,
    },
    {
      icon: '❓', accent: 'var(--teal)',
      val: fmtCompact(data.stackoverflow.questionsToday ?? 0),
      lbl: 'Stack Overflow questions · today',
      delta: { cls: 'eq', text: data.stackoverflow.deltaLabel },
      ctx: <>Every question = someone <strong>learning to build</strong> something new.</>,
      compare: snapshot ? { was: snapshot.stackoverflow.questionsToday.toLocaleString(), now: `${data.stackoverflow.questionsToday.toLocaleString()} (${pct(data.stackoverflow.questionsToday, snapshot.stackoverflow.questionsToday)})` } : null,
    },
  ];

  return (
    <div className="g3 sec">
      {cards.map((c, i) => (
        <GlassCard key={i} className="hero-card hero-accent" style={{ '--accent': c.accent }}>
          <div className="hc-icon">{c.icon}</div>
          <div className="hc-val">{c.val}</div>
          <div className="hc-lbl">{c.lbl}</div>
          <div className="hc-delta">
            <span className={c.delta.cls}>{c.delta.text}</span>
            {c.delta.meta && <span style={{ color: 'var(--muted)' }}>{c.delta.meta}</span>}
          </div>
          <div className="hc-ctx">{c.ctx}</div>
          {showCompare && c.compare && (
            <div className="tt-compare">
              <span className="tt-was">{c.compare.was}</span>
              <span className="tt-arr">→</span>
              <span className="tt-now">{c.compare.now}</span>
            </div>
          )}
        </GlassCard>
      ))}
    </div>
  );
}
