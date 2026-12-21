import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { FEATURED_SKILL_PLANETS } from '../data/skillsCatalog';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

const STAGES = [
  { name: 'Profile', detail: 'Add this skill to your personal profile.' },
  { name: 'Assessment', detail: 'Complete an assessment to establish an initial skill estimate.' },
  { name: 'Mission', detail: 'Pass a coding mission to add practical evidence.' },
  { name: 'What if', detail: 'Pass a changed condition challenge to demonstrate adaptation.' },
];
const POINTS: [number, number, number][] = [[-2.7, 0, 0.35], [-0.9, 0, -0.35], [0.9, 0, 0.35], [2.7, 0, -0.35]];

function FramePath() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(1, size.height);
    camera.fov = Math.max(28, THREE.MathUtils.radToDeg(2 * Math.atan(8.1 / (2 * camera.position.length() * aspect))));
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function Milestone({ index, complete, focused, motion, onSelect }: {
  index: number; complete: boolean; focused: boolean; motion: boolean; onSelect: () => void;
}) {
  const icon = useRef<THREE.Group>(null);
  const color = complete ? '#5eead4' : focused ? '#c4b5fd' : '#617495';
  useFrame(({ clock }) => {
    if (icon.current && motion && (complete || focused)) {
      icon.current.position.y = 0.83 + Math.sin(clock.elapsedTime * 1.8 + index) * 0.06;
    }
  });
  const material = <meshStandardMaterial color={color} emissive={color} emissiveIntensity={complete ? 0.65 : 0.18} metalness={0.45} roughness={0.3} />;
  return <group position={POINTS[index]} onClick={e => { e.stopPropagation(); onSelect(); }}>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.57, 0.65, 0.18, 6]} /><meshStandardMaterial color="#365477" metalness={0.25} roughness={0.4} /></mesh>
    <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.42, 0.46, 6]} /><meshBasicMaterial color={color} side={THREE.DoubleSide} /></mesh>
    <group ref={icon} position={[0, 0.83, 0]}>
      {index === 0 && <>
        <mesh position={[0, 0.18, 0]}><sphereGeometry args={[0.17, 16, 12]} />{material}</mesh>
        <mesh position={[0, -0.14, 0]}><capsuleGeometry args={[0.22, 0.12, 4, 12]} />{material}</mesh>
      </>}
      {index === 1 && <>{[0, 1, 2].map(i => <RoundedBox key={i} args={[0.58, 0.1, 0.36]} radius={0.035} position={[0, (i - 1) * 0.17, 0]}>{material}</RoundedBox>)}</>}
      {index === 2 && <>
        <RoundedBox args={[0.48, 0.48, 0.48]} radius={0.07} rotation={[0.18, 0.35, 0]}>{material}</RoundedBox>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.39, 0.025, 8, 32]} />{material}</mesh>
      </>}
      {index === 3 && <>{[-1, 1].map(side => <mesh key={side} position={[side * 0.22, side * 0.08, 0]} rotation={[0, 0, side * 0.3]}><octahedronGeometry args={[0.24]} />{material}</mesh>)}</>}
    </group>
  </group>;
}

