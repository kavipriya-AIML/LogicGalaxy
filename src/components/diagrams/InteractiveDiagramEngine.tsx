import { useEffect, useState } from 'react';
import { Eye, Pause, Play, RotateCcw, SkipBack, SkipForward, ZoomIn, ZoomOut } from 'lucide-react';
import { ProgrammingInteractiveDiagram } from './ProgrammingInteractiveDiagram';
import { SqlInteractiveDiagram } from './SqlInteractiveDiagram';
import { GraphQLInteractiveDiagram } from './GraphQLInteractiveDiagram';
import { AptitudeInteractiveDiagram } from './AptitudeInteractiveDiagram';
import { LogicalReasoningInteractiveDiagram } from './LogicalReasoningInteractiveDiagram';
import { CommunicationInteractiveDiagram } from './CommunicationInteractiveDiagram';
import { BusinessAnalyticsInteractiveDiagram } from './BusinessAnalyticsInteractiveDiagram';
import { LeadershipTeamworkInteractiveDiagram } from './LeadershipTeamworkInteractiveDiagram';

export type InteractiveDiagramType =
  | 'python-loop'
  | 'js-array-object'
  | 'js-async'
  | 'sql-join-group'
  | 'graphql-schema'
  | 'aptitude-percentage'
  | 'aptitude-ratio'
  | 'aptitude-speed-distance'
  | 'aptitude-probability'
  | 'logic-ordering'
  | 'communication-flow'
  | 'business-profit'
  | 'leadership-allocation';

interface InteractiveDiagramEngineProps {
  diagramType: InteractiveDiagramType;
  title?: string;
  accessibleDescription: string;
  showPlayback?: boolean;
  maxSteps?: number;
}

export function InteractiveDiagramEngine({
  diagramType,
  title,
  accessibleDescription,
  showPlayback = true,
  maxSteps = 12,
}: InteractiveDiagramEngineProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showTextAlt, setShowTextAlt] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % Math.max(1, maxSteps));
    }, 1200);
    return () => window.clearInterval(t);
  }, [playing, maxSteps]);

  const renderDiagram = () => {
    switch (diagramType) {
      case 'python-loop':
        return <ProgrammingInteractiveDiagram mode="python-loop" stepIndex={stepIndex} />;
      case 'js-array-object':
        return <ProgrammingInteractiveDiagram mode="js-array-object" stepIndex={stepIndex} />;
      case 'js-async':
        return <ProgrammingInteractiveDiagram mode="js-async" stepIndex={stepIndex} />;
      case 'sql-join-group':
        return <SqlInteractiveDiagram />;
      case 'graphql-schema':
        return <GraphQLInteractiveDiagram />;
      case 'aptitude-percentage':
        return <AptitudeInteractiveDiagram mode="percentage" />;
      case 'aptitude-ratio':
        return <AptitudeInteractiveDiagram mode="ratio" />;
      case 'aptitude-speed-distance':
        return <AptitudeInteractiveDiagram mode="speed-distance" />;
      case 'aptitude-probability':
        return <AptitudeInteractiveDiagram mode="probability" />;
      case 'logic-ordering':
        return <LogicalReasoningInteractiveDiagram />;
      case 'communication-flow':
        return <CommunicationInteractiveDiagram />;
      case 'business-profit':
        return <BusinessAnalyticsInteractiveDiagram />;
      case 'leadership-allocation':
        return <LeadershipTeamworkInteractiveDiagram />;
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-cyan-500/25 bg-space-950/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {title ?? 'Interactive Concept Explorer'}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {showPlayback && (
            <>
              <button
                type="button"
                onClick={() => setStepIndex((p) => Math.max(0, p - 1))}
                aria-label="Previous step"
                className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 hover:border-cyan-400"
              >
                <SkipBack className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause simulation' : 'Play simulation'}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-semibold text-cyan-100"
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => setStepIndex((p) => (p + 1) % Math.max(1, maxSteps))}
                aria-label="Next step"
                className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 hover:border-cyan-400"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIndex(0);
                  setZoom(1);
                }}
                aria-label="Restart diagram"
                className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 hover:border-cyan-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Math.round((z - 0.1) * 100) / 100))}
            aria-label="Zoom out diagram"
            className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-300"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.25, Math.round((z + 0.1) * 100) / 100))}
            aria-label="Zoom in diagram"
            className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-300"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowTextAlt((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-2 py-1 text-slate-300 hover:border-cyan-400"
          >
            <Eye className="h-3 w-3" /> Text Alt
          </button>
        </div>
      </div>

      {showTextAlt ? (
        <p className="rounded-xl border border-slate-800 bg-space-900 p-3 text-xs leading-relaxed text-slate-200">
          {accessibleDescription}
        </p>
      ) : (
        <div
          className="origin-top-left transition-transform"
          style={{ transform: zoom === 1 ? undefined : `scale(${zoom})` }}
        >
          {renderDiagram()}
        </div>
      )}
    </div>
  );
}
