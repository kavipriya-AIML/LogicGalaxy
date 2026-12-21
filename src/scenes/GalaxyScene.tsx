import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { FEATURED_SKILL_PLANETS } from '../data/skillsCatalog';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { StarField } from './components/StarField';
import { CentralPlanet } from './components/CentralPlanet';
import { SkillPlanet } from './components/SkillPlanet';
import { RobotMentor3D, type RobotMood } from './components/RobotMentor3D';
import { Satellites } from './components/Satellites';
import { CameraRig } from './components/CameraRig';

interface GalaxySceneProps {
  selectedSkillSlug?: string | null;
  onSelectSkill?: (slug: string | null) => void;
  completedCounts?: Record<string, number>;
  robotMood?: RobotMood;
  heightClass?: string;
}

const ORBIT_CONFIGS = [
  { orbitRadius: 4.1, orbitSpeed: 0.22, initialAngle: 0.4 },
  { orbitRadius: 5.5, orbitSpeed: 0.17, initialAngle: 1.9 },
  { orbitRadius: 6.9, orbitSpeed: 0.13, initialAngle: 3.3 },
  { orbitRadius: 8.3, orbitSpeed: 0.1, initialAngle: 4.8 },
  { orbitRadius: 9.7, orbitSpeed: 0.08, initialAngle: 5.7 },
];

export function GalaxyScene({
  selectedSkillSlug = null,
  onSelectSkill,
  completedCounts = {},
  robotMood = 'idle',
  heightClass = 'h-[430px] sm:h-[500px]',
}: GalaxySceneProps) {
  const { reducedMotion, lowGraphics } = usePreferences();
  const [targetPos, setTargetPos] = useState<THREE.Vector3 | null>(null);

  const selectedPlanet = useMemo(
    () => FEATURED_SKILL_PLANETS.find((p) => p.slug === selectedSkillSlug) ?? null,
    [selectedSkillSlug]
  );

  const handleSelect = (slug: string, worldPos?: THREE.Vector3) => {
    if (selectedSkillSlug === slug) {
      setTargetPos(null);
      onSelectSkill?.(null);
    } else {
      if (worldPos) setTargetPos(worldPos);
      onSelectSkill?.(slug);
    }
  };

  const fallback2D = (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-space-900/90 p-6 text-center">
      <div className="mb-4 text-sm font-medium text-cyan-300">2D Galaxy Overview</div>
      <div className="flex flex-wrap justify-center gap-3">
        {FEATURED_SKILL_PLANETS.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => handleSelect(p.slug)}
            className={`rounded-xl border px-4 py-2.5 text-left transition ${
              selectedSkillSlug === p.slug
                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                : 'border-slate-700 bg-space-950/80 text-slate-200 hover:border-cyan-400/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: p.accentColor }} />
              <span className="font-semibold">{p.name}</span>
            </div>
            <div className="text-xs text-slate-400">{p.planetName}</div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-700/50 bg-space-950 ${heightClass}`}>
      <WebGLErrorBoundary fallback={fallback2D}>
        <Canvas
          dpr={lowGraphics ? 1 : [1, 1.75]}
          camera={{ position: [0, 6.2, 13.5], fov: 48 }}
          onPointerMissed={() => {
            setTargetPos(null);
            onSelectSkill?.(null);
          }}
        >
          <color attach="background" args={['#040615']} />
          <ambientLight intensity={0.65} />
          <pointLight position={[0, 4, 0]} intensity={2.2} color="#22d3ee" />
          <pointLight position={[-8, 6, -6]} intensity={1.4} color="#a855f7" />
          <directionalLight position={[6, 10, 6]} intensity={0.8} color="#f8fafc" />

          <StarField count={lowGraphics ? 320 : 900} reducedMotion={reducedMotion} />
          <CentralPlanet reducedMotion={reducedMotion} lowGraphics={lowGraphics} />
          <RobotMentor3D position={[2.6, 1.3, 1.8]} scale={0.78} mood={robotMood} reducedMotion={reducedMotion} />
          {!lowGraphics && <Satellites reducedMotion={reducedMotion} />}

          {FEATURED_SKILL_PLANETS.map((planet, idx) => {
            const cfg = ORBIT_CONFIGS[idx % ORBIT_CONFIGS.length];
            return (
              <SkillPlanet
                key={planet.slug}
                slug={planet.slug}
                name={planet.name}
                planetName={planet.planetName ?? planet.name}
                color={planet.accentColor}
                orbitRadius={cfg.orbitRadius}
                orbitSpeed={cfg.orbitSpeed}
                initialAngle={cfg.initialAngle}
                selected={selectedSkillSlug === planet.slug}
                isSupported={planet.isSupported}
                completedCount={completedCounts[planet.slug] ?? 0}
                reducedMotion={reducedMotion}
                lowGraphics={lowGraphics}
                onSelect={(slug, pos) => handleSelect(slug, pos)}
              />
            );
          })}

          <CameraRig targetPos={targetPos} reducedMotion={reducedMotion} />
          <OrbitControls
            enablePan={false}
            minDistance={6}
            maxDistance={22}
            enableDamping={!reducedMotion}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Accessible keyboard planet switcher bar */}
      <div
        className="pointer-events-auto absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/60 bg-space-950/85 px-3 py-2 backdrop-blur-md"
        aria-label="Galaxy skill planets navigation"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {FEATURED_SKILL_PLANETS.map((planet, idx) => {
            const cfg = ORBIT_CONFIGS[idx % ORBIT_CONFIGS.length];
            const active = selectedSkillSlug === planet.slug;
            return (
              <button
                key={planet.slug}
                type="button"
                onClick={() =>
                  handleSelect(
                    planet.slug,
                    new THREE.Vector3(
                      Math.cos(cfg.initialAngle) * cfg.orbitRadius,
                      0,
                      Math.sin(cfg.initialAngle) * cfg.orbitRadius
                    )
                  )
                }
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                  active
                    ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400'
                    : 'bg-space-800/70 text-slate-300 hover:bg-space-700/80 hover:text-white'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: planet.accentColor }} />
                <span>{planet.name}</span>
              </button>
            );
          })}
          {selectedSkillSlug && (
            <button
              type="button"
              onClick={() => {
                setTargetPos(null);
                onSelectSkill?.(null);
              }}
              className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:text-white"
            >
              Reset view
            </button>
          )}
        </div>
        {selectedPlanet && (
          <div className="text-xs text-slate-300">
            <span className="font-semibold text-cyan-300">{selectedPlanet.planetName}:</span>{' '}
            {selectedPlanet.isSupported ? 'Playable missions & assessment ready' : 'Coming in a future update'}
          </div>
        )}
      </div>
    </div>
  );
}
