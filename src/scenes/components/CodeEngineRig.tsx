import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { executePython, type TraceStep } from '@shared/pythonEngine';

export const ENGINE_CODE: string[] = [
  'scores = [18, 0, 24, 30]',
  'total = 0',
  'for s in scores:',
  '    if s > 0:',
  '        total += s',
  'print("Total:", total)',
];

export type PipelineStage = 'FETCH' | 'BRANCH' | 'COMPUTE' | 'WRITEBACK' | 'OUTPUT';
export type BusRoute = 'intake-to-cpu' | 'cpu-to-scores' | 'scores-to-cpu' | 'cpu-to-total' | 'screen';

export interface EngineStep {
  index: number;
  label: string;
  activeLine: number; // 0-indexed into ENGINE_CODE
  event: TraceStep['event'];
  stage: PipelineStage;
  scores: number[] | null;
  activeScoreIndex: number | null;
  loopIteration: number | null; // 1-indexed
  loopTotal: number | null;
  loopVarS: number | null;
  branchTaken: boolean | null;
  total: number | null;
  aluText: string;
  output: string | null;
  explanation: string;
  packetRoute: BusRoute;
  packetLabel: string;
  cameraTarget: [number, number, number];
}

function buildEngineStepsFromTrace(): EngineStep[] {
  const source = ENGINE_CODE.join('\n');
  const result = executePython(source);
  if (!result.supported || !result.success || result.steps.length === 0) {
    return [
      {
        index: 0,
        label: 'Trace Error',
        activeLine: 0,
        event: 'error',
        stage: 'FETCH',
        scores: null,
        activeScoreIndex: null,
        loopIteration: null,
        loopTotal: null,
        loopVarS: null,
        branchTaken: null,
        total: null,
        aluText: 'ERROR',
        output: null,
        explanation: result.error || 'Could not generate execution trace.',
        packetRoute: 'intake-to-cpu',
        packetLabel: 'ERR',
        cameraTarget: [0, 0.5, 0],
      },
    ];
  }

  return result.steps.map((ts, index) => {
    const scores = Array.isArray(ts.lists.scores) ? (ts.lists.scores as number[]) : null;
    const total = typeof ts.variables.total === 'number' ? ts.variables.total : null;
    const loopVarS = typeof ts.variables.s === 'number' ? ts.variables.s : null;
    const loopIdx = ts.activeLoop ? ts.activeLoop.index : null;
    const loopTotal = ts.activeLoop?.total ?? null;
    const outText = ts.output.length > 0 ? ts.output.join('\n') : null;

    let stage: PipelineStage = 'FETCH';
    let label = `Line ${ts.line}`;
    let packetRoute: BusRoute = 'intake-to-cpu';
    let packetLabel = 'INST';
    let aluText = ts.event.toUpperCase();
    let cameraTarget: [number, number, number] = [0, 0.5, 0.1];

    if (ts.line === 1) {
      stage = 'FETCH';
      label = 'Allocate List';
      packetRoute = 'cpu-to-scores';
      packetLabel = '[18,0,24,30]';
      aluText = 'ALLOC scores[0..3]';
      cameraTarget = [-1.15, 0.45, 0.35];
    } else if (ts.line === 2) {
      stage = 'FETCH';
      label = 'Init Total';
      packetRoute = 'cpu-to-total';
      packetLabel = '0';
      aluText = 'STORE total = 0';
      cameraTarget = [-0.55, 0.5, 0.15];
    } else if (ts.event === 'loop_start') {
      stage = 'FETCH';
      label = 'Loop Start';
      packetRoute = 'intake-to-cpu';
      packetLabel = 'FOR x4';
      aluText = 'LOOP scores (4)';
      cameraTarget = [-0.5, 0.55, 0.25];
    } else if (ts.event === 'loop_iter') {
      stage = 'COMPUTE';
      label = `Iter ${(loopIdx ?? 0) + 1}/${loopTotal ?? 4}`;
      packetRoute = 'scores-to-cpu';
      packetLabel = `s=${loopVarS ?? ''}`;
      aluText = `LOAD s = ${loopVarS ?? '—'}`;
      cameraTarget = [-0.45, 0.52, 0.22];
    } else if (ts.event === 'condition') {
      stage = 'BRANCH';
      label = ts.branchTaken ? 'Branch True' : 'Branch False';
      packetRoute = 'intake-to-cpu';
      packetLabel = ts.branchTaken ? 'TRUE' : 'SKIP';
      aluText = `${loopVarS ?? 0} > 0 → ${ts.branchTaken ? 'TRUE' : 'FALSE'}`;
      cameraTarget = [0.25, 0.65, 0.12];
    } else if (ts.line === 5 && ts.event === 'assign') {
      stage = 'WRITEBACK';
      label = `Add ${loopVarS ?? 0}`;
      packetRoute = 'cpu-to-total';
      packetLabel = `${total ?? 0}`;
      aluText = `WRITE total = ${total ?? 0}`;
      cameraTarget = [-0.15, 0.58, -0.05];
    } else if (ts.event === 'output') {
      stage = 'OUTPUT';
      label = 'Output';
      packetRoute = 'screen';
      packetLabel = outText ?? 'Total: 72';
      aluText = 'PRINT stdout';
      cameraTarget = [1.25, 0.98, -0.35];
    }

    return {
      index,
      label,
      activeLine: Math.max(0, ts.line - 1),
      event: ts.event,
      stage,
      scores,
      activeScoreIndex: loopIdx,
      loopIteration: loopIdx !== null ? loopIdx + 1 : null,
      loopTotal,
      loopVarS,
      branchTaken: ts.branchTaken,
      total,
      aluText,
      output: outText,
      explanation:
        ts.event === 'condition' && ts.branchTaken === false
          ? `Decision check: ${loopVarS ?? 0} > 0 is False — the processor skips total += s for this iteration.`
          : ts.description,
      packetRoute,
      packetLabel,
      cameraTarget,
    };
  });
}

