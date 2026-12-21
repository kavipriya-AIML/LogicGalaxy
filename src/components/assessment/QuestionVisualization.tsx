import { useState } from 'react';
import { Eye } from 'lucide-react';
import type { PublicQuestion } from '../../types';
import type {
  BarChartVisualData,
  BudgetVisualData,
  ConversationVisualData,
  DatabaseTableVisualData,
  DirectionGridVisualData,
  OrderingVisualData,
  RatioVisualData,
  RelationshipVisualData,
  RobotGridVisualData,
  SequenceVisualData,
  TeamBoardVisualData,
  TimelineVisualData,
} from '../../types/visualization';
import { validateVisualizationData } from './visualizationValidator';
import { OrderingBoard } from './OrderingBoard';
import { SequenceDiagram } from './SequenceDiagram';
import { DirectionGrid } from './DirectionGrid';
import { RelationshipGraph } from './RelationshipGraph';
import { BudgetChart } from './BudgetChart';
import { RatioDiagram } from './RatioDiagram';
import { BarChartVisual } from './BarChartVisual';
import { ConversationScene } from './ConversationScene';
import { TeamWorkloadBoard } from './TeamWorkloadBoard';
import { TimelineDiagram } from './TimelineDiagram';
import { DatabaseTableView } from './DatabaseTableView';
import { RobotExecutionView } from './RobotExecutionView';

interface QuestionVisualizationProps {
  question: PublicQuestion;
  orderedItems?: string[];
  onMoveOrderItem?: (idx: number, dir: -1 | 1) => void;
  submitted?: boolean;
  correctSummary?: string;
  reducedMotion?: boolean;
}

export function QuestionVisualization({
  question,
  orderedItems,
  onMoveOrderItem,
  submitted = false,
  correctSummary,
  reducedMotion = false,
}: QuestionVisualizationProps) {
  const [showDesc, setShowDesc] = useState(false);
  const vType = question.visualizationType;
  const vData = question.visualizationData;
  const validation = validateVisualizationData(vType, vData);

  const renderVisual = () => {
    if (!validation.valid || !vType || !vData) {
      return (
        <div className="space-y-2 rounded-2xl border border-slate-800 bg-space-950/80 p-4 text-xs text-slate-300">
          <div className="font-bold uppercase tracking-wider text-cyan-300">Scenario Overview</div>
          <p className="leading-relaxed">
            {question.accessibleDescription ?? question.scenario ?? question.prompt}
          </p>
        </div>
      );
    }

    switch (vType) {
      case 'ordering':
        return (
          <OrderingBoard
            data={vData as unknown as OrderingVisualData}
            orderedItems={orderedItems}
            onMoveItem={onMoveOrderItem}
            submitted={submitted}
            correctSummary={correctSummary}
          />
        );
      case 'sequence':
        return (
          <SequenceDiagram
            data={vData as unknown as SequenceVisualData}
            submitted={submitted}
            correctSummary={correctSummary}
          />
        );
      case 'direction-grid':
        return (
          <DirectionGrid
            data={vData as unknown as DirectionGridVisualData}
            submitted={submitted}
            correctSummary={correctSummary}
          />
        );
      case 'relationship':
        return (
          <RelationshipGraph
            data={vData as unknown as RelationshipVisualData}
            submitted={submitted}
          />
        );
      case 'budget':
        return (
          <BudgetChart
            data={vData as unknown as BudgetVisualData}
            submitted={submitted}
            correctSummary={correctSummary}
          />
        );
      case 'ratio':
        return (
          <RatioDiagram
            data={vData as unknown as RatioVisualData}
            submitted={submitted}
            correctSummary={correctSummary}
          />
        );
      case 'bar-chart':
        return (
          <BarChartVisual
            data={vData as unknown as BarChartVisualData}
            reducedMotion={reducedMotion}
          />
        );
      case 'conversation':
        return <ConversationScene data={vData as unknown as ConversationVisualData} />;
      case 'team-board':
        return <TeamWorkloadBoard data={vData as unknown as TeamBoardVisualData} />;
      case 'timeline':
        return <TimelineDiagram data={vData as unknown as TimelineVisualData} />;
      case 'database-table':
        return <DatabaseTableView data={vData as unknown as DatabaseTableVisualData} />;
      case 'robot-grid':
        return (
          <RobotExecutionView
            data={vData as unknown as RobotGridVisualData}
            submitted={submitted}
          />
        );
    }
  };

  return (
    <aside
      aria-label={question.accessibleDescription ?? 'Question visualization'}
      className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-violet-300">
            Interactive Diagram
          </div>
          <div className="text-xs font-semibold text-slate-200">
            {submitted ? 'Post-submission review' : 'Explore the scenario clues'}
          </div>
        </div>
        {question.accessibleDescription && (
          <button
            type="button"
            onClick={() => setShowDesc((s) => !s)}
            aria-expanded={showDesc}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950 px-2.5 py-1 text-[10px] font-semibold text-slate-300 hover:border-cyan-400 hover:text-white"
          >
            <Eye className="h-3 w-3" /> Text summary
          </button>
        )}
      </div>

      {renderVisual()}

      {showDesc && question.accessibleDescription && (
        <div className="rounded-xl border border-slate-700 bg-space-950/90 p-3 text-[11px] leading-relaxed text-slate-300">
          {question.accessibleDescription}
        </div>
      )}
    </aside>
  );
}
