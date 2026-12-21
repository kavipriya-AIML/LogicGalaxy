import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, RoundedBox } from '@react-three/drei';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { ArrowRight, Compass, Layers, RotateCcw } from 'lucide-react';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

export interface SkillRegionDef {
  id: 'technical' | 'communication' | 'aptitude' | 'soft' | 'business';
  label: string;
  shortLabel: string;
  color: string;
  position: [number, number, number];
  cameraTarget: [number, number, number];
  summary: string;
  skills: Array<{ name: string; slug: string; supported: boolean; labRoute?: string }>;
  primaryAction: { label: string; to: string };
}

export const SKILL_REGIONS: SkillRegionDef[] = [
  {
    id: 'technical',
    label: 'Technical Skills',
    shortLabel: 'Technical',
    color: '#22d3ee',
    position: [-3.9, 0, -1.6],
    cameraTarget: [-1.8, 0.7, -0.7],
    summary: 'Software engineering, data systems, debugging, and applied machine intelligence.',
    skills: [
      { name: 'Python', slug: 'python', supported: true, labRoute: '/robot-lab' },
      { name: 'SQL', slug: 'sql', supported: true, labRoute: '/missions?skill=sql' },
      { name: 'JavaScript', slug: 'javascript', supported: true, labRoute: '/missions?skill=javascript' },
      { name: 'Java', slug: 'java', supported: true, labRoute: '/missions?skill=java' },
      { name: 'Artificial Intelligence', slug: 'artificial-intelligence', supported: false },
      { name: 'Machine Learning', slug: 'machine-learning', supported: false },
    ],
    primaryAction: { label: 'Start Python Assessment', to: '/assessment/python' },
  },
  {
    id: 'communication',
    label: 'Communication Skills',
    shortLabel: 'Communication',
    color: '#a78bfa',
    position: [3.9, 0, -1.6],
    cameraTarget: [1.8, 0.7, -0.7],
    summary: 'Clarity, tone awareness, active listening, and structuring ideas for any audience.',
    skills: [
      { name: 'Communication', slug: 'communication', supported: true, labRoute: '/labs/communication' },
      { name: 'Verbal Communication', slug: 'verbal-communication', supported: false },
      { name: 'Written Communication', slug: 'written-communication', supported: false },
      { name: 'Presentation Skills', slug: 'presentation-skills', supported: false },
      { name: 'Active Listening', slug: 'active-listening', supported: false },
    ],
    primaryAction: { label: 'Open Communication Lab', to: '/labs/communication' },
  },
  {
    id: 'aptitude',
    label: 'Aptitude Skills',
    shortLabel: 'Aptitude',
    color: '#38bdf8',
    position: [-2.6, 0, 3.1],
    cameraTarget: [-1.1, 0.7, 1.4],
    summary: 'Quantitative problem solving, ratios, percentages, deduction, and data interpretation.',
    skills: [
      { name: 'Quantitative Aptitude', slug: 'quantitative-aptitude', supported: true, labRoute: '/labs/quantitative-aptitude' },
      { name: 'Logical Reasoning', slug: 'logical-reasoning', supported: true, labRoute: '/labs/logical-reasoning' },
      { name: 'Numerical Reasoning', slug: 'numerical-reasoning', supported: false },
      { name: 'Data Interpretation', slug: 'data-interpretation', supported: false },
    ],
    primaryAction: { label: 'Open Aptitude Lab', to: '/labs/quantitative-aptitude' },
  },
  {
    id: 'soft',
    label: 'Soft Skills',
    shortLabel: 'Soft Skills',
    color: '#34d399',
    position: [2.6, 0, 3.1],
    cameraTarget: [1.1, 0.7, 1.4],
    summary: 'Collaboration, leadership judgment, structured problem solving, and prioritization.',
    skills: [
      { name: 'Teamwork', slug: 'teamwork', supported: true, labRoute: '/labs/teamwork' },
      { name: 'Leadership', slug: 'leadership', supported: true, labRoute: '/labs/leadership' },
      { name: 'Problem Solving', slug: 'problem-solving', supported: true, labRoute: '/assessment/problem-solving' },
      { name: 'Time Management', slug: 'time-management', supported: false },
    ],
    primaryAction: { label: 'Open Teamwork Lab', to: '/labs/teamwork' },
  },
  {
    id: 'business',
    label: 'Business Skills',
    shortLabel: 'Business',
    color: '#fbbf24',
    position: [0, 0, -4.1],
    cameraTarget: [0, 0.8, -1.9],
    summary: 'Evidence-driven decision making, project planning, and interpreting performance trends.',
    skills: [
      { name: 'Decision Making', slug: 'decision-making', supported: false },
      { name: 'Project Management', slug: 'project-management', supported: false },
      { name: 'Business Analytics', slug: 'business-analytics', supported: false },
    ],
    primaryAction: { label: 'Try Business What-If Lab', to: '/what-if?domain=business' },
  },
];

