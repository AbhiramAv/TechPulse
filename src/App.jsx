// src/App.jsx
import { useState } from 'react';
import { useData }       from './hooks/useData.js';
import { Nav }           from './components/Nav.jsx';
import { Ticker }        from './components/Ticker.jsx';
import { NowView }       from './components/now/NowView.jsx';
import { LabsView }     from './components/labs/LabsView.jsx';
import { CosmosView }    from './components/orbit/CosmosView.jsx';

export default function App() {
  const VALID_MODES = ['signal', 'labs', 'orbit'];
  const [mode, setMode] = useState(() => {
    const hash = window.location.hash.slice(1);
    return VALID_MODES.includes(hash) ? hash : 'signal';
  });
  const [dark, setDark] = useState(false);
  const { data, loading, error } = useData();

  function handleMode(m) {
    setMode(m);
    window.location.hash = m;
  }

  function toggleDark() {
    setDark(d => {
      document.body.classList.toggle('dark', !d);
      return !d;
    });
  }

  if (loading || !data) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: "'JetBrains Mono', monospace", color: 'var(--muted)', fontSize: '0.7rem' }}>
        {error ? `⚠ ${error}` : 'Loading live ecosystem data…'}
      </div>
    );
  }

  return (
    <>
      <Nav mode={mode} onMode={handleMode} dark={dark} onDark={toggleDark} />

      {mode === 'signal' && <NowView data={data} />}
      {mode === 'labs'  && <LabsView labs={data.labs} />}
      {mode === 'orbit'  && <CosmosView nodes={data.orbit} />}

      <Ticker items={data.ticker} />
    </>
  );
}
