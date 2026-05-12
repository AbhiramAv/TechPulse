import './Ticker.css';

export function Ticker({ items = [] }) {
  // Duplicate items so seamless loop works (ticker-inner = 2× content)
  const doubled = [...items, ...items];
  return (
    <div className="ticker">
      <div className="ticker-inner">
        {doubled.map((item, i) => (
          <span key={i} className={`ti ${item.cls}`}>
            <b>{item.label}:</b>{item.text}
          </span>
        ))}
      </div>
    </div>
  );
}
