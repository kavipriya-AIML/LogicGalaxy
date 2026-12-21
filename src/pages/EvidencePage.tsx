import { useAuth } from '../hooks/useAuth';
import { updateSkillConfidence } from '../services/dataService';
import { SkillEvidenceMap } from '../components/SkillEvidenceMap';
import { SkillConfidenceMap } from '../components/SkillConfidenceMap';
import { AchievementsStrip } from '../components/AchievementsStrip';
import { SkillEvidencePassport } from '../components/SkillEvidencePassport';

export function EvidencePage() {
  const { user, isSandboxMode, dashboard, refreshDashboard } = useAuth();

  const handleRateConfidence = async (skillSlug: string, skillName: string, rating: number) => {
    await updateSkillConfidence({
      userId: user?.id ?? 'local-sandbox-user',
      isSandbox: isSandboxMode,
      skillSlug,
      skillName,
      rating,
    });
    await refreshDashboard();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
          Verifiable Learning Record
        </span>
        <h1 className="text-3xl font-extrabold text-white">Skill Evidence &amp; Confidence</h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect real assessment answers, mission attempts, self-reported confidence, and self-reported certifications.
        </p>
      </div>

      <SkillEvidencePassport
        attempts={dashboard?.missionAttempts ?? []}
        userSkills={dashboard?.userSkills ?? []}
        userCourses={dashboard?.userCourses ?? []}
      />

      <SkillConfidenceMap
        userSkills={dashboard?.userSkills ?? []}
        answers={dashboard?.assessmentAnswers ?? []}
        onRateConfidence={(slug, name, rating) => void handleRateConfidence(slug, name, rating)}
      />

      <SkillEvidenceMap
        skillSlug="python"
        answers={dashboard?.assessmentAnswers ?? []}
        attempts={dashboard?.missionAttempts ?? []}
      />

      <SkillEvidenceMap
        skillSlug="sql"
        answers={dashboard?.assessmentAnswers ?? []}
        attempts={dashboard?.missionAttempts ?? []}
      />

      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Courses &amp; Certifications</h2>
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
            Self-Reported Only
          </span>
        </div>
        {(dashboard?.userCourses.length ?? 0) === 0 ? (
          <p className="mt-2 text-xs text-slate-400">No self-reported courses added yet.</p>
        ) : (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {dashboard?.userCourses.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-800 bg-space-950/70 p-3 text-xs"
              >
                <div className="font-semibold text-white">{c.title}</div>
                <div className="mt-0.5 text-slate-400">
                  {c.provider || 'Provider not listed'} ·{' '}
                  <span className="text-amber-300">Self-Reported</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AchievementsStrip unlocked={dashboard?.achievements ?? []} />
    </div>
  );
}
