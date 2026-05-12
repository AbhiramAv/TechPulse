// src/components/labs/LabsHero.jsx
import { GlassCard } from '../GlassCard.jsx';

function fmt(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(0)}M`;
  return n.toLocaleString();
}

export function LabsHero({ hf = {} }) {
  const taskCount = hf.taskGroups?.length ?? 0;
  const cards = [
    {
      icon: '🤗', accent: 'var(--indigo)',
      val: '900k+',
      lbl: 'Models on Hugging Face',
      ctx: <>The world's largest open model hub — growing by <strong>thousands per day</strong>.</>,
    },
    {
      icon: '⬇️', accent: 'var(--mauve)',
      val: fmt(hf.totalDownloads ?? 0),
      lbl: 'Top-20 model downloads · all time',
      ctx: <>Dominated by <strong>text-generation</strong> — LLMs are the new infrastructure layer.</>,
    },
    taskCount > 0 && {
      icon: '🗂️', accent: 'var(--teal)',
      val: taskCount,
      lbl: 'Task categories tracked · live',
      ctx: <>From text generation to computer vision — <strong>every major AI task</strong> mapped by usage.</>,
    },
  ].filter(Boolean);

  return (
    <div className="g3 sec">
      {cards.map((c, i) => (
        <GlassCard key={i} className="hero-card hero-accent" style={{ '--accent': c.accent }}>
          <div className="hc-icon">{c.icon}</div>
          <div className="hc-val">{c.val}</div>
          <div className="hc-lbl">{c.lbl}</div>
          <div className="hc-ctx">{c.ctx}</div>
        </GlassCard>
      ))}
    </div>
  );
}