// Derived once from the REAL shared Python AST interpreter
export const ENGINE_STEPS: EngineStep[] = buildEngineStepsFromTrace();

// Key 3D coordinates inside chassis
const CPU_POS: [number, number, number] = [0.3, 0.14, 0.2];
const SCORES_POS: [number, number, number] = [-2.35, 0.1, 0.3];
const REG_S_POS: [number, number, number] = [-1.25, 0.1, 1.2];
const TOTAL_POS: [number, number, number] = [-1.05, 0.1, -0.62];
const INTAKE_POS: [number, number, number] = [-2.95, 0.14, 1.4];
const SCREEN_BASE_POS: [number, number, number] = [2.32, 0.1, -0.82];

function makeBusCurve(points: Array<[number, number, number]>) {
  return new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
}

function BusTrace({
  curve,
  active,
  color,
  radius = 0.03,
}: {
  curve: THREE.CatmullRomCurve3;
  active: boolean;
  color: string;
  radius?: number;
}) {
  return (
    <mesh>
      <tubeGeometry args={[curve, 36, radius, 8, false]} />
      <meshStandardMaterial
        color={active ? color : '#1e3556'}
        emissive={active ? color : '#0c1a30'}
        emissiveIntensity={active ? 1.25 : 0.22}
        metalness={0.5}
        roughness={0.28}
      />
    </mesh>
  );
}

