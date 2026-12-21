import { Award, Compass, Database, FlaskConical, Repeat, Rocket, SearchCheck, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS_DATA } from '../data/achievementsData';
import type { UserAchievement } from '../types';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Rocket,
  Compass,
  Repeat,
  Database,
  FlaskConical,
  SearchCheck,
  Sparkles,
};

export function AchievementsStrip({ unlocked }: { unlocked: UserAchievement[] }) {
  const unlockedMap = new Map(unlocked.map((u) => [u.slug, u.awardedAt]));

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">Achievements</h2>
        </div>
        <span className="text-xs text-slate-400">
          {unlocked.length} / {ACHIEVEMENTS_DATA.length} unlocked
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ACHIEVEMENTS_DATA.map((badge) => {
          const awardedAt = unlockedMap.get(badge.slug);
          const Icon = ICONS[badge.icon] ?? Award;
          return (
            <div
              key={badge.slug}
              className={`rounded-xl border p-3 transition ${
                awardedAt
                  ? 'border-amber-400/50 bg-amber-500/10'
                  : 'border-slate-800 bg-space-950/50 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    awardedAt ? 'bg-amber-400/20 text-amber-300' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{badge.title}</div>
                  <div className="text-[11px] text-slate-400">
                    {awardedAt ? `Earned ${new Date(awardedAt).toLocaleDateString()}` : 'Locked'}
                  </div>
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-300">{badge.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
