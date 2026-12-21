import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

const CELLS = [2, 4, 6];
const TOTALS = [2, 6, 12];
const CODE = ['total = 0', 'for cell in [2, 4, 6]:', '    total += cell'];
const X = [-1.8, 0, 1.8];

function FrameLaboratory() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(1, size.height);
    camera.fov = Math.max(28, THREE.MathUtils.radToDeg(2 * Math.atan(7.2 / (2 * camera.position.length() * aspect))));
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function Robot({ step, motion }: { step: number; motion: boolean }) {
  const body = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    if (!body.current) return;
    const target = X[Math.max(0, step)];
    body.current.position.x = motion ? THREE.MathUtils.damp(body.current.position.x, target, 5, dt) : target;
    body.current.position.y = 0.3 + (motion ? Math.sin(clock.elapsedTime * 3) * 0.035 : 0);
  });
  return <group ref={body} position={[-1.8, 0.3, 0.65]}>
    <RoundedBox args={[0.42, 0.35, 0.3]} radius={0.09} position={[0, 0.27, 0]}><meshStandardMaterial color="#b6c9e8" metalness={0.55} roughness={0.3} /></RoundedBox>
    <RoundedBox args={[0.55, 0.38, 0.36]} radius={0.1} position={[0, 0.63, 0]}><meshStandardMaterial color="#d4e5fa" metalness={0.5} roughness={0.25} /></RoundedBox>
    <RoundedBox args={[0.43, 0.2, 0.045]} radius={0.04} position={[0, 0.64, 0.19]}><meshStandardMaterial color="#102340" /></RoundedBox>
    {[-0.11, 0.11].map(x => <mesh key={x} position={[x, 0.65, 0.22]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={2} /></mesh>)}
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 0.15, 0.05, 0]}><capsuleGeometry args={[0.065, 0.13, 4, 8]} /><meshStandardMaterial color="#52698e" /></mesh>
      <mesh position={[side * 0.29, 0.28, 0]} rotation={[0, 0, side * 0.25]}><capsuleGeometry args={[0.055, 0.18, 4, 8]} /><meshStandardMaterial color="#7c97bf" /></mesh>
    </group>)}
    <mesh position={[0, 0.86, 0]}><cylinderGeometry args={[0.018, 0.018, 0.13, 8]} /><meshStandardMaterial color="#9db5d8" /></mesh>
    <mesh position={[0, 0.94, 0]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#c4b5fd" emissive="#8b5cf6" emissiveIntensity={1.5} /></mesh>
  </group>;
}

function Laboratory({ step, motion }: { step: number; motion: boolean }) {
  const rings = useRef<THREE.Group[]>([]);
  useFrame((_, dt) => {
    if (motion) rings.current.forEach((r, i) => { if (r && i <= step) r.rotation.y += dt * 0.8; });
  });
  return <group>
    <RoundedBox args={[5.9, 0.18, 2.15]} radius={0.12} position={[0, -0.16, 0]}><meshStandardMaterial color="#28466b" metalness={0.2} roughness={0.5} /></RoundedBox>
    {X.map((x, i) => <mesh key={x} position={[x, -0.14, 1.075]}><boxGeometry args={[1.35, 0.035, 0.025]} />
      <meshBasicMaterial color={i <= step ? '#5eead4' : '#42658f'} /></mesh>)}
    <gridHelper args={[5.5, 22, '#23436b', '#1b3151']} position={[0, -0.058, 0]} scale={[1, 1, 0.36]} />
    {X.map((x, i) => <group key={x} position={[x, 0, -0.32]}>
      <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.53, 0.59, 0.13, 6]} /><meshStandardMaterial color="#293e61" metalness={0.7} roughness={0.3} /></mesh>
      <group ref={el => { if (el) rings.current[i] = el; }}>
        <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.4, 0.44, 6]} /><meshBasicMaterial color={i <= step ? '#5eead4' : '#506485'} side={THREE.DoubleSide} /></mesh>
      </group>
      <mesh position={[0, 0.33, 0]}><cylinderGeometry args={[0.23, 0.23, 0.35, 12]} /><meshStandardMaterial color={i <= step ? '#2dd4bf' : '#376594'} emissive={i <= step ? '#14b8a6' : '#173558'} emissiveIntensity={i <= step ? 0.8 : 0.2} metalness={0.45} roughness={0.3} /></mesh>
      <mesh position={[0, 0.53, 0]}><cylinderGeometry args={[0.12, 0.12, 0.06, 12]} /><meshStandardMaterial color="#b5c9e5" metalness={0.7} /></mesh>
      <Html position={[0, 0.83, -0.02]} center style={{ pointerEvents: 'none' }}><span className="rounded-md border border-cyan-300/30 bg-[#101c32] px-2 py-0.5 text-xs font-bold text-cyan-200">{CELLS[i]}</span></Html>
    </group>)}
    <Robot step={step} motion={motion} />
  </group>;
}

