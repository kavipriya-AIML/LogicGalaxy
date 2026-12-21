import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Crosshair } from 'lucide-react';
import type { Direction, GridCoord, RobotScenario, RobotStateSnapshot } from '@shared/robotEngine';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

const DIR_ROTATION_Y: Record<Direction, number> = {
  N: Math.PI,
  E: Math.PI / 2,
  S: 0,
  W: -Math.PI / 2,
};

function gridToWorld(coord: GridCoord, w: number, h: number): [number, number] {
  return [coord.x - (w - 1) / 2, coord.y - (h - 1) / 2];
}

function LabRobot({
  state,
  scenario,
  reducedMotion,
}: {
  state: RobotStateSnapshot;
  scenario: RobotScenario;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const [tx, tz] = gridToWorld({ x: state.x, y: state.y }, scenario.width, scenario.height);
  const targetRot = DIR_ROTATION_Y[state.facing];

  useFrame(({ clock }, dt) => {
    if (!ref.current) return;
    if (reducedMotion) {
      ref.current.position.set(tx, 0.25, tz);
      ref.current.rotation.y = targetRot;
      return;
    }
    ref.current.position.x = THREE.MathUtils.damp(ref.current.position.x, tx, 8, dt);
    ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, tz, 8, dt);
    ref.current.position.y = 0.25 + Math.sin(clock.elapsedTime * 3.5) * 0.02;

    // Smooth shortest-angle rotation
    let diff = targetRot - ref.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ref.current.rotation.y += diff * Math.min(1, dt * 10);
  });

  const accent = state.collided ? '#fb7185' : state.carriedBatteries > 0 ? '#34d399' : '#22d3ee';

  return (
    <group ref={ref} position={[tx, 0.25, tz]} rotation={[0, targetRot, 0]}>
      {/* Chassis base */}
      <RoundedBox args={[0.58, 0.24, 0.62]} radius={0.06} position={[0, 0.14, 0]}>
        <meshStandardMaterial color="#1e2f4f" metalness={0.72} roughness={0.28} />
      </RoundedBox>
      {/* Treads / Wheels */}
      {[-0.31, 0.31].map((wx) => (
        <mesh key={wx} position={[wx, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
      ))}
      {/* Carried battery pack visual */}
      {state.carriedBatteries > 0 && (
        <mesh position={[0, 0.31, -0.14]}>
          <boxGeometry args={[0.26, 0.14, 0.18]} />
          <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.2} />
        </mesh>
      )}
      {/* Sensor head */}
      <RoundedBox args={[0.42, 0.28, 0.36]} radius={0.07} position={[0, 0.42, 0.06]}>
        <meshStandardMaterial color="#d8e5f5" metalness={0.45} roughness={0.25} />
      </RoundedBox>
      {/* Visor facing +Z locally */}
      <mesh position={[0, 0.43, 0.24]}>
        <boxGeometry args={[0.3, 0.12, 0.04]} />
        <meshStandardMaterial color="#091326" />
      </mesh>
      {[-0.08, 0.08].map((ex) => (
        <mesh key={ex} position={[ex, 0.43, 0.265]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.8} />
        </mesh>
      ))}
      {/* Forward sensor scan beam cone */}
      {state.lastScan && !state.collided && (
        <mesh position={[0, 0.36, 0.62]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.28, 0.68, 16, 1, true]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.24} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* Collision warning ring */}
      {state.collided && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.4, 0.52, 24]} />
          <meshBasicMaterial color="#fb7185" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function LabCameraReset({
  resetKey,
  distance,
}: {
  resetKey: number;
  distance: number;
}) {
  const { camera, controls } = useThree();
  const lastRef = useRef(resetKey);
  useFrame(() => {
    if (lastRef.current === resetKey) return;
    lastRef.current = resetKey;
    camera.position.set(0, distance * 0.92, distance * 1.15);
    const orbit = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    if (orbit?.target) {
      orbit.target.set(0, 0.1, 0);
      orbit.update();
    }
  });
  return null;
}

export function RobotLabScene({
  scenario,
  state,
  heightClass = 'h-[320px] sm:h-[370px]',
}: {
  scenario: RobotScenario;
  state: RobotStateSnapshot;
  heightClass?: string;
}) {
  const { reducedMotion, lowGraphics } = usePreferences();
  const [resetKey, setResetKey] = useState(0);
  const maxDim = Math.max(scenario.width, scenario.height);
  const camDist = Math.max(5.5, maxDim * 1.18);

  const pathSet = useMemo(
    () => new Set(state.visitedPath.map((p) => `${p.x},${p.y}`)),
    [state.visitedPath]
  );

  const fallback2D = (
    <div className={`flex flex-col items-center justify-center rounded-2xl border border-slate-700 bg-[#050b1c] p-4 ${heightClass}`}>
      <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-cyan-300">
        2D Robotics Test Grid (WebGL Fallback)
      </div>
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${scenario.width}, minmax(38px, 48px))` }}
      >
        {Array.from({ length: scenario.height }).map((_, y) =>
          Array.from({ length: scenario.width }).map((__, x) => {
            const isRobot = state.x === x && state.y === y;
            const isObs = scenario.obstacles.some((o) => o.x === x && o.y === y);
            const isGoal = scenario.goal.x === x && scenario.goal.y === y;
            const isBat = state.remainingBatteries.some((b) => b.x === x && b.y === y);
            const isDrop = scenario.dropZones.some((d) => d.x === x && d.y === y);
            const visited = pathSet.has(`${x},${y}`);
            return (
              <div
                key={`${x}-${y}`}
                className={`flex h-10 items-center justify-center rounded-lg border text-[11px] font-bold ${
                  isRobot && state.collided
                    ? 'border-rose-400 bg-rose-500/30 text-white'
                    : isRobot
                    ? 'border-cyan-300 bg-cyan-500/30 text-white'
                    : isObs
                    ? 'border-amber-500/60 bg-amber-950/60 text-amber-300'
                    : isGoal
                    ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                    : isDrop
                    ? 'border-violet-400/70 bg-violet-500/20 text-violet-200'
                    : visited
                    ? 'border-cyan-500/40 bg-cyan-950/40 text-cyan-300'
                    : 'border-slate-800 bg-space-950 text-slate-600'
                }`}
              >
                {isRobot ? `R:${state.facing}` : isObs ? 'BLK' : isBat ? 'BAT' : isDrop ? 'DRP' : isGoal ? 'END' : `${x},${y}`}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-700/70 bg-[#050a18] ${heightClass}`}>
      <WebGLErrorBoundary fallback={fallback2D}>
        <Canvas
          dpr={lowGraphics ? 1 : [1, 1.75]}
          camera={{ position: [0, camDist * 0.92, camDist * 1.15], fov: 40 }}
        >
          <color attach="background" args={['#050a18']} />
          <hemisphereLight args={['#93c5fd', '#0b1224', 0.65]} />
          <directionalLight position={[6, 10, 6]} intensity={1.7} color="#e0f2fe" />
          <directionalLight position={[-6, 5, -5]} intensity={0.95} color="#a855f7" />

          {/* Lab Bay Platform Base */}
          <RoundedBox
            args={[scenario.width + 0.7, 0.34, scenario.height + 0.7]}
            radius={0.1}
            position={[0, -0.22, 0]}
          >
            <meshStandardMaterial color="#0b152a" metalness={0.62} roughness={0.38} />
          </RoundedBox>

          {/* Grid Tiles */}
          {Array.from({ length: scenario.height }).map((_, y) =>
            Array.from({ length: scenario.width }).map((__, x) => {
              const [wx, wz] = gridToWorld({ x, y }, scenario.width, scenario.height);
              const isGoal = scenario.goal.x === x && scenario.goal.y === y;
              const isDrop = scenario.dropZones.some((d) => d.x === x && d.y === y);
              const visited = pathSet.has(`${x},${y}`);
              const isHitTile =
                state.collided &&
                state.collisionTile?.x === x &&
                state.collisionTile?.y === y;
              const tileColor = isHitTile
                ? '#7f1d1d'
                : isGoal
                ? '#0b4a3d'
                : isDrop
                ? '#3b1e63'
                : visited
                ? '#0c3752'
                : (x + y) % 2 === 0
                ? '#11203a'
                : '#0e1b31';
              return (
                <group key={`${x}-${y}`} position={[wx, 0, wz]}>
                  <RoundedBox args={[0.92, 0.12, 0.92]} radius={0.04}>
                    <meshStandardMaterial
                      color={tileColor}
                      emissive={isGoal ? '#10b981' : isDrop ? '#a855f7' : visited ? '#0891b2' : '#000000'}
                      emissiveIntensity={isGoal || isDrop ? 0.38 : visited ? 0.22 : 0}
                      metalness={0.45}
                      roughness={0.38}
                    />
                  </RoundedBox>
                  {(isGoal || isDrop) && (
                    <Html position={[0, 0.14, 0.36]} center style={{ pointerEvents: 'none' }}>
                      <span
                        className={`rounded px-1 text-[8px] font-bold uppercase ${
                          isGoal ? 'bg-emerald-500/30 text-emerald-200' : 'bg-violet-500/30 text-violet-200'
                        }`}
                      >
                        {isGoal ? 'GOAL' : 'DROP'}
                      </span>
                    </Html>
                  )}
                </group>
              );
            })
          )}

          {/* Obstacles */}
          {scenario.obstacles.map((obs, idx) => {
            const [wx, wz] = gridToWorld(obs, scenario.width, scenario.height);
            return (
              <group key={idx} position={[wx, 0.42, wz]}>
                <RoundedBox args={[0.78, 0.72, 0.78]} radius={0.05}>
                  <meshStandardMaterial color="#1f293b" metalness={0.78} roughness={0.3} />
                </RoundedBox>
                <mesh position={[0, 0.37, 0]}>
                  <boxGeometry args={[0.68, 0.04, 0.68]} />
                  <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.65} />
                </mesh>
              </group>
            );
          })}

          {/* Remaining Battery Cells */}
          {state.remainingBatteries.map((bat, idx) => {
            const [wx, wz] = gridToWorld(bat, scenario.width, scenario.height);
            return (
              <group key={idx} position={[wx, 0.28, wz]}>
                <mesh>
                  <cylinderGeometry args={[0.2, 0.2, 0.36, 12]} />
                  <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.15} metalness={0.4} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.21, 0]}>
                  <cylinderGeometry args={[0.09, 0.09, 0.06, 12]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.85} />
                </mesh>
              </group>
            );
          })}

          {/* Delivered Battery Cells */}
          {state.droppedTiles.map((dt, idx) => {
            const [wx, wz] = gridToWorld(dt, scenario.width, scenario.height);
            return (
              <mesh key={idx} position={[wx + 0.22, 0.22, wz - 0.2]}>
                <cylinderGeometry args={[0.14, 0.14, 0.26, 12]} />
                <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.95} />
              </mesh>
            );
          })}

          <LabRobot state={state} scenario={scenario} reducedMotion={reducedMotion} />
          <LabCameraReset resetKey={resetKey} distance={camDist} />
          <OrbitControls
            makeDefault
            enablePan={false}
            minDistance={3.8}
            maxDistance={15}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={0.35}
            enableDamping={!reducedMotion}
          />
        </Canvas>
      </WebGLErrorBoundary>

      <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-700/70 bg-[#050c1f]/88 px-2.5 py-1 text-[11px] text-slate-200 backdrop-blur">
        <span className="font-mono text-cyan-300">
          ({state.x}, {state.y}) {state.facing}
        </span>
        <span className="text-slate-500">·</span>
        <span>Moves: {state.movesCount}</span>
        {state.carriedBatteries > 0 && (
          <>
            <span className="text-slate-500">·</span>
            <span className="text-emerald-300">Carrying: {state.carriedBatteries}</span>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setResetKey((k) => k + 1)}
        className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-[#050c1f]/88 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur hover:border-cyan-400/60"
      >
        <Crosshair className="h-3.5 w-3.5 text-cyan-300" />
        <span>Reset View</span>
      </button>

      {state.collided && state.collisionReason && (
        <div
          role="alert"
          className="absolute bottom-3 left-3 right-3 rounded-xl border border-rose-500/60 bg-rose-950/90 px-3 py-2 text-xs font-medium text-rose-100 backdrop-blur"
        >
          {state.collisionReason}
        </div>
      )}
    </div>
  );
}