function CentralLearningHub({ reducedMotion }: { reducedMotion: boolean }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    if (reducedMotion) return;
    if (ringRef.current) ringRef.current.rotation.z += dt * 0.16;
    if (innerRef.current) innerRef.current.rotation.y -= dt * 0.25;
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Base Architectural Plaza */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[1.65, 1.85, 0.16, 12]} />
        <meshStandardMaterial color="#0f1d38" metalness={0.62} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[1.15, 1.32, 0.12, 8]} />
        <meshStandardMaterial color="#172c50" metalness={0.68} roughness={0.28} />
      </mesh>
      {/* Core Atrium Columns */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.78, 0.76, Math.sin(a) * 0.78]}>
            <boxGeometry args={[0.14, 1.12, 0.14]} />
            <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.25} />
          </mesh>
        );
      })}
      {/* Crown Roof Disc */}
      <mesh position={[0, 1.36, 0]}>
        <cylinderGeometry args={[0.92, 0.85, 0.1, 8]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Subtle rotating horizon compass ring */}
      <mesh ref={ringRef} position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.52, 0.02, 8, 48]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.85} />
      </mesh>
      {/* Central geometric emblem */}
      <mesh ref={innerRef} position={[0, 0.85, 0]}>
        <octahedronGeometry args={[0.34]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          emissive="#6366f1"
          emissiveIntensity={0.55}
          roughness={0.18}
          metalness={0.65}
          clearcoat={0.9}
        />
      </mesh>
      <Html position={[0, 1.85, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full border border-cyan-400/50 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200 shadow-lg">
          LogicGalaxy Hub
        </div>
      </Html>
    </group>
  );
}

function PathwayPulse({
  from,
  to,
  color,
  offset,
  reducedMotion,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  offset: number;
  reducedMotion: boolean;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const { start, end, mid, length, angle } = useMemo(() => {
    const s = new THREE.Vector3(...from);
    const e = new THREE.Vector3(...to);
    const m = s.clone().lerp(e, 0.5);
    const len = s.distanceTo(e);
    const ang = Math.atan2(e.x - s.x, e.z - s.z);
    return { start: s, end: e, mid: m, length: len, angle: ang };
  }, [from, to]);

  useFrame(({ clock }) => {
    if (!pulseRef.current || reducedMotion) return;
    const t = (clock.getElapsedTime() * 0.28 + offset) % 1;
    pulseRef.current.position.lerpVectors(start, end, t);
    pulseRef.current.position.y = 0.22;
  });

  return (
    <group>
      {/* Architectural pathway beam */}
      <mesh position={[mid.x, 0.12, mid.z]} rotation={[0, angle, 0]}>
        <boxGeometry args={[0.16, 0.04, length]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[mid.x, 0.145, mid.z]} rotation={[0, angle, 0]}>
        <boxGeometry args={[0.04, 0.02, length * 0.92]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} />
      </mesh>
      {/* Small moving activity signal */}
      <mesh ref={pulseRef} position={[mid.x, 0.22, mid.z]}>
        <boxGeometry args={[0.11, 0.08, 0.22]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

function RegionArchitecture({
  region,
  selected,
  onSelect,
  reducedMotion,
}: {
  region: SkillRegionDef;
  selected: boolean;
  onSelect: () => void;
  reducedMotion: boolean;
}) {
  const accentRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (accentRef.current && !reducedMotion) {
      accentRef.current.position.y = 1.48 + Math.sin(clock.getElapsedTime() * 1.4) * 0.06;
    }
  });

  return (
    <group
      position={region.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Base Platform */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[1.25, 1.38, 0.16, 6]} />
        <meshStandardMaterial color={selected ? '#183056' : '#0f1c33'} metalness={0.58} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.165, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.18, 6]} />
        <meshBasicMaterial
          color={region.color}
          transparent
          opacity={selected ? 0.95 : 0.48}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Distinct Architecture per Region */}
      {region.id === 'technical' && (
        <group>
          {/* Stepped modular compute towers */}
          <RoundedBox args={[0.48, 1.28, 0.48]} radius={0.04} position={[-0.28, 0.8, -0.1]}>
            <meshStandardMaterial color="#163554" metalness={0.72} roughness={0.28} />
          </RoundedBox>
          <RoundedBox args={[0.42, 0.9, 0.42]} radius={0.04} position={[0.32, 0.61, 0.2]}>
            <meshStandardMaterial color="#1b3f63" metalness={0.7} roughness={0.3} />
          </RoundedBox>
          <mesh position={[-0.28, 1.12, 0.15]}>
            <boxGeometry args={[0.34, 0.08, 0.04]} />
            <meshStandardMaterial color={region.color} emissive={region.color} emissiveIntensity={1.2} />
          </mesh>
        </group>
      )}

      {region.id === 'communication' && (
        <group>
          {/* Acoustic amphitheater arches */}
          {[0.45, 0.72, 0.96].map((r, i) => (
            <mesh key={r} position={[0, 0.2 + i * 0.04, -0.15 + i * 0.18]} rotation={[0, 0, 0]}>
              <torusGeometry args={[r * 0.72, 0.045, 8, 24, Math.PI]} />
              <meshStandardMaterial
                color={region.color}
                emissive={region.color}
                emissiveIntensity={0.45 + i * 0.2}
                metalness={0.5}
                roughness={0.3}
              />
            </mesh>
          ))}
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.22, 0.28, 0.4, 16]} />
            <meshStandardMaterial color="#271c47" metalness={0.62} roughness={0.32} />
          </mesh>
        </group>
      )}

      {region.id === 'aptitude' && (
        <group>
          {/* Precision geometric prism monoliths */}
          {[-0.38, 0, 0.38].map((x, i) => (
            <mesh key={x} position={[x, 0.48 + i * 0.18, 0]}>
              <cylinderGeometry args={[0.16, 0.2, 0.65 + i * 0.36, 3]} />
              <meshStandardMaterial color="#143252" metalness={0.75} roughness={0.22} />
            </mesh>
          ))}
          <mesh ref={accentRef} position={[0, 1.48, 0]}>
            <octahedronGeometry args={[0.14]} />
            <meshStandardMaterial color={region.color} emissive={region.color} emissiveIntensity={1.2} />
          </mesh>
        </group>
      )}

      {region.id === 'soft' && (
        <group>
          {/* Interlocking collaborative pavilion */}
          {[-0.38, 0.38].map((x) => (
            <mesh key={x} position={[x, 0.56, 0]}>
              <cylinderGeometry args={[0.18, 0.22, 0.8, 12]} />
              <meshStandardMaterial color="#123a35" metalness={0.6} roughness={0.32} />
            </mesh>
          ))}
          <RoundedBox args={[1.05, 0.16, 0.42]} radius={0.04} position={[0, 0.96, 0]}>
            <meshStandardMaterial color="#1c5c52" metalness={0.65} roughness={0.28} />
          </RoundedBox>
          <mesh position={[0, 1.07, 0]}>
            <boxGeometry args={[0.78, 0.04, 0.14]} />
            <meshStandardMaterial color={region.color} emissive={region.color} emissiveIntensity={1.1} />
          </mesh>
        </group>
      )}

      {region.id === 'business' && (
        <group>
          {/* Ascending analytics skyline bars */}
          {[
            [-0.42, 0.55],
            [-0.14, 0.85],
            [0.14, 1.15],
            [0.42, 1.42],
          ].map(([x, h], idx) => (
            <RoundedBox key={idx} args={[0.2, h, 0.26]} radius={0.03} position={[x, 0.16 + h / 2, 0]}>
              <meshStandardMaterial
                color={idx === 3 ? '#785212' : '#2a2a3f'}
                metalness={0.68}
                roughness={0.28}
                emissive={idx === 3 ? region.color : '#000000'}
                emissiveIntensity={idx === 3 ? 0.35 : 0}
              />
            </RoundedBox>
          ))}
        </group>
      )}

      <Html position={[0, 1.88, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
        <div
          className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow-md transition ${
            selected
              ? 'border-white bg-slate-900/95 text-white'
              : 'border-slate-700/80 bg-slate-950/85 text-slate-200'
          }`}
        >
          {region.shortLabel}
        </div>
      </Html>
    </group>
  );
}

function CameraController({
  targetRegion,
  resetSignal,
  reducedMotion,
}: {
  targetRegion: SkillRegionDef | null;
  resetSignal: number;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 6.2, 10.6));
  const desiredLook = useRef(new THREE.Vector3(0, 0.3, -0.3));
  const isAnimating = useRef(false);

  useEffect(() => {
    if (targetRegion) {
      desiredPos.current.set(
        targetRegion.position[0] * 1.15,
        3.9,
        targetRegion.position[2] + 5.2
      );
      desiredLook.current.set(...targetRegion.cameraTarget);
    } else {
      desiredPos.current.set(0, 6.2, 10.6);
      desiredLook.current.set(0, 0.3, -0.3);
    }
    isAnimating.current = true;
    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      camera.lookAt(desiredLook.current);
      isAnimating.current = false;
    }
  }, [targetRegion, resetSignal, reducedMotion, camera]);

  useFrame((_, dt) => {
    if (!isAnimating.current) return;
    const step = Math.min(1, dt * 3.5);
    camera.position.lerp(desiredPos.current, step);
    if (camera.position.distanceTo(desiredPos.current) < 0.08) {
      isAnimating.current = false;
    }
  });

  return null;
}

export function SkillUniverseScene() {
  const { reducedMotion, lowGraphics } = usePreferences();
  const [selectedId, setSelectedId] = useState<SkillRegionDef['id']>('technical');
  const [resetSignal, setResetSignal] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const selectedRegion = useMemo(
    () => SKILL_REGIONS.find((r) => r.id === selectedId) ?? SKILL_REGIONS[0],
    [selectedId]
  );

  const show2D = viewMode === '2d' || lowGraphics;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#050b1c] shadow-2xl">
      {/* Top bar controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-space-950/90 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-cyan-200">
          <Compass className="h-4 w-4 text-cyan-400" />
          <span className="font-semibold">Interactive 3D Skill Universe</span>
          <span className="hidden text-slate-400 sm:inline">
            · Click or select a region to preview skills
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" /> Reset View
          </button>
          <button
            type="button"
            onClick={() => setViewMode(show2D ? '3d' : '2d')}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
          >
            <Layers className="h-3 w-3" /> {show2D ? 'Try 3D View' : '2D Overview'}
          </button>
        </div>
      </div>

      {/* Keyboard accessible region tabs */}
      <div
        className="flex flex-wrap gap-1.5 border-b border-slate-800/70 bg-space-950/60 px-4 py-2"
        role="tablist"
        aria-label="Skill universe regions"
      >
        {SKILL_REGIONS.map((region, idx) => {
          const active = region.id === selectedId;
          return (
            <button
              key={region.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(region.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                active
                  ? 'border-cyan-400/70 bg-slate-800 text-white'
                  : 'border-slate-800 bg-space-900/70 text-slate-400 hover:text-white'
              }`}
              style={active ? { borderColor: region.color } : undefined}
            >
              <span className="mr-1.5 opacity-60">{idx + 1}.</span>
              {region.label}
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3">
        {/* Main 3D / 2D Canvas */}
        <div className="relative h-[360px] sm:h-[420px] lg:col-span-2">
          {show2D ? (
            <div className="flex h-full flex-col justify-center gap-4 bg-gradient-to-br from-[#050b1c] via-[#0b1530] to-[#0a1026] p-6">
              <div className="text-center text-xs font-semibold uppercase tracking-widest text-cyan-300">
                Accessible 2D Skill Universe Map {lowGraphics ? '(Low Graphics Mode Active)' : ''}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SKILL_REGIONS.map((region) => (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setSelectedId(region.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selectedId === region.id
                        ? 'bg-slate-800/90 text-white shadow-lg'
                        : 'border-slate-800 bg-space-950/70 text-slate-300 hover:border-slate-600'
                    }`}
                    style={selectedId === region.id ? { borderColor: region.color } : undefined}
                  >
                    <div
                      className="mb-1 h-1.5 w-8 rounded-full"
                      style={{ backgroundColor: region.color }}
                    />
                    <div className="text-sm font-bold text-white">{region.label}</div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {region.skills.length} featured skills
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <WebGLErrorBoundary
              fallback={
                <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-slate-300">
                  <p>WebGL 3D view is unavailable on this device.</p>
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className="rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200"
                  >
                    Switch to 2D Skill Map
                  </button>
                </div>
              }
            >
              <Canvas
                camera={{ position: [0, 6.2, 10.6], fov: 44 }}
                dpr={[1, 1.5]}
                gl={{ antialias: true, powerPreference: 'default' }}
              >
                <color attach="background" args={['#050b1c']} />
                <fog attach="fog" args={['#050b1c', 12, 26]} />
                <ambientLight intensity={0.65} />
                <hemisphereLight args={['#7dd3fc', '#0f172a', 0.6]} />
                <directionalLight position={[6, 10, 6]} intensity={1.3} color="#e0f2fe" />
                <directionalLight position={[-6, 5, -4]} intensity={0.5} color="#a78bfa" />

                {/* Subtle architectural floor grid */}
                <gridHelper args={[24, 24, '#172554', '#0f172a']} position={[0, 0, 0]} />

                <CentralLearningHub reducedMotion={reducedMotion} />

                {SKILL_REGIONS.map((region, idx) => (
                  <group key={region.id}>
                    <PathwayPulse
                      from={[0, 0.14, 0]}
                      to={[region.position[0], 0.14, region.position[2]]}
                      color={region.color}
                      offset={idx * 0.21}
                      reducedMotion={reducedMotion}
                    />
                    <RegionArchitecture
                      region={region}
                      selected={selectedId === region.id}
                      onSelect={() => setSelectedId(region.id)}
                      reducedMotion={reducedMotion}
                    />
                  </group>
                ))}

                <CameraController
                  targetRegion={selectedRegion}
                  resetSignal={resetSignal}
                  reducedMotion={reducedMotion}
                />
                <OrbitControls
                  enablePan={false}
                  minDistance={5.5}
                  maxDistance={15}
                  maxPolarAngle={Math.PI / 2.25}
                />
              </Canvas>
            </WebGLErrorBoundary>
          )}
        </div>

        {/* Region Skill Preview Panel */}
        <div className="flex flex-col justify-between border-t border-slate-800/80 bg-space-950/85 p-5 lg:border-l lg:border-t-0">
          <div className="space-y-4">
            <div>
              <div
                className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950"
                style={{ backgroundColor: selectedRegion.color }}
              >
                Selected Region
              </div>
              <h3 className="mt-2 text-xl font-bold text-white">{selectedRegion.label}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {selectedRegion.summary}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Skills in this Region
              </div>
              {selectedRegion.skills.map((skill) => (
                <div
                  key={skill.slug}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-space-900/70 px-3 py-2 text-xs"
                >
                  <span className="font-medium text-slate-100">{skill.name}</span>
                  {skill.supported ? (
                    <Link
                      to={`/assessment/${skill.slug}`}
                      className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300 hover:bg-cyan-500/25"
                    >
                      Ready · Assess
                    </Link>
                  ) : (
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                      Coming Soon
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <Link
              to={selectedRegion.primaryAction.to}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
            >
              <span>{selectedRegion.primaryAction.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/labs"
              className="text-center text-[11px] font-medium text-slate-400 hover:text-cyan-300"
            >
              Explore all Skill Simulation Labs →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
