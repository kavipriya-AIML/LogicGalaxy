import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bot,
  Compass,
  FlaskConical,
  List,
  Network,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTutor } from '../contexts/TutorContext';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { CONCEPTS_DATA } from '../data/conceptsData';
import { computePersonalConceptMap, type ConceptNodeState } from '@shared/evidenceEngine';
import {
  EMPTY_INNOVATIVE_RECORDS,
  loadInnovativeRecords,
  type InnovativeRecordsBundle,
} from '../services/learningPlatformService';

const STATE_STYLE: Record<ConceptNodeState, { label: string; fill: string; stroke: string; badge: string }> = {
  not_assessed: {
    label: 'Not assessed',
    fill: '#0f172a',
    stroke: '#475569',
    badge: 'bg-slate-800 text-slate-300',
  },
  developing: {
    label: 'Developing',
    fill: '#1e1b4b',
    stroke: '#8b5cf6',
    badge: 'bg-violet-500/20 text-violet-200',
  },
  practiced: {
    label: 'Practiced',
    fill: '#083344',
    stroke: '#06b6d4',
    badge: 'bg-cyan-500/20 text-cyan-200',
  },
  strong_evidence: {
    label: 'Strong evidence',
    fill: '#064e3b',
    stroke: '#10b981',
    badge: 'bg-emerald-500/20 text-emerald-200',
  },
  needs_review: {
    label: 'Needs review',
    fill: '#451a03',
    stroke: '#f59e0b',
    badge: 'bg-amber-500/20 text-amber-200',
  },
};