function DataPacket({
  curve,
  progressRef,
  color,
  label,
  reducedMotion,
}: {
  curve: THREE.CatmullRomCurve3;
  progressRef: React.MutableRefObject<number>;
  color: string;
  label: string;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (!groupRef.current) return;
    const t = reducedMotion ? 0.52 : THREE.MathUtils.clamp(progressRef.current, 0.04, 0.96);
    curve.getPointAt(t, pos);
    groupRef.current.position.copy(pos);
    groupRef.current.position.y += 0.13 + Math.sin(t * Math.PI) * 0.14;
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.24, 0.15, 0.24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.6}
          metalness={0.3}
          roughness={0.18}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.19, 0.23, 16]} />
        <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.72} />
      </mesh>
      <Html position={[0, 0.34, 0]} center style={{ pointerEvents: 'none' }}>
        <span className="whitespace-nowrap rounded-md border border-cyan-300/60 bg-[#040a1a]/92 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200 shadow-lg">
          {label}
        </span>
      </Html>
    </group>
  );
}

function ProcessorUnit({
  step,
  reducedMotion,
  lowGraphics,
}: {
  step: EngineStep;
  reducedMotion: boolean;
  lowGraphics: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.55;
    if (coreLightRef.current) {
      const base = step.stage === 'BRANCH' ? 1.65 : step.stage === 'COMPUTE' ? 1.85 : 1.15;
      coreLightRef.current.intensity = base + Math.sin(clock.elapsedTime * 6) * 0.25;
    }
  });

  const pinOffsets = useMemo(() => {
    const arr: Array<[number, number]> = [];
    for (let i = -4; i <= 4; i++) {
      const d = i * 0.2;
      arr.push([d, -1.04], [d, 1.04], [-1.04, d], [1.04, d]);
    }
    return arr;
  }, []);

  const branchColor =
    step.branchTaken === true ? '#34d399' : step.branchTaken === false ? '#fbbf24' : '#334155';

  const laneActive = (laneIdx: number) => {
    if (step.stage === 'FETCH') return laneIdx === 0;
    if (step.stage === 'COMPUTE') return laneIdx <= 1;
    if (step.stage === 'BRANCH') return laneIdx === 2;
    if (step.stage === 'WRITEBACK') return laneIdx >= 1;
    return true;
  };

  return (
    <group position={CPU_POS}>
      <pointLight
        ref={coreLightRef}
        position={[0, 0.95, 0]}
        color={
          step.stage === 'OUTPUT'
            ? '#a855f7'
            : step.branchTaken === false
            ? '#fbbf24'
            : step.branchTaken === true
            ? '#34d399'
            : '#22d3ee'
        }
        intensity={1.3}
        distance={5.5}
      />

      {/* Socket Base */}
      <RoundedBox args={[2.32, 0.14, 2.32]} radius={0.05} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#121e36" metalness={0.78} roughness={0.28} />
      </RoundedBox>

      {/* Contact Pin Array */}
      {!lowGraphics &&
        pinOffsets.map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 0.11, pz]}>
            <boxGeometry args={[0.045, 0.05, 0.045]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.62} metalness={0.85} roughness={0.2} />
          </mesh>
        ))}

      {/* PCB Substrate */}
      <RoundedBox args={[1.92, 0.1, 1.92]} radius={0.04} position={[0, 0.16, 0]}>
        <meshStandardMaterial color="#0b1f33" metalness={0.55} roughness={0.32} />
      </RoundedBox>

      {/* Heat-spreader rails */}
      <mesh position={[0, 0.25, -0.78]}>
        <boxGeometry args={[1.66, 0.09, 0.16]} />
        <meshStandardMaterial color="#51688a" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.25, 0.78]}>
        <boxGeometry args={[1.66, 0.09, 0.16]} />
        <meshStandardMaterial color="#51688a" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[-0.78, 0.25, 0]}>
        <boxGeometry args={[0.16, 0.09, 1.4]} />
        <meshStandardMaterial color="#51688a" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0.78, 0.25, 0]}>
        <boxGeometry args={[0.16, 0.09, 1.4]} />
        <meshStandardMaterial color="#51688a" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Silicon Die */}
      <RoundedBox args={[1.18, 0.12, 1.18]} radius={0.03} position={[0, 0.26, 0]}>
        <meshStandardMaterial color="#091529" metalness={0.85} roughness={0.14} />
      </RoundedBox>

      {[-0.36, -0.12, 0.12, 0.36].map((lz, idx) => {
        const active = laneActive(idx);
        const col =
          idx === 2 && step.branchTaken !== null
            ? branchColor
            : idx === 3 && step.stage === 'OUTPUT'
            ? '#a855f7'
            : '#22d3ee';
        return (
          <mesh key={lz} position={[0, 0.335, lz]}>
            <boxGeometry args={[0.92, 0.03, 0.12]} />
            <meshStandardMaterial
              color={active ? col : '#1e2f4a'}
              emissive={active ? col : '#0a1426'}
              emissiveIntensity={active ? 1.4 : 0.15}
              roughness={0.2}
            />
          </mesh>
        );
      })}

      {/* 3D Decision Branch Gate mounted on rear of CPU */}
      <group position={[0, 0.56, -0.82]}>
        <mesh>
          <octahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial
            color={branchColor}
            emissive={branchColor}
            emissiveIntensity={step.branchTaken !== null ? 1.45 : 0.2}
            metalness={0.4}
            roughness={0.22}
          />
        </mesh>
        {step.branchTaken !== null && (
          <Html position={[0, 0.32, 0]} center style={{ pointerEvents: 'none' }}>
            <span
              className={`whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[9px] font-bold shadow ${
                step.branchTaken
                  ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/70'
                  : 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/70'
              }`}
            >
              s&gt;0: {step.branchTaken ? 'TRUE' : 'FALSE (skip)'}
            </span>
          </Html>
        )}
      </group>

      {/* Floating holographic processor ring */}
      <mesh ref={ringRef} position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.88, 0.018, 8, lowGraphics ? 32 : 64]} />
        <meshStandardMaterial
          color={step.stage === 'OUTPUT' ? '#a855f7' : step.branchTaken === false ? '#fbbf24' : '#22d3ee'}
          emissive={step.stage === 'OUTPUT' ? '#a855f7' : step.branchTaken === false ? '#fbbf24' : '#22d3ee'}
          emissiveIntensity={1.15}
        />
      </mesh>

      <Html position={[0, 0.94, 0.28]} center style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-lg border border-cyan-400/45 bg-[#050c1e]/92 px-2.5 py-1 text-center shadow-lg backdrop-blur">
          <div className="text-[9px] font-bold uppercase tracking-widest text-cyan-300">
            CPU · {step.stage}
          </div>
          <div className="font-mono text-[11px] font-semibold text-white">{step.aluText}</div>
        </div>
      </Html>
    </group>
  );
}

