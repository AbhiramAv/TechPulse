// src/components/labs/LabsView.jsx
import { LabsHero }     from './LabsHero.jsx';
import { ModelGrid }    from './ModelGrid.jsx';
import { PaperFeed }    from './PaperFeed.jsx';
import { ResearchGap }  from './ResearchGap.jsx';
import { SpacesFeed }   from './SpacesFeed.jsx';
import { DatasetsFeed } from './DatasetsFeed.jsx';

export function LabsView({ labs }) {
  const { hf = {}, papers = [], spaces = [], datasets = [], gap = [] } = labs ?? {};
  return (
    <div className="wrap">
      <LabsHero hf={hf} />
      <ModelGrid taskGroups={hf.taskGroups ?? []} />
      <SpacesFeed spaces={spaces} />
      <DatasetsFeed datasets={datasets} />
      {gap.length > 0 && <ResearchGap gap={gap} />}
      {papers.length > 0 && <PaperFeed papers={papers} />}
    </div>
  );
}