export function OrbitalHeroScene() {
  const { reducedMotion, lowGraphics } = usePreferences();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(!reducedMotion);
  useEffect(() => { if (reducedMotion) setPlaying(false); }, [reducedMotion]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setStep(s => (s + 1) % CELLS.length), 2200);
    return () => window.clearInterval(timer);
  }, [playing]);
  return <section className="overflow-hidden rounded-3xl border border-indigo-400/25 bg-[#080f20]">
    <div className="flex items-center justify-between border-b border-slate-700/60 px-5 py-3">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">Live code demonstration</p><h2 className="mt-1 font-bold text-white">Robot energy laboratory</h2></div>
      <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">Python loop</span>
    </div>
    <div className="h-[270px] bg-[radial-gradient(ellipse_at_center,#1c3054,#080f20_75%)] sm:h-[340px]">
      <WebGLErrorBoundary fallback={<div className="grid h-full place-items-center text-sm text-slate-300">Robot reads cell {CELLS[step]} · Total {TOTALS[step]}</div>}>
        <Canvas dpr={lowGraphics ? 1 : [1, 1.5]} camera={{ position: [2.1, 2.7, 7.7], fov: 28 }}>
          <FrameLaboratory />
          <ambientLight intensity={2} /><directionalLight position={[3, 6, 4]} intensity={2.5} color="#cbe8ff" />
          <pointLight position={[-3, 2, -2]} color="#8b5cf6" intensity={16} />
          <Laboratory step={step} motion={playing && !reducedMotion} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
    <div className="space-y-3 border-t border-slate-700/60 p-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <pre className="overflow-x-auto rounded-xl bg-[#050a16] py-2 font-mono text-xs leading-6 text-slate-300">{CODE.map((line, i) => <span key={line} className={`block px-3 ${i === 2 ? 'border-l-2 border-cyan-400 bg-cyan-400/10 text-cyan-200' : ''}`}>{line}</span>)}</pre>
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-2" aria-live="off"><p className="text-[10px] uppercase tracking-wider text-slate-400">Running total</p><p className="text-2xl font-bold text-cyan-200">{TOTALS[step]}</p><p className="text-xs text-slate-400">Cell {step + 1} of 3</p></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-300">Add {CELLS[step]} to the running total.</p>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setPlaying(p => !p)} className="rounded-lg border border-slate-700 p-2 text-cyan-200" aria-label={playing ? 'Pause demonstration' : 'Play demonstration'}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>
          <button type="button" onClick={() => { setPlaying(false); setStep(s => (s + 1) % 3); }} className="rounded-lg border border-slate-700 p-2 text-cyan-200" aria-label="Next step"><SkipForward size={15} /></button>
          <button type="button" onClick={() => { setStep(0); }} className="rounded-lg border border-slate-700 p-2 text-cyan-200" aria-label="Restart demonstration"><RotateCcw size={15} /></button>
        </div>
      </div>
    </div>
  </section>;
}
