// src/components/now/TruthTable.jsx
import { GlassCard } from '../GlassCard.jsx';
import { computeGap, gapLabel, gapClass, gapVerdict } from '../../lib/truthGap.js';
import './TruthTable.css';

function DualBar({ hypScore, hypLabel, useScore, useLabel }) {
  const hypW = Math.min(100, hypScore ?? 0);
  const useW = Math.min(100, useScore ?? 0);
  return (
    <div style={{ minWidth: 200 }}>
      <div className="dbar-row">
        <div className="dbar-k" style={{ color: 'var(--orange)' }}>Hype</div>
        <div className="dbar-track">
          <div className="dbar-fill" style={{ width: `${hypW}%`, background: 'var(--orange)' }} />
        </div>
        <div className="dbar-v" style={{ color: 'var(--orange)' }}>{hypLabel}</div>
      </div>
      <div className="dbar-row">
        <div className="dbar-k" style={{ color: 'var(--forest)' }}>Usage</div>
        <div className="dbar-track">
          <div className="dbar-fill" style={{ width: `${useW}%`, background: 'var(--forest)' }} />
        </div>
        <div className="dbar-v" style={{ color: 'var(--forest)' }}>{useLabel}</div>
      </div>
    </div>
  );
}

export function TruthTable({ techs = [] }) {
  return (
    <div className="sec">
      <div className="slabel">
        <div className="dot" style={{ background: 'var(--orange)' }} />
        Truth Gap — Discourse vs Actual Usage · 8 sources aggregated
      </div>
      <GlassCard style={{ padding: 0 }}>
        <div className="tt-scroll">
          <table>
            <thead>
              <tr>
                <th style={{ width: 22 }}>#</th>
                <th>Technology</th>
                <th>What people say vs. what they actually ship</th>
                <th className="r">Gap</th>
                <th className="r" style={{ minWidth: 120 }}>What it means</th>
              </tr>
            </thead>
            <tbody>
              {[...techs].sort((a, b) => computeGap(a.hyp, a.use) - computeGap(b.hyp, b.use)).map((tech, i) => {
                const gap = computeGap(tech.hyp, tech.use);
                const cls = gapClass(gap);
                return (
                  <tr key={tech.name}>
                    <td style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.62rem', color: 'var(--dim)', fontFeatureSettings: "'tnum'" }}>{i + 1}</td>
                    <td>
                      <div className="tn">{tech.name}</div>
                      <div className="ts">{tech.source}</div>
                      {gap > 2 && <div style={{ color: 'var(--forest)', fontSize: '0.48rem' }}>↑ used more than discussed</div>}
                      {gap < -2 && <div style={{ color: '#dc2626', fontSize: '0.48rem' }}>↓ discussed more than used</div>}
                    </td>
                    <td>
                      <DualBar hypScore={tech.hyp} hypLabel={tech.hypLabel} useScore={tech.use} useLabel={tech.useLabel} />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className={`gap-num ${cls}`}>{gap > 0 ? `+${gap}` : gap}</div>
                      <div className={`gap-word ${cls}`}>{gapLabel(gap)}</div>
                    </td>
                    <td style={{ textAlign: 'right', fontSize: '0.62rem', color: 'var(--muted)', maxWidth: 130, lineHeight: 1.5 }}>
                      {gapVerdict(gap)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