function MemoryBank({ step, reducedMotion }: { step: EngineStep; reducedMotion: boolean }) {
  const cellRefs = useRef<Array<THREE.Group | null>>([]);
  const totalFillRef = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    cellRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isRead = step.activeScoreIndex === idx;
      const targetY = isRead ? 0.22 : 0;
      grp.position.y = reducedMotion
        ? targetY
        : THREE.MathUtils.damp(grp.position.y, targetY, 6, dt);
    });

    if (totalFillRef.current) {
      const ratio = step.total === null ? 0.02 : Math.max(0.06, Math.min(1, step.total / 72));
      totalFillRef.current.scale.y = reducedMotion
        ? ratio
        : THREE.MathUtils.damp(totalFillRef.current.scale.y, ratio, 5, dt);
      totalFillRef.current.position.y = 0.2 + totalFillRef.current.scale.y * 0.48;
    }
  });

  const values = step.scores ?? [0, 0, 0, 0];

  return (
    <group>
      {/* scores = [18, 0, 24, 30] 4-cell DIMM Memory Rack */}
      <group position={SCORES_POS}>
        <RoundedBox args={[0.88, 0.14, 2.55]} radius={0.04} position={[0, 0.04, 0]}>
          <meshStandardMaterial color="#16233d" metalness={0.75} roughness={0.3} />
        </RoundedBox>
        {values.map((val, idx) => {
          const z = (idx - 1.5) * 0.56;
          const active = step.activeScoreIndex === idx;
          const skipped = active && step.branchTaken === false;
          const allocated = step.scores !== null;
          const capCol = skipped ? '#fbbf24' : active ? '#67e8f9' : '#38bdf8';
          return (
            <group
              key={idx}
              position={[0, 0, z]}
              ref={(el) => {
                cellRefs.current[idx] = el;
              }}
            >
              <RoundedBox args={[0.62, 0.64, 0.42]} radius={0.045} position={[0, 0.44, 0]}>
                <meshStandardMaterial
                  color={skipped ? '#5c4110' : active ? '#0e4c6b' : allocated ? '#1a2f52' : '#0f172a'}
                  emissive={skipped ? '#fbbf24' : active ? '#22d3ee' : allocated ? '#0c4a6e' : '#000000'}
                  emissiveIntensity={active ? 1.0 : allocated ? 0.28 : 0}
                  metalness={0.62}
                  roughness={0.26}
                />
              </RoundedBox>
              <mesh position={[0, 0.78, 0]}>
                <boxGeometry args={[0.52, 0.04, 0.34]} />
                <meshStandardMaterial
                  color={capCol}
                  emissive={capCol}
                  emissiveIntensity={allocated ? (active ? 1.5 : 0.45) : 0.08}
                />
              </mesh>
              <Html position={[0, 0.45, 0.26]} center style={{ pointerEvents: 'none' }}>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    skipped
                      ? 'bg-amber-400 text-[#050810]'
                      : active
                      ? 'bg-cyan-400 text-[#030712]'
                      : 'bg-[#060d1f]/90 text-cyan-200 ring-1 ring-cyan-500/35'
                  }`}
                >
                  {allocated ? val : '—'}
                </span>
              </Html>
            </group>
          );
        })}
        <Html position={[0, 1.18, 0]} center style={{ pointerEvents: 'none' }}>
          <span className="whitespace-nowrap rounded bg-[#071127]/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-300 ring-1 ring-cyan-500/30">
            scores [ ]
          </span>
        </Html>
      </group>

      {/* Loop register s */}
      <group position={REG_S_POS}>
        <RoundedBox args={[0.72, 0.48, 0.62]} radius={0.05} position={[0, 0.27, 0]}>
          <meshStandardMaterial
            color={step.loopVarS !== null ? '#2d235a' : '#131d33'}
            emissive={step.loopVarS !== null ? '#8b5cf6' : '#000000'}
            emissiveIntensity={step.loopVarS !== null ? 0.65 : 0}
            metalness={0.65}
            roughness={0.28}
          />
        </RoundedBox>
        <Html position={[0, 0.7, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded border border-violet-400/50 bg-[#080d22]/92 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-200">
            s = {step.loopVarS ?? '—'}
          </div>
        </Html>
      </group>

      {/* total accumulator with rising charge column */}
      <group position={TOTAL_POS}>
        <RoundedBox args={[0.92, 0.14, 0.92]} radius={0.04} position={[0, 0.04, 0]}>
          <meshStandardMaterial color="#16233d" metalness={0.78} roughness={0.28} />
        </RoundedBox>
        <RoundedBox args={[0.68, 1.12, 0.68]} radius={0.06} position={[0, 0.68, 0]}>
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.18}
            roughness={0.08}
            metalness={0.15}
            clearcoat={1}
          />
        </RoundedBox>
        <mesh ref={totalFillRef} position={[0, 0.28, 0]}>
          <boxGeometry args={[0.5, 0.96, 0.5]} />
          <meshStandardMaterial
            color={step.total === 72 ? '#a855f7' : '#22d3ee'}
            emissive={step.total === 72 ? '#a855f7' : '#22d3ee'}
            emissiveIntensity={step.total !== null ? 1.25 : 0.1}
            roughness={0.22}
          />
        </mesh>
        <Html position={[0, 1.48, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-md border border-cyan-400/50 bg-[#060e21]/95 px-2 py-0.5 font-mono text-[11px] font-bold text-white shadow">
            total = <span className="text-cyan-300">{step.total ?? '—'}</span>
          </div>
        </Html>
      </group>
    </group>
  );
}

function HolographicScreen({ step }: { step: EngineStep }) {
  const isOutputActive = step.output !== null;
  return (
    <group position={SCREEN_BASE_POS} rotation={[0, -0.38, 0]}>
      {[-0.68, 0.68].map((sx) => (
        <mesh key={sx} position={[sx, 0.62, -0.18]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[0.1, 1.32, 0.12]} />
          <meshStandardMaterial color="#475e80" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      <group position={[0, 1.42, 0]} rotation={[-0.14, 0, 0]}>
        <RoundedBox args={[2.16, 1.36, 0.08]} radius={0.05}>
          <meshPhysicalMaterial
            color="#07192e"
            transparent
            opacity={0.55}
            roughness={0.08}
            metalness={0.25}
            clearcoat={1}
          />
        </RoundedBox>
        <mesh position={[0, 0.69, 0]}>
          <boxGeometry args={[2.16, 0.035, 0.06]} />
          <meshStandardMaterial
            color={isOutputActive ? '#a855f7' : '#22d3ee'}
            emissive={isOutputActive ? '#a855f7' : '#22d3ee'}
            emissiveIntensity={1.4}
          />
        </mesh>
        <mesh position={[0, -0.69, 0]}>
          <boxGeometry args={[2.16, 0.035, 0.06]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.0} />
        </mesh>

        <Html transform occlude={false} position={[0, 0, 0.06]} scale={0.42} style={{ pointerEvents: 'none' }}>
          <div className="w-[214px] rounded-xl border border-cyan-400/50 bg-[#040c1e]/92 p-3 font-mono text-left shadow-2xl">
            <div className="flex items-center justify-between border-b border-cyan-500/25 pb-1 text-[9px] uppercase tracking-widest text-cyan-300">
              <span>Holo Display</span>
              <span className={isOutputActive ? 'text-emerald-300' : 'text-slate-400'}>
                {isOutputActive ? 'PRINTED' : step.stage}
              </span>
            </div>
            <div className="mt-2 text-[10px] text-slate-400">Active Op:</div>
            <div className="text-[11px] font-bold text-cyan-200">{step.aluText}</div>
            <div className="mt-2 rounded-lg border border-slate-700/80 bg-[#020612] px-2 py-1.5">
              <div className="text-[9px] uppercase text-slate-500">Stdout</div>
              <div className="text-[12px] font-bold text-emerald-300">
                {step.output ? `> ${step.output}` : '> waiting...'}
              </div>
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

function TransparentChassis({ lowGraphics }: { lowGraphics: boolean }) {
  const w = 7.1;
  const d = 4.35;
  const h = 2.05;
  const frameMat = <meshStandardMaterial color="#334866" metalness={0.86} roughness={0.24} />;

  return (
    <group>
      <RoundedBox args={[w + 0.55, 0.28, d + 0.55]} radius={0.08} position={[0, -0.22, 0]}>
        <meshStandardMaterial color="#091226" metalness={0.62} roughness={0.38} />
      </RoundedBox>
      <mesh position={[0, -0.08, (d + 0.5) / 2]}>
        <boxGeometry args={[w + 0.3, 0.028, 0.028]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      <mesh position={[0, -0.08, -(d + 0.5) / 2]}>
        <boxGeometry args={[w + 0.3, 0.028, 0.028]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>
      <RoundedBox args={[w - 0.25, 0.08, d - 0.25]} radius={0.04} position={[0, -0.04, 0]}>
        <meshStandardMaterial color="#060f21" metalness={0.5} roughness={0.42} />
      </RoundedBox>
      <gridHelper args={[w - 0.5, 22, '#132a47', '#0b1b32']} position={[0, 0.006, 0]} scale={[1, 1, 0.58]} />

      {[-w / 2, w / 2].map((cx) =>
        [-d / 2, d / 2].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, h / 2 - 0.08, cz]}>
            <boxGeometry args={[0.1, h, 0.1]} />
            {frameMat}
          </mesh>
        ))
      )}

      <mesh position={[0, h - 0.08, -d / 2]}>
        <boxGeometry args={[w, 0.08, 0.08]} />
        {frameMat}
      </mesh>
      <mesh position={[-w / 2, h - 0.08, 0]}>
        <boxGeometry args={[0.08, 0.08, d]} />
        {frameMat}
      </mesh>
      <mesh position={[w / 2, h - 0.08, 0]}>
        <boxGeometry args={[0.08, 0.08, d]} />
        {frameMat}
      </mesh>

      {!lowGraphics && (
        <>
          <mesh position={[0, h / 2 - 0.08, -d / 2]}>
            <planeGeometry args={[w - 0.1, h - 0.1]} />
            <meshPhysicalMaterial
              color="#1e3a5f"
              transparent
              opacity={0.14}
              roughness={0.06}
              metalness={0.15}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-w / 2, h / 2 - 0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[d - 0.1, h - 0.1]} />
            <meshPhysicalMaterial
              color="#0ea5e9"
              transparent
              opacity={0.1}
              roughness={0.06}
              metalness={0.15}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      <group position={INTAKE_POS}>
        <RoundedBox args={[0.42, 0.18, 0.42]} radius={0.04}>
          <meshStandardMaterial color="#1d3557" metalness={0.8} roughness={0.25} />
        </RoundedBox>
        <Html position={[0, 0.34, 0]} center style={{ pointerEvents: 'none' }}>
          <span className="whitespace-nowrap rounded bg-[#050c1e]/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-300 ring-1 ring-cyan-500/30">
            Code In
          </span>
        </Html>
      </group>
    </group>
  );
}

function EngineCameraRig({
  target,
  stepIndex,
  resetKey,
  userInteracting,
  reducedMotion,
}: {
  target: [number, number, number];
  stepIndex: number;
  resetKey: number;
  userInteracting: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const lookVec = useMemo(() => new THREE.Vector3(0, 0.45, 0), []);
  const animatingRef = useRef(true);
  const lastStepRef = useRef(stepIndex);
  const lastResetRef = useRef(resetKey);

  if (lastStepRef.current !== stepIndex || lastResetRef.current !== resetKey) {
    lastStepRef.current = stepIndex;
    lastResetRef.current = resetKey;
    animatingRef.current = true;
    userInteracting.current = false;
  }

  useFrame((_, dt) => {
    if (userInteracting.current || !animatingRef.current) return;
    desiredLook.set(target[0], target[1], target[2]);
    desiredPos.set(target[0] * 0.28 + 0.85, 4.25, 7.6);

    if (reducedMotion) {
      camera.position.copy(desiredPos);
      lookVec.copy(desiredLook);
      camera.lookAt(lookVec);
      animatingRef.current = false;
      return;
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 2.0, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 2.0, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 2.0, dt);
    lookVec.lerp(desiredLook, Math.min(1, dt * 2.5));
    camera.lookAt(lookVec);

    if (camera.position.distanceTo(desiredPos) < 0.04) {
      animatingRef.current = false;
    }
  });

  return null;
}

export function CodeEngineRig({
  step,
  playing,
  resetKey,
  userInteracting,
  reducedMotion,
  lowGraphics,
}: {
  step: EngineStep;
  playing: boolean;
  resetKey: number;
  userInteracting: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
  lowGraphics: boolean;
}) {
  const progressRef = useRef(0);
  const lastStepRef = useRef(step.index);

  if (lastStepRef.current !== step.index) {
    lastStepRef.current = step.index;
    progressRef.current = 0;
  }

  useFrame((_, dt) => {
    if (reducedMotion) {
      progressRef.current = 0.52;
      return;
    }
    if (playing) {
      progressRef.current = Math.min(1, progressRef.current + dt * 0.62);
    } else if (progressRef.current < 0.5) {
      progressRef.current = Math.min(0.55, progressRef.current + dt * 0.9);
    }
  });

  const routes = useMemo(
    () => ({
      'intake-to-cpu': makeBusCurve([
        [INTAKE_POS[0], 0.08, INTAKE_POS[2]],
        [-1.35, 0.08, 1.32],
        [-0.5, 0.08, 0.65],
        [CPU_POS[0] - 0.8, 0.08, CPU_POS[2] + 0.3],
      ]),
      'cpu-to-scores': makeBusCurve([
        [CPU_POS[0] - 0.85, 0.08, CPU_POS[2]],
        [-1.4, 0.08, 0.32],
        [SCORES_POS[0] + 0.45, 0.08, SCORES_POS[2]],
      ]),
      'scores-to-cpu': makeBusCurve([
        [SCORES_POS[0] + 0.45, 0.08, SCORES_POS[2] + 0.2],
        [-1.3, 0.08, 0.72],
        [CPU_POS[0] - 0.8, 0.08, CPU_POS[2] + 0.35],
      ]),
      'cpu-to-total': makeBusCurve([
        [CPU_POS[0] - 0.5, 0.08, CPU_POS[2] - 0.7],
        [-0.45, 0.08, -0.62],
        [TOTAL_POS[0] + 0.42, 0.08, TOTAL_POS[2]],
      ]),
      screen: makeBusCurve([
        [CPU_POS[0] + 0.85, 0.1, CPU_POS[2] - 0.15],
        [1.5, 0.18, -0.35],
        [SCREEN_BASE_POS[0] - 0.35, 0.78, SCREEN_BASE_POS[2] + 0.1],
      ]),
    }),
    []
  );

  const activeCurve = routes[step.packetRoute];
  const packetColor =
    step.branchTaken === false
      ? '#fbbf24'
      : step.branchTaken === true
      ? '#34d399'
      : step.packetRoute === 'screen'
      ? '#a855f7'
      : '#22d3ee';

  return (
    <>
      <color attach="background" args={['#040814']} />
      <fog attach="fog" args={['#040814', 11, 25]} />

      <hemisphereLight args={['#7dd3fc', '#0b1224', 0.55]} />
      <directionalLight position={[6, 9, 6]} intensity={1.75} color="#dbeafe" />
      <directionalLight position={[-6, 4, -5]} intensity={1.15} color="#a855f7" />

      <group position={[0, -0.22, 0]}>
        <TransparentChassis lowGraphics={lowGraphics} />

        <BusTrace curve={routes['intake-to-cpu']} active={step.stage === 'FETCH' || step.stage === 'BRANCH'} color="#22d3ee" />
        <BusTrace curve={routes['cpu-to-scores']} active={step.packetRoute === 'cpu-to-scores'} color="#22d3ee" />
        <BusTrace curve={routes['scores-to-cpu']} active={step.packetRoute === 'scores-to-cpu'} color="#38bdf8" />
        <BusTrace curve={routes['cpu-to-total']} active={step.packetRoute === 'cpu-to-total'} color="#22d3ee" />
        <BusTrace curve={routes.screen} active={step.packetRoute === 'screen'} color="#a855f7" />

        <ProcessorUnit step={step} reducedMotion={reducedMotion} lowGraphics={lowGraphics} />
        <MemoryBank step={step} reducedMotion={reducedMotion} />
        <HolographicScreen step={step} />

        <DataPacket
          curve={activeCurve}
          progressRef={progressRef}
          color={packetColor}
          label={step.packetLabel}
          reducedMotion={reducedMotion}
        />
      </group>

      <EngineCameraRig
        target={step.cameraTarget}
        stepIndex={step.index}
        resetKey={resetKey}
        userInteracting={userInteracting}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
