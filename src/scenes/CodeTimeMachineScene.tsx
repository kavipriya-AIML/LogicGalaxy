import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { TraceStep } from '@shared/pythonEngine';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { RobotMentor3D, type RobotMood } from './components/RobotMentor3D';
import { StarField } from './components/StarField';

interface CodeTimeMachineSceneProps {
  step: TraceStep | null;
  supported: boolean;
  unsupportedReason?: string;
}

export function CodeTimeMachineScene({
  step,
  supported,
  unsupportedReason,
}: CodeTimeMachineSceneProps) {
  const { reducedMotion, lowGraphics } = usePreferences();

  if (!supported) {
    return (
      <div className="flex h-[320px] w-full flex-col items-center justify-center rounded-2xl border border-amber-500/40 bg-space-900/90 p-6 text-center">
        <div className="mb-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
          Visualization Unavailable
        </div>
        <p className="max-w-md text-sm text-slate-200">
          {unsupportedReason ||
            'This Python construct is not supported by the 3D Code Time Machine. LogicGalaxy never plays fake execution animations.'}
        </p>
      </div>
    );
  }

  // Determine platforms from active loop or first list in trace step
  const listEntries = step ? Object.entries(step.lists) : [];
  const primaryList = listEntries.length > 0 ? listEntries[0] : null;
  const loopTotal = step?.activeLoop?.total ?? null;

  const platformCount = primaryList
    ? Math.min(8, Math.max(1, primaryList[1].length))
    : loopTotal
    ? Math.min(8, Math.max(1, loopTotal))
    : 4;

  const activeIdx = step?.activeLoop
    ? Math.min(platformCount - 1, Math.max(0, step.activeLoop.index))
    : 0;

  const spacing = 1.8;
  const startX = -((platformCount - 1) * spacing) / 2;
  const robotX = startX + activeIdx * spacing;

  const mood: RobotMood =
    step?.event === 'error'
      ? 'thinking'
      : step?.event === 'output' || step?.event === 'return'
      ? 'happy'
      : step?.event === 'condition'
      ? 'thinking'
      : 'idle';

  const fallback2D = (
    <div className="flex h-[320px] w-full flex-col justify-between rounded-2xl border border-slate-700/60 bg-space-900/90 p-5">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>2D Execution Stage (WebGL fallback)</span>
        <span>{step ? `Step ${step.step} · Line ${step.line}` : 'Ready'}</span>
      </div>
      <div className="flex items-center justify-center gap-3 overflow-x-auto py-4">
        {Array.from({ length: platformCount }).map((_, idx) => {
          const isHere = step !== null && idx === activeIdx;
          const itemVal = primaryList ? primaryList[1][idx] : idx;
          return (
            <div
              key={idx}
              className={`flex min-w-[72px] flex-col items-center rounded-xl border p-3 transition ${
                isHere ? 'border-cyan-400 bg-cyan-500/20' : 'border-slate-700 bg-space-950/70'
              }`}
            >
              <div className="text-[11px] text-slate-400">[{idx}]</div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                {itemVal !== undefined ? JSON.stringify(itemVal) : '-'}
              </div>
              {isHere && <div className="mt-1 text-[10px] font-semibold text-cyan-300">ROBOT</div>}
            </div>
          );
        })}
      </div>
      <div className="text-center text-xs text-cyan-200">{step?.description ?? 'Press Play or Step to begin.'}</div>
    </div>
  );

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-2xl border border-slate-700/60 bg-space-950">
      <WebGLErrorBoundary fallback={fallback2D}>
        <Canvas dpr={lowGraphics ? 1 : [1, 1.5]} camera={{ position: [0, 3.3, 7.6], fov: 44 }}>
          <color attach="background" args={['#050819']} />
          <ambientLight intensity={0.7} />
          <pointLight position={[0, 5, 3]} intensity={1.8} color="#22d3ee" />
          <pointLight position={[-5, 3, -3]} intensity={1.2} color="#a855f7" />

          <StarField count={lowGraphics ? 180 : 400} reducedMotion={reducedMotion} />

          {/* Glowing energy platforms */}
          {Array.from({ length: platformCount }).map((_, idx) => {
            const x = startX + idx * spacing;
            const isActive = step !== null && idx === activeIdx;
            const itemVal = primaryList ? primaryList[1][idx] : undefined;
            return (
              <group key={idx} position={[x, -0.7, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.68, 0.78, 0.22, 24]} />
                  <meshStandardMaterial
                    color={isActive ? '#0891b2' : '#1e293b'}
                    emissive={isActive ? '#22d3ee' : '#312e81'}
                    emissiveIntensity={isActive ? 0.95 : 0.25}
                    metalness={0.4}
                    roughness={0.3}
                  />
                </mesh>

                {/* List element or index block above platform */}
                {itemVal !== undefined && (
                  <group position={[0, 0.45, -0.7]}>
                    <mesh>
                      <boxGeometry args={[0.58, 0.38, 0.24]} />
                      <meshStandardMaterial
                        color={isActive ? '#a855f7' : '#334155'}
                        emissive={isActive ? '#a855f7' : '#000000'}
                        emissiveIntensity={isActive ? 0.6 : 0}
                      />
                    </mesh>
                    <Html position={[0, 0, 0.16]} center style={{ pointerEvents: 'none' }}>
                      <span className="rounded bg-space-950/90 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                        {JSON.stringify(itemVal)}
                      </span>
                    </Html>
                  </group>
                )}

                <Html position={[0, -0.35, 0.45]} center style={{ pointerEvents: 'none' }}>
                  <span className="font-mono text-[10px] text-slate-400">
                    {primaryList ? `${primaryList[0]}[${idx}]` : `step ${idx}`}
                  </span>
                </Html>
              </group>
            );
          })}

          {/* Condition Gate Indicator */}
          {step && step.branchTaken !== null && (
            <group position={[0, 2.0, -0.8]}>
              <mesh>
                <octahedronGeometry args={[0.28, 0]} />
                <meshStandardMaterial
                  color={step.branchTaken ? '#34d399' : '#f43f5e'}
                  emissive={step.branchTaken ? '#34d399' : '#f43f5e'}
                  emissiveIntensity={1.1}
                />
              </mesh>
              <Html position={[0, 0.46, 0]} center style={{ pointerEvents: 'none' }}>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    step.branchTaken
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50'
                      : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50'
                  }`}
                >
                  Condition: {step.branchTaken ? 'TRUE' : 'FALSE'}
                </span>
              </Html>
            </group>
          )}

          {/* Robot Mentor stepping across platforms */}
          <RobotMentor3D
            position={[step ? robotX : 0, 0.35, 0.25]}
            scale={0.78}
            mood={mood}
            reducedMotion={reducedMotion}
          />

          <OrbitControls enablePan={false} minDistance={4.5} maxDistance={12} />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Overlay step description */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
        <span className="rounded-lg border border-slate-700/60 bg-space-950/85 px-2.5 py-1 text-xs font-medium text-cyan-200 backdrop-blur">
          {step ? `Step ${step.step} · Line ${step.line}` : '3D Code Time Machine Ready'}
        </span>
        {step?.activeLoop && (
          <span className="rounded-lg border border-violet-500/40 bg-violet-950/80 px-2.5 py-1 font-mono text-xs text-violet-200 backdrop-blur">
            {step.activeLoop.variable} = {JSON.stringify(step.activeLoop.value)}
          </span>
        )}
      </div>

      {step && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg border border-slate-700/60 bg-space-950/85 px-3 py-1.5 text-center text-xs text-slate-200 backdrop-blur">
          {step.description}
        </div>
      )}
    </div>
  );
}
