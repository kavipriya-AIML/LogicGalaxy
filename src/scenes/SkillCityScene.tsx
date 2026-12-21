import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, Clock, Crosshair, Lock, RotateCw } from 'lucide-react';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { CityDistricts, type CityDistrictData } from './components/CityDistricts';

interface SkillCitySceneProps {
  districts: CityDistrictData[];
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
  heightClass?: string;
}

function getStructureUnlocks(district: CityDistrictData) {
  if (!district.isSupported) {
    return [{ name: 'Planned Sector Slab', unlocked: false, note: 'Coming soon' }];
  }
  const stage =
    district.stage ??
    (district.completedMissions >= 3
      ? 4
      : district.completedMissions >= 1
      ? 3
      : district.hasCompletedAssessment
      ? 2
      : 1);
  return [
    { name: 'Stage 1 · Base Slab', unlocked: stage >= 1, note: 'Selected skill' },
    { name: 'Stage 2 · Core Pavilion', unlocked: stage >= 2, note: '5Q assessment done' },
    { name: 'Stage 3 · Practice Annex', unlocked: stage >= 3, note: 'Lab/mission evidence' },
    { name: 'Stage 4 · Landmark Spire', unlocked: stage >= 4, note: 'Strong performance' },
  ];
}

export function SkillCityScene({
  districts,
  selectedSlug,
  onSelectSlug,
  heightClass = 'h-[340px] sm:h-[420px]',
}: SkillCitySceneProps) {
  const { reducedMotion, lowGraphics } = usePreferences();
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const userInteractingRef = useRef(false);
  const selected = districts.find((d) => d.slug === selectedSlug) ?? districts[0] ?? null;

  if (districts.length === 0) {
    return (
      <section className="glass-panel rounded-3xl p-8 text-center">
        <Building2 className="mx-auto h-10 w-10 text-cyan-400" />
        <h2 className="mt-3 text-lg font-bold text-white">Your Personal Skill City Is Waiting</h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
          Select at least one skill to generate its architectural district. LogicGalaxy never fills
          your city with skills you did not choose or fake progress.
        </p>
        <Link
          to="/onboarding"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-xs font-bold text-white"
        >
          Choose My Skills <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    );
  }

  const handleResetOverview = () => {
    onSelectSlug(null);
    setCameraResetKey((k) => k + 1);
  };
  const totalUnlockedBuildings = districts
    .filter((d) => d.isSupported)
    .reduce((acc, d) => acc + Math.min(4, d.completedMissions), 0);

  const fallback2D = (
    <div className="flex h-full flex-col justify-center gap-3 bg-[#050b1c] p-5">
      <div className="text-center text-xs font-semibold uppercase tracking-widest text-cyan-300">
        3D Skill City · 2D District Grid
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {districts.map((d) => (
          <button
            key={d.slug}
            type="button"
            onClick={() => onSelectSlug(d.slug)}
            className={`rounded-xl border p-3 text-left transition ${
              selected?.slug === d.slug
                ? 'border-cyan-400 bg-cyan-500/15'
                : 'border-slate-700 bg-space-950/80'
            }`}
          >
            <div className="text-sm font-bold text-white">{d.name}</div>
            <div className="text-[11px] text-slate-400">{d.districtName}</div>
            <div className="mt-1 text-[10px] font-semibold text-cyan-300">
              {d.status === 'unsupported'
                ? 'Coming Soon'
                : `${d.completedMissions}/${d.totalPlayableMissions} missions`}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section
      aria-label="3D Skill City student progress overview"
      className="overflow-hidden rounded-3xl border border-slate-700/60 bg-[#060d20]/95 shadow-2xl"
    >
      {/* Header & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#081128] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/35 bg-violet-500/10 text-violet-300">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
              Personal 3D Skill City
            </p>
            <h2 className="text-sm font-bold text-white">
              Click any district to inspect level, unlocked structures &amp; next step
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400" /> Active
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-400/60" /> Unassessed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-500" /> Coming Soon
          </span>
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-semibold text-cyan-200">
            {totalUnlockedBuildings} tower tier(s) unlocked
          </span>
        </div>
      </div>

      {/* Main Split: 3D City + District Inspector */}
      <div className="grid lg:grid-cols-12">
        <div className={`relative border-b border-slate-800/80 lg:col-span-8 lg:border-b-0 lg:border-r ${heightClass}`}>
          {viewMode === '2d' || lowGraphics ? (
            fallback2D
          ) : (
            <WebGLErrorBoundary fallback={fallback2D}>
              <Canvas
                dpr={lowGraphics ? 1 : [1, 1.75]}
                camera={{ position: [0, 9.2, 15], fov: 42 }}
              >
                <CityDistricts
                  districts={districts}
                  selectedSlug={selectedSlug}
                  resetKey={cameraResetKey}
                  userInteracting={userInteractingRef}
                  onSelect={onSelectSlug}
                  reducedMotion={reducedMotion}
                />
                <OrbitControls
                  makeDefault
                  autoRotate={autoRotate && !reducedMotion}
                  autoRotateSpeed={0.9}
                  enablePan={false}
                  minDistance={6}
                  maxDistance={24}
                  maxPolarAngle={Math.PI / 2.25}
                  minPolarAngle={0.35}
                  enableDamping={!reducedMotion}
                  onStart={() => {
                    userInteractingRef.current = true;
                  }}
                />
              </Canvas>
            </WebGLErrorBoundary>
          )}

          <div className="absolute right-3 top-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur ${
                autoRotate
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                  : 'border-slate-700/80 bg-[#050c1f]/88 text-slate-200 hover:border-cyan-400/60'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>{autoRotate ? 'Stop Orbit' : 'Rotate City'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode(viewMode === '2d' ? '3d' : '2d')}
              className="rounded-lg border border-slate-700/80 bg-[#050c1f]/88 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur hover:border-cyan-400/60"
            >
              {viewMode === '2d' ? '3D View' : '2D View'}
            </button>
            <button
              type="button"
              onClick={handleResetOverview}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#050c1f]/88 px-3 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur hover:border-cyan-400/60"
            >
              <Crosshair className="h-3.5 w-3.5 text-cyan-300" />
              <span>Reset Overview</span>
            </button>
          </div>

          <div className="pointer-events-none absolute bottom-3 left-3 hidden rounded-md border border-slate-800 bg-[#050c1f]/80 px-2.5 py-1 text-[10px] text-slate-400 sm:block">
            Click a building to inspect · Drag to orbit
          </div>
        </div>

        {/* District Inspector */}
        {selected && (
          <aside className="flex flex-col justify-between gap-4 bg-[#070e22] p-5 lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          selected.status === 'unsupported' ? '#64748b' : selected.accentColor,
                      }}
                    />
                    <h3 className="text-lg font-extrabold text-white">{selected.name}</h3>
                  </div>
                  <p className="text-xs text-slate-400">{selected.districtName}</p>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    selected.status === 'active'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : selected.status === 'unassessed'
                      ? 'bg-sky-500/20 text-sky-200'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {selected.status === 'active'
                    ? 'Active'
                    : selected.status === 'unassessed'
                    ? 'Unassessed'
                    : 'Coming Soon'}
                </span>
              </div>

              {/* Honest Progress Stats */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-800 bg-[#040917] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    Estimated Level
                  </div>
                  <div className="mt-1 text-xs font-bold text-cyan-200">
                    {selected.isSupported ? selected.estimatedLevel : 'Not Assessed Yet'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#040917] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    Missions Done
                  </div>
                  <div className="mt-1 text-xs font-bold text-white">
                    {selected.isSupported
                      ? `${selected.completedMissions} / ${selected.totalPlayableMissions}`
                      : '0 (Planned)'}
                  </div>
                </div>
              </div>

              {/* Unlocked Structures */}
              <div>
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  City Structures (Real Progress Only)
                </div>
                <ul className="space-y-1.5">
                  {getStructureUnlocks(selected).map((st) => (
                    <li
                      key={st.name}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs ${
                        st.unlocked
                          ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-100'
                          : 'border-slate-800/80 bg-[#040917] text-slate-500'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {st.unlocked ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-slate-600" />
                        )}
                        {st.name}
                      </span>
                      <span className="text-[10px]">{st.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Next Recommended Action */}
            <div className="rounded-xl border border-slate-800 bg-[#040917] p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                Next Recommended Activity
              </div>
              <p className="mt-1 text-xs text-slate-300">{selected.nextRecommendation.detail}</p>
              {selected.nextRecommendation.to ? (
                <Link
                  to={selected.nextRecommendation.to}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-3 py-2 text-xs font-bold text-white hover:brightness-110"
                >
                  <span>{selected.nextRecommendation.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <div className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 py-2 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  <span>{selected.nextRecommendation.label}</span>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Keyboard District Switcher */}
      <div
        className="flex flex-wrap items-center gap-2 border-t border-slate-800 bg-[#060c1d] px-4 py-2.5"
        aria-label="Select Skill City district"
      >
        <button
          type="button"
          onClick={() => onSelectSlug(null)}
          aria-pressed={selectedSlug === null}
          className="rounded-lg border border-slate-600 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          City overview
        </button>
        {districts.map((d) => {
          const active = selectedSlug === d.slug;
          return (
            <button
              key={d.slug}
              type="button"
              onClick={() => onSelectSlug(d.slug)}
              aria-pressed={active}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                active
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                  : 'border-slate-700/80 bg-space-950/70 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: d.status === 'unsupported' ? '#64748b' : d.accentColor }}
              />
              <span>{d.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
