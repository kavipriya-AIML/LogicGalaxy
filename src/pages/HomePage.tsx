import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Building2,
  Briefcase,
  Calculator,
  Code2,
  Compass,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { SKILL_COVERAGE_MAP } from '../data/skillCoverage';

const SkillUniverseScene = lazy(() =>
  import('../scenes/SkillUniverseScene').then((m) => ({
    default: m.SkillUniverseScene,
  }))
);

export function HomePage() {
  const { dashboard } = useAuth();

  const firstSupportedSelected = dashboard?.userSkills.find(
    (s) => SKILL_COVERAGE_MAP[s.skillSlug]?.assessmentAvailable
  );
  const startAssessmentPath = firstSupportedSelected
    ? `/assessment/${firstSupportedSelected.skillSlug}`
    : '/assessment/communication';

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:px-6 lg:py-8">
      {/* Multi-Skill Hero Section */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-Powered Multi-Skill Assessment &amp; Simulation Platform</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Discover Your Skills.{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
                Prove Your Potential.
              </span>
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore real-world challenges, assess your abilities, build skill evidence and track
              your personal growth across technical, communication, aptitude, reasoning, teamwork,
              and leadership tracks.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            <a
              href="#skill-regions"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-space-900/80 px-4 py-3 text-sm font-semibold text-slate-100 hover:border-cyan-400/60"
            >
              <Compass className="h-4 w-4 text-cyan-300" />
              <span>Explore Skills</span>
            </a>

            <Link
              to={startAssessmentPath}
              className="glow-cyan inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <span>Start Skill Assessment</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/my-skills"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <span>My Skills ({dashboard?.userSkills.length ?? 0})</span>
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-sm font-semibold text-violet-200 hover:bg-violet-500/20"
            >
              <Building2 className="h-4 w-4" />
              <span>Open My Dashboard</span>
            </Link>
          </div>
        </div>

        {/* General 3D Skill Universe */}
        <Suspense
          fallback={
            <div className="flex h-[420px] items-center justify-center rounded-3xl border border-slate-800 bg-[#050b1c] text-sm text-cyan-200">
              Loading 3D Skill Universe...
            </div>
          }
        >
          <SkillUniverseScene />
        </Suspense>
      </section>

      {/* Skill Domain Overview Cards */}
      <section id="skill-regions" className="space-y-6 scroll-mt-24">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Purpose-Built Labs for Every Skill Domain
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Non-technical assessments use realistic scenarios, calculations, and rubrics — never forced coding tests.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          <Link
            to="/labs/communication"
            className="glass-panel glass-panel-hover rounded-2xl p-5 transition"
          >
            <MessageSquare className="h-6 w-6 text-violet-400" />
            <h3 className="mt-3 font-bold text-white">Communication Lab</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Conversation scenarios, tone &amp; clarity rubric analysis, and presentation openings.
            </p>
          </Link>

          <Link
            to="/labs/quantitative-aptitude"
            className="glass-panel glass-panel-hover rounded-2xl p-5 transition"
          >
            <Calculator className="h-6 w-6 text-sky-400" />
            <h3 className="mt-3 font-bold text-white">Aptitude Lab</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Interactive budgeting, percentages, ratios, and data tables with deterministic checks.
            </p>
          </Link>

          <Link
            to="/labs/logical-reasoning"
            className="glass-panel glass-panel-hover rounded-2xl p-5 transition"
          >
            <Brain className="h-6 w-6 text-indigo-400" />
            <h3 className="mt-3 font-bold text-white">Logic Lab</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Constraint ordering puzzles, deductions, and live rule-satisfaction checks.
            </p>
          </Link>

          <Link
            to="/labs/teamwork"
            className="glass-panel glass-panel-hover rounded-2xl p-5 transition"
          >
            <Users className="h-6 w-6 text-emerald-400" />
            <h3 className="mt-3 font-bold text-white">Teamwork &amp; Leadership</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Collaboration dilemmas, resource allocation sliders, and trade-off feedback.
            </p>
          </Link>

          <Link
            to="/missions"
            className="glass-panel glass-panel-hover rounded-2xl p-5 transition"
          >
            <Code2 className="h-6 w-6 text-cyan-400" />
            <h3 className="mt-3 font-bold text-white">Technical &amp; Coding Labs</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Python Robot Lab, read-only SQL missions, JavaScript, Java, and 3D trace playback.
            </p>
          </Link>
        </div>
      </section>

      {/* Platform Journey & Trust */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-cyan-300">
            <Briefcase className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-widest">
              How LogicGalaxy Measures Growth
            </span>
          </div>
          <Link
            to="/evidence"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white"
          >
            <ShieldCheck className="h-4 w-4" /> View Skill Evidence Passport →
          </Link>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-4">
          {[
            [
              '1. Select Your Skills',
              'Choose from 14 categories and 110+ skills. Selected skills stay labeled self-reported until proven.',
            ],
            [
              '2. 5-Question Scenario Check',
              'Start with realistic scenarios progressing from basic understanding to practical application.',
            ],
            [
              '3. Practice in Skill Labs',
              'Use domain-matched simulations, adaptive follow-ups, What If experiments, and Mistake Detective.',
            ],
            [
              '4. Grow Your Skill City',
              'Every building tier in your personal dashboard unlocks strictly from saved, verified evidence.',
            ],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-2xl border border-slate-800 bg-space-950/60 p-4">
              <div className="font-bold text-white">{title}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
