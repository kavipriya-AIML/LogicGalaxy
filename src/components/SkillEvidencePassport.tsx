import { Link } from 'react-router-dom';
import { Award, CheckCircle2, FileText, ShieldCheck, TrendingUp } from 'lucide-react';
import { MISSIONS_DATA } from '../data/missionsData';
import { ROBOT_MISSIONS } from '../data/robotMissionsData';
import { BUG_CHALLENGES } from '../data/bugDetectiveData';
import type { MissionAttempt, UserCourse, UserSkill } from '../types';

interface SkillEvidencePassportProps {
  attempts: MissionAttempt[];
  userSkills: UserSkill[];
  userCourses: UserCourse[];
}

function passAttemptSummary(list?: MissionAttempt[]): string {
  const pass = list?.find((a) => a.passed);
  if (!pass) return 'Passed';
  if (pass.output && pass.output.length <= 48) return pass.output;
  return 'Passed verified checks';
}

export function SkillEvidencePassport({
  attempts,
  userSkills,
  userCourses,
}: SkillEvidencePassportProps) {
  const byMission = new Map<string, MissionAttempt[]>();
  for (const a of attempts) {
    const arr = byMission.get(a.missionId) ?? [];
    arr.push(a);
    byMission.set(a.missionId, arr);
  }

  const getTitle = (missionId: string) =>
    ROBOT_MISSIONS.find((m) => m.id === missionId)?.title ??
    MISSIONS_DATA.find((m) => m.id === missionId)?.title ??
    BUG_CHALLENGES.find((b) => b.id === missionId)?.title ??
    missionId;

  const cards = [...byMission.entries()]
    .filter(([, list]) => list.some((a) => a.passed))
    .map(([missionId, list]) => {
      const sorted = [...list].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const first = sorted[0];
      const passAttempt = sorted.find((a) => a.passed)!;
      const improved = !first.passed && passAttempt.passed;
      return {
        missionId,
        title: getTitle(missionId),
        skillSlug: passAttempt.skillSlug,
        conceptSlug: passAttempt.conceptSlug,
        completedAt: passAttempt.createdAt,
        attemptCount: list.length,
        hintsUsed: passAttempt.hintsUsed,
        improved,
        whatIfDone: list.some((a) => a.passed && a.isWhatIf),
      };
    });

  return (
    <section className="glass-panel space-y-5 rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-cyan-300">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-lg font-extrabold text-white">Skill Evidence Passport</h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Practice evidence across coding tests, written rubrics, numerical calculations, and reasoning labs — not an accredited certification.
          </p>
        </div>

        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Manage Private / Shareable Reports</span>
        </Link>
      </div>

      {/* Demonstrated Evidence Cards */}
      <div>
        <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          Demonstrated Evidence ({cards.length})
        </div>
        {cards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-space-950/60 p-5 text-center text-xs text-slate-400">
            Complete a Robot Lab, Python, SQL, or Bug Detective mission to mint your first verified evidence card.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => (
              <div
                key={c.missionId}
                className="rounded-2xl border border-emerald-500/35 bg-[#071521] p-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                    {c.skillSlug} · Passed
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(c.completedAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="mt-2 font-bold text-white">{c.title}</h3>
                <div className="mt-2 space-y-1 text-[11px] text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="capitalize">Concept: {c.conceptSlug.replace(/-/g, ' ')}</span>
                  </div>
                  <div>
                    Result: <strong className="text-emerald-200">{passAttemptSummary(byMission.get(c.missionId))}</strong>
                  </div>
                  <div>
                    Attempts: <strong>{c.attemptCount}</strong> · Hints used:{' '}
                    <strong>{c.hintsUsed}</strong>
                  </div>
                  {c.improved && (
                    <div className="inline-flex items-center gap-1 text-cyan-300">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>Improved from failed attempt to pass</span>
                    </div>
                  )}
                  {c.whatIfDone && (
                    <div className="text-violet-300">Includes What-If edge-case verification</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Self-Reported Separation */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-950/15 p-4 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-amber-300">
          <Award className="h-4 w-4" />
          <span>Self-Reported Profile (Separate From Verified Evidence)</span>
        </div>
        <p className="mt-1 text-slate-300">
          Self-reported skills tracked: <strong>{userSkills.length}</strong> · Self-reported courses/certifications:{' '}
          <strong>{userCourses.length}</strong>. These never count as proof of ability or unlock Skill City towers.
        </p>
      </div>
    </section>
  );
}
