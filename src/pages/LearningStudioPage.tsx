import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Compass,
  FlaskConical,
  Save,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTutor } from '../contexts/TutorContext';
import { LEARNING_STUDIO_LESSONS } from '../data/learningStudioData';
import {
  loadInnovativeRecords,
  saveStudioProgress,
} from '../services/learningPlatformService';
import { InteractiveDiagramEngine } from '../components/diagrams/InteractiveDiagramEngine';
import type { EvidenceStudioProgress } from '@shared/evidenceEngine';

export function LearningStudioPage() {
  const { skillSlug } = useParams<{ skillSlug?: string }>();
  const navigate = useNavigate();
  const { user, isSandboxMode } = useAuth();
  const tutor = useTutor();
  const userId = user?.id ?? 'local-sandbox-user';

  const uniqueSkills = useMemo(() => {
    const map = new Map<string, string>();
    for (const l of LEARNING_STUDIO_LESSONS) {
      map.set(l.skillSlug, l.skillName);
    }
    return [...map.entries()].map(([slug, name]) => ({ slug, name }));
  }, []);

  const selectedSkill = skillSlug && uniqueSkills.some((s) => s.slug === skillSlug)
    ? skillSlug
    : uniqueSkills[0].slug;

  const lessonsForSkill = useMemo(
    () => LEARNING_STUDIO_LESSONS.filter((l) => l.skillSlug === selectedSkill),
    [selectedSkill]
  );

  const [lessonId, setLessonId] = useState(lessonsForSkill[0]?.id ?? LEARNING_STUDIO_LESSONS[0].id);
  const [progressRows, setProgressRows] = useState<EvidenceStudioProgress[]>([]);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [selectedOpt, setSelectedOpt] = useState<string>('');
  const [checkResult, setCheckResult] = useState<'correct' | 'incorrect' | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!lessonsForSkill.some((l) => l.id === lessonId)) {
      setLessonId(lessonsForSkill[0]?.id ?? LEARNING_STUDIO_LESSONS[0].id);
    }
  }, [lessonsForSkill, lessonId]);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setProgressRows(b.studioProgress);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const activeLesson = useMemo(
    () => LEARNING_STUDIO_LESSONS.find((l) => l.id === lessonId) ?? LEARNING_STUDIO_LESSONS[0],
    [lessonId]
  );

  useEffect(() => {
    const saved = progressRows.find((p) => p.lessonId === activeLesson.id);
    setCompletedSteps(saved?.completedSteps ?? ['explain']);
    setCheckResult(saved?.checkPassed ? 'correct' : null);
    setSelectedOpt('');
    setSaveNotice(null);
  }, [activeLesson.id, progressRows]);

  const toggleStep = (step: string) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
  };

  const handlePersist = async (passedOverride?: boolean, stepsOverride?: string[]) => {
    const stepsToSave = stepsOverride ?? completedSteps;
    const passed = passedOverride ?? checkResult === 'correct';
    const saved = await saveStudioProgress(userId, isSandboxMode, {
      lessonId: activeLesson.id,
      skillSlug: activeLesson.skillSlug,
      conceptSlug: activeLesson.conceptSlug,
      completedSteps: stepsToSave,
      checkPassed: passed,
    });
    setProgressRows((prev) => [saved, ...prev.filter((p) => p.lessonId !== saved.lessonId)]);
    setSaveNotice('Progress saved to your learning record.');
    window.setTimeout(() => setSaveNotice(null), 3000);
  };

  const handleCheck = async () => {
    if (!selectedOpt) return;
    const ok = selectedOpt === activeLesson.checkQuestion.correctOption;
    setCheckResult(ok ? 'correct' : 'incorrect');
    const nextSteps = [...new Set([...completedSteps, 'explain', 'demo', 'try', 'check'])];
    setCompletedSteps(nextSteps);
    await handlePersist(ok, nextSteps);
  };

  const savedCount = progressRows.filter((p) => p.checkPassed).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
            <FlaskConical className="h-3.5 w-3.5" /> Interactive Learning Studio
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Learn by Manipulating Concepts</h1>
          <p className="mt-1 text-sm text-slate-400">
            Explore real calculations, diagrams, and guided practice. Progress is saved separately for each skill.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200">
          {savedCount}/{LEARNING_STUDIO_LESSONS.length} Understanding Checks Passed
        </div>
      </div>

      {/* Skill & Lesson selectors */}
      <div className="glass-panel flex flex-wrap items-center gap-3 rounded-2xl p-4 text-xs">
        <label className="flex items-center gap-2">
          <span className="font-semibold text-slate-300">Skill:</span>
          <select
            value={selectedSkill}
            onChange={(e) => navigate(`/learning-studio/${e.target.value}`)}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 text-white"
          >
            {uniqueSkills.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2">
          <span className="font-semibold text-slate-300">Concept Lesson:</span>
          <select
            value={activeLesson.id}
            onChange={(e) => setLessonId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 text-white"
          >
            {lessonsForSkill.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              tutor.setActiveContext({
                skillSlug: activeLesson.skillSlug,
                skillName: activeLesson.skillName,
                question: null,
                mode: 'general',
                isAnswered: false,
              });
              tutor.openTutor(
                `Help me understand "${activeLesson.title}" simply with one more real-world example.`
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 font-semibold text-violet-100 hover:bg-violet-500/25"
          >
            <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
          </button>
          <button
            type="button"
            onClick={() => void handlePersist()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 font-semibold text-cyan-100 hover:bg-cyan-500/25"
          >
            <Save className="h-3.5 w-3.5" /> Save Progress
          </button>
        </div>
      </div>

      {saveNotice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-200">
          {saveNotice}
        </div>
      )}

      {/* 6-Part Lesson Layout */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {/* 1. Simple Explanation */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <BookOpen className="h-4 w-4" /> 1. Simple Explanation
            </div>
            <h2 className="mt-2 text-xl font-bold text-white">{activeLesson.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {activeLesson.simpleExplanation}
            </p>
          </div>

          {/* 2. Interactive Demonstration */}
          <div
            onClick={() => toggleStep('demo')}
            className="glass-panel rounded-2xl p-4"
          >
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">
              2. Interactive Demonstration
            </div>
            <InteractiveDiagramEngine
              diagramType={activeLesson.diagramType}
              title={activeLesson.title}
              accessibleDescription={activeLesson.accessibleDescription}
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {/* 3. Try It Yourself */}
          <div className="glass-panel rounded-2xl p-5 text-xs">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-4 w-4" /> 3. Try It Yourself
            </div>
            <p className="mt-2 leading-relaxed text-slate-200">{activeLesson.tryItPrompt}</p>
            <button
              type="button"
              onClick={() => toggleStep('try')}
              className={`mt-3 rounded-lg border px-3 py-1.5 font-semibold ${
                completedSteps.includes('try')
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-700 bg-space-950 text-slate-200'
              }`}
            >
              {completedSteps.includes('try') ? '✓ Activity Explored' : 'Mark Activity Explored'}
            </button>
          </div>

          {/* 4. Real-World Application */}
          <div className="glass-panel rounded-2xl p-5 text-xs">
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-300">
              <Compass className="h-4 w-4" /> 4. Real-World Application
            </div>
            <p className="mt-2 leading-relaxed text-slate-300">{activeLesson.realWorldApplication}</p>
          </div>

          {/* 5. Understanding Check */}
          <div className="glass-panel space-y-3 rounded-2xl border border-cyan-500/30 p-5 text-xs">
            <div className="font-bold uppercase tracking-wider text-cyan-300">
              5. Check Understanding
            </div>
            <p className="text-sm font-semibold text-white">{activeLesson.checkQuestion.prompt}</p>
            <div className="space-y-2">
              {activeLesson.checkQuestion.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedOpt(opt)}
                  className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                    selectedOpt === opt
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-slate-700 bg-space-950 text-slate-200 hover:border-cyan-400/50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!selectedOpt}
              onClick={() => void handleCheck()}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-2.5 font-bold text-white disabled:opacity-45"
            >
              Check My Answer
            </button>

            {checkResult && (
              <div
                className={`rounded-xl border p-3 ${
                  checkResult === 'correct'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {checkResult === 'correct' ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {checkResult === 'correct' ? 'Correct! Great understanding.' : 'Not quite — review below.'}
                </div>
                <p className="mt-1 leading-relaxed">{activeLesson.checkQuestion.explanation}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link
              to={`/transfer/${activeLesson.skillSlug}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 font-semibold text-cyan-100 hover:bg-cyan-500/25"
            >
              Try a New Scenario <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to={`/concept-map/${activeLesson.skillSlug}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-space-950 px-3 py-2 font-semibold text-slate-200 hover:border-violet-400"
            >
              Concept Map
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