export function ConceptMapPage() {
  const { skillSlug } = useParams<{ skillSlug?: string }>();
  const navigate = useNavigate();
  const { user, isSandboxMode, dashboard } = useAuth();
  const tutor = useTutor();
  const userId = user?.id ?? 'local-sandbox-user';

  const supportedSkills = useMemo(
    () => SKILLS_CATALOG.filter((s) => s.isSupported && CONCEPTS_DATA.some((c) => c.skillSlug === s.slug)),
    []
  );

  const activeSlug =
    skillSlug && supportedSkills.some((s) => s.slug === skillSlug)
      ? skillSlug
      : supportedSkills[0]?.slug ?? 'javascript';

  const activeSkill = supportedSkills.find((s) => s.slug === activeSlug) ?? supportedSkills[0];

  const [records, setRecords] = useState<InnovativeRecordsBundle>(EMPTY_INNOVATIVE_RECORDS);
  const [selectedConceptSlug, setSelectedConceptSlug] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setRecords(b);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const skillConcepts = useMemo(
    () =>
      CONCEPTS_DATA.filter((c) => c.skillSlug === activeSlug).sort(
        (a, b) => a.orderIndex - b.orderIndex
      ),
    [activeSlug]
  );

  const nodes = useMemo(
    () =>
      computePersonalConceptMap({
        skillSlug: activeSlug,
        concepts: skillConcepts.map((c) => ({
          slug: c.slug,
          name: c.name,
          description: c.description,
        })),
        answers: dashboard?.assessmentAnswers ?? [],
        missionAttempts: dashboard?.missionAttempts ?? [],
        transferAttempts: records.transferAttempts,
        recallSchedules: records.recallSchedules,
        studioProgress: records.studioProgress,
      }),
    [activeSlug, skillConcepts, dashboard, records]
  );

  useEffect(() => {
    setSelectedConceptSlug(nodes[0]?.conceptSlug ?? null);
  }, [activeSlug, nodes]);

  const activeNode = nodes.find((n) => n.conceptSlug === selectedConceptSlug) ?? nodes[0] ?? null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
            <Network className="h-3.5 w-3.5" /> Personal Concept Map
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Explore Your Concept Evidence</h1>
          <p className="mt-1 text-sm text-slate-400">
            Node states reflect your real saved assessments, practical labs, transfer checks, and recall reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={activeSlug}
            onChange={(e) => navigate(`/concept-map/${e.target.value}`)}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white"
          >
            {supportedSkills.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === 'map' ? 'list' : 'map'))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-950 px-3 py-2 font-semibold text-cyan-200"
          >
            {viewMode === 'map' ? <List className="h-3.5 w-3.5" /> : <Network className="h-3.5 w-3.5" />}
            {viewMode === 'map' ? 'Accessible List' : 'Graph View'}
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 text-[11px]">
        {(Object.entries(STATE_STYLE) as Array<[ConceptNodeState, (typeof STATE_STYLE)[ConceptNodeState]]>).map(
          ([k, s]) => (
            <span key={k} className={`rounded-full px-2.5 py-1 font-semibold ${s.badge}`}>
              {s.label}
            </span>
          )
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {viewMode === 'list' ? (
            <div className="space-y-2.5">
              {nodes.map((n) => (
                <button
                  key={n.conceptSlug}
                  type="button"
                  onClick={() => setSelectedConceptSlug(n.conceptSlug)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                    activeNode?.conceptSlug === n.conceptSlug
                      ? 'border-cyan-400 bg-cyan-500/10'
                      : 'border-slate-800 bg-space-950/70 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white">{n.conceptName}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{n.description}</div>
                  </div>
                  <div className="text-right text-xs">
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold ${STATE_STYLE[n.state].badge}`}>
                      {STATE_STYLE[n.state].label}
                    </span>
                    <div className="mt-1 font-mono text-[11px] text-slate-300">
                      {n.accuracyPct === null ? '—' : `${n.accuracyPct}%`} ({n.observations} obs.)
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-4">
              <div className="mb-3 flex items-center justify-end gap-1.5">
                <button type="button" onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))} aria-label="Zoom out concept map" className="rounded-lg border border-slate-700 bg-space-950 p-1.5 text-slate-200">
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setZoom((z) => Math.min(1.5, z + 0.15))} aria-label="Zoom in concept map" className="rounded-lg border border-slate-700 bg-space-950 p-1.5 text-slate-200">
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setZoom(1)} aria-label="Reset concept map view" className="rounded-lg border border-slate-700 bg-space-950 p-1.5 text-slate-200">
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-auto rounded-2xl border border-slate-800 bg-[#050816]">
                <svg
                  viewBox="0 0 820 420"
                  className="h-[380px] w-full min-w-[640px]"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  role="img"
                  aria-label={`Concept map for ${activeSkill?.name ?? activeSlug}`}
                >
                  {/* Progression edges */}
                  {nodes.map((n, idx) => {
                    if (idx === 0) return null;
                    const cols = 3;
                    const prevCol = (idx - 1) % cols;
                    const prevRow = Math.floor((idx - 1) / cols);
                    const curCol = idx % cols;
                    const curRow = Math.floor(idx / cols);
                    const x1 = 150 + prevCol * 260;
                    const y1 = 80 + prevRow * 125;
                    const x2 = 150 + curCol * 260;
                    const y2 = 80 + curRow * 125;
                    return (
                      <line
                        key={`edge-${n.conceptSlug}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#334155"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                      />
                    );
                  })}

                  {/* Concept Nodes */}
                  {nodes.map((n, idx) => {
                    const cols = 3;
                    const col = idx % cols;
                    const row = Math.floor(idx / cols);
                    const cx = 150 + col * 260;
                    const cy = 80 + row * 125;
                    const style = STATE_STYLE[n.state];
                    const selected = activeNode?.conceptSlug === n.conceptSlug;
                    return (
                      <g
                        key={n.conceptSlug}
                        onClick={() => setSelectedConceptSlug(n.conceptSlug)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`${n.conceptName}: ${style.label}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setSelectedConceptSlug(n.conceptSlug);
                        }}
                      >
                        <rect
                          x={cx - 102}
                          y={cy - 38}
                          width={204}
                          height={76}
                          rx={16}
                          fill={style.fill}
                          stroke={selected ? '#22d3ee' : style.stroke}
                          strokeWidth={selected ? 3 : 1.75}
                        />
                        <text
                          x={cx}
                          y={cy - 8}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="12"
                          fontWeight="700"
                        >
                          {n.conceptName.length > 24 ? `${n.conceptName.slice(0, 23)}…` : n.conceptName}
                        </text>
                        <text
                          x={cx}
                          y={cy + 12}
                          textAnchor="middle"
                          fill="#94a3b8"
                          fontSize="10"
                        >
                          {style.label} · {n.observations} obs.
                        </text>
                        <text
                          x={cx}
                          y={cy + 28}
                          textAnchor="middle"
                          fill="#67e8f9"
                          fontSize="11"
                          fontWeight="700"
                        >
                          {n.accuracyPct === null ? '—' : `${n.accuracyPct}%`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Node Inspector Side Panel */}
        <div className="lg:col-span-4">
          {activeNode ? (
            <div className="glass-panel space-y-4 rounded-3xl p-5 text-xs">
              <div>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATE_STYLE[activeNode.state].badge}`}>
                  {STATE_STYLE[activeNode.state].label}
                </span>
                <h2 className="mt-2 text-xl font-extrabold text-white">{activeNode.conceptName}</h2>
                <p className="mt-1 leading-relaxed text-slate-300">{activeNode.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-800 bg-space-950/75 p-3">
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Accuracy</div>
                  <div className="text-lg font-extrabold text-cyan-200">
                    {activeNode.accuracyPct === null ? '—' : `${activeNode.accuracyPct}%`}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Observations</div>
                  <div className="text-lg font-extrabold text-white">{activeNode.observations}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Transfer Checks</div>
                  <div className="font-bold text-white">
                    {activeNode.transferPassed}/{activeNode.transferTotal}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Recall Due</div>
                  <div className={`font-bold ${activeNode.recallDue ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {activeNode.recallDue ? 'Yes' : 'On track'}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  to={`/assessment/${activeSlug}?mode=practice`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-2.5 font-bold text-white"
                >
                  <Compass className="h-3.5 w-3.5" /> Practice {activeSkill?.name}
                </Link>
                <Link
                  to={`/learning-studio/${activeSlug}`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2 font-semibold text-cyan-100"
                >
                  <FlaskConical className="h-3.5 w-3.5" /> Visual Lesson
                </Link>
                <Link
                  to={`/transfer/${activeSlug}`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-space-950 py-2 font-semibold text-slate-200 hover:border-cyan-400"
                >
                  Try a New Scenario
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    tutor.setActiveContext({
                      skillSlug: activeSlug,
                      skillName: activeSkill?.name ?? activeSlug,
                      question: null,
                      mode: 'general',
                      isAnswered: false,
                    });
                    tutor.openTutor(
                      `Teach me "${activeNode.conceptName}" in ${activeSkill?.name ?? activeSlug} step by step with a simple example.`
                    );
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 py-2 font-semibold text-violet-100"
                >
                  <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-5 text-xs text-slate-400">
              Select a concept node to inspect evidence and actions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