function EvidencePath({ milestones, focused, motion, select }: {
  milestones: boolean[]; focused: number; motion: boolean; select: (i: number) => void;
}) {
  const pulse = useRef<THREE.Mesh>(null);
  const curves = useMemo(() => POINTS.slice(0, -1).map((p, i) => {
    const a = new THREE.Vector3(p[0], 0.12, p[2]);
    const b = new THREE.Vector3(POINTS[i + 1][0], 0.12, POINTS[i + 1][2]);
    const mid = a.clone().lerp(b, 0.5); mid.y = 0.24;
    return new THREE.CatmullRomCurve3([a, mid, b]);
  }), []);
  const next = milestones.findIndex(v => !v);
  const pulsePath = next > 0 && milestones[next - 1] ? next - 1 : -1;
  useFrame(({ clock }) => {
    if (pulse.current && pulsePath >= 0) {
      pulse.current.position.copy(curves[pulsePath].getPoint(motion ? (clock.elapsedTime * 0.35) % 1 : 0.5));
    }
  });
  return <group>
    <RoundedBox args={[6.9, 0.2, 2.25]} radius={0.18} position={[0, -0.18, 0]}><meshStandardMaterial color="#28405e" metalness={0.2} roughness={0.5} /></RoundedBox>
    <mesh position={[0, -0.15, 1.12]}><boxGeometry args={[6.4, 0.025, 0.025]} /><meshBasicMaterial color="#5083a8" /></mesh>
    <gridHelper args={[6.6, 24, '#2d4c6b', '#203451']} position={[0, -0.07, 0]} scale={[1, 1, 0.31]} />
    {curves.map((curve, i) => <mesh key={i}><tubeGeometry args={[curve, 32, 0.035, 8, false]} />
      <meshStandardMaterial color={milestones[i] && milestones[i + 1] ? '#5eead4' : '#485b7a'} emissive={milestones[i] && milestones[i + 1] ? '#14b8a6' : '#101c30'} emissiveIntensity={0.8} />
    </mesh>)}
    {pulsePath >= 0 && <mesh ref={pulse}><sphereGeometry args={[0.075, 12, 12]} /><meshBasicMaterial color="#c4b5fd" /></mesh>}
    {POINTS.map((_, i) => <Milestone key={i} index={i} complete={milestones[i]} focused={focused === i} motion={motion} onSelect={() => select(i)} />)}
  </group>;
}

export function MissionControlScene({ selectedSkillSlug, onSelectSkill, milestones = [false, false, false, false], heightClass = 'h-[400px]' }: {
  selectedSkillSlug: string | null; onSelectSkill: (slug: string | null) => void; milestones?: boolean[]; heightClass?: string;
}) {
  const { reducedMotion, lowGraphics } = usePreferences();
  const [focus, setFocus] = useState(0);
  const selected = FEATURED_SKILL_PLANETS.find(p => p.slug === selectedSkillSlug);
  const completed = milestones.filter(Boolean).length;
  return <section className="overflow-hidden rounded-2xl border border-slate-700/60 bg-[#080f22]">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 px-4 py-3">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">Personal evidence map</p><h2 className="mt-1 font-bold text-white">{selected?.name ?? 'Skill'} learning path</h2></div>
      <span className="rounded-full bg-teal-400/10 px-3 py-1 text-xs font-semibold text-teal-200">{completed} of 4 milestones</span>
    </div>
    <div className={`relative ${heightClass}`}>
      <WebGLErrorBoundary fallback={<div className="grid h-full place-items-center text-sm text-slate-300">Select a milestone below to view its status.</div>}>
        <Canvas dpr={lowGraphics ? 1 : [1, 1.5]} camera={{ position: [0.6, 3.6, 9.5], fov: 28 }}>
          <FramePath />
          <color attach="background" args={['#080f22']} />
          <ambientLight intensity={2} /><directionalLight position={[3, 6, 4]} intensity={2.5} color="#cbe8ff" />
          <pointLight position={[-3, 3, -2]} color="#8b5cf6" intensity={18} />
          <EvidencePath milestones={milestones} focused={focus} motion={!reducedMotion} select={setFocus} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
    <div className="space-y-3 border-t border-slate-700/60 p-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{STAGES.map((stage, i) => <button key={stage.name} type="button" onClick={() => setFocus(i)} aria-pressed={focus === i}
        className={`rounded-lg border p-2 text-left ${focus === i ? 'border-violet-400/70 bg-violet-400/10' : 'border-slate-700'}`}>
        <span className="block text-xs font-semibold text-slate-100">{i + 1}. {stage.name}</span><span className={`text-[11px] ${milestones[i] ? 'text-teal-300' : 'text-slate-400'}`}>{milestones[i] ? 'Completed' : 'Not completed'}</span>
      </button>)}</div>
      <p className="text-xs text-slate-300">{STAGES[focus].detail}</p>
      <div className="flex flex-wrap gap-1.5 border-t border-slate-800 pt-3" aria-label="Select skill">{FEATURED_SKILL_PLANETS.map(p => <button key={p.slug} type="button" onClick={() => { onSelectSkill(p.slug); setFocus(0); }} aria-pressed={selectedSkillSlug === p.slug}
        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${selectedSkillSlug === p.slug ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200' : 'border-slate-700 text-slate-300'}`}>{p.name}</button>)}</div>
      {selected && !selected.isSupported && <p className="text-xs text-slate-400">Assessment and missions for this skill are coming later.</p>}
    </div>
  </section>;
}
