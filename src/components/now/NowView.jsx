// src/components/now/NowView.jsx
import { HeroStats }    from './HeroStats.jsx';
import { InsightCards } from './InsightCards.jsx';
import { TruthTable }   from './TruthTable.jsx';
import { GHSidebar }    from './GHSidebar.jsx';
import { BottomRow }    from './BottomRow.jsx';

export function NowView({ data, showCompare = false, snapshot = null }) {
  return (
    <div className="wrap">
      <HeroStats data={data} showCompare={showCompare} snapshot={snapshot} />
      <InsightCards data={data} />
      <TruthTable techs={data.techs} />
      <GHSidebar github={data.github} />
      <BottomRow
        downloads={data.downloads}
        hn={data.hn}
        stackoverflow={data.stackoverflow}
        devto={data.devto}
        spike={data.pypi?.spike}
      />
    </div>
  );
}
