import './Nav.css';

const CHIPS = [
  { label: 'GitHub',        colorVar: '--indigo' },
  { label: 'Hacker News',   colorVar: '--orange' },
  { label: 'npm',           colorVar: '--forest' },
  { label: 'PyPI',          colorVar: '--mauve'  },
  { label: 'Crates',        colorVar: '--rust'   },
  { label: 'Stack Overflow',colorVar: '--teal'   },
  { label: 'Hugging Face',  colorVar: '--indigo' },
  { label: 'ArXiv',         colorVar: '--teal'   },
];

const TABS = [
  { id: 'signal', icon: '◎',  label: 'Signals'     },
  { id: 'labs',   icon: '🔭', label: 'AI Research' },
  { id: 'orbit',  icon: '◉',  label: 'Ecosystem'   },
];

export function Nav({ mode, onMode = () => {}, dark, onDark = () => {} }) {
  return (
    <nav>
      <div className="logo" onClick={() => onMode('signal')} style={{ cursor: 'pointer' }}>tech<em>.</em>pulse</div>

      <div className="tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab${mode === t.id ? ' active' : ''}`}
            onClick={() => onMode(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="src-chips">
        {CHIPS.map(c => (
          <div className="chip" key={c.label}>
            <div className="chip-dot" style={{ background: `var(${c.colorVar})` }} />
            {c.label}
          </div>
        ))}
      </div>

      <div className="live">
        <div className="ldot" />
        <span>Live · {CHIPS.length} sources</span>
      </div>

      <button className="dark-btn" onClick={onDark}>
        <span>{dark ? '☀️' : '🌙'}</span>
        <span>{dark ? 'Light' : 'Dark'}</span>
      </button>
    </nav>
  );
}
