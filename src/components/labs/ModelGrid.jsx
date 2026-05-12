// src/components/labs/ModelGrid.jsx
import { GlassCard } from '../GlassCard.jsx';
import './ModelGrid.css';

const TASK_COLORS = {
  'text-generation':              '#4f46e5',
  'text-classification':          '#db2777',
  'question-answering':           '#0284c7',
  'image-classification':         '#ea580c',
  'object-detection':             '#dc2626',
  'image-generation':             '#9333ea',
  'reinforcement-learning':       '#16a34a',
  'automatic-speech-recognition': '#d97706',
  'translation':                  '#0891b2',
};

function fmtDl(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(0)}M`;
  return n.toLocaleString();
}

export function ModelGrid({ taskGroups = [] }) {
  const maxTotal = taskGroups[0]?.total ?? 1;
  return (
    <div className="sec">
      <div className="slabel">
        <div className="dot" style={{ background: 'var(--indigo)' }} />
        Hugging Face · Top tasks by model downloads
      </div>
      <div className="mg-grid">
        {taskGroups.slice(0, 6).map(g => {
          const color = TASK_COLORS[g.task] ?? '#6b7280';
          const width = Math.round((g.total / maxTotal) * 100);
          return (
            <GlassCard key={g.task} className="hero-accent" style={{ padding: '1rem', '--accent': color }}>
              <div className="mg-task" style={{ color }}>{g.task}</div>
              <div className="mg-bar-wrap">
                <div className="mg-bar-track">
                  <div className="mg-bar-fill" style={{ width: `${width}%`, background: color }} />
                </div>
                <div className="mg-total" style={{ color }}>{fmtDl(g.total)}</div>
              </div>
              <div className="mg-models">
                {g.models.slice(0, 3).map(m => (
                  <div key={m.name} className="mg-model-row">
                    <div className="mg-model-name">{m.name.split('/')[1] ?? m.name}</div>
                    <div className="mg-model-dl">{fmtDl(m.downloads)}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
