import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { TutorState } from '../types';
import { TutorAvatar } from '../components/tutor/TutorAvatar';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

interface LiveTutorTeacher3DProps {
  state: TutorState;
  mouthLevel?: number; // 0..1 synced with speech cadence
  reducedMotion?: boolean;
  lowGraphics?: boolean;
  className?: string;
}

function checkWebGLSupport(): boolean {
  try {
    if (typeof document === 'undefined') return false;
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface RobotMeshProps {
  state: TutorState;
  mouthLevel: number;
  reducedMotion: boolean;
}

function RobotTeacherRig({ state, mouthLevel, reducedMotion }: RobotMeshProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const headRef = useRef<THREE.Group | null>(null);
  const leftArmRef = useRef<THREE.Group | null>(null);
  const rightArmRef = useRef<THREE.Group | null>(null);
  const leftEyeRef = useRef<THREE.Mesh | null>(null);
  const rightEyeRef = useRef<THREE.Mesh | null>(null);
  const mouthRef = useRef<THREE.Mesh | null>(null);
  const antennaTipRef = useRef<THREE.Mesh | null>(null);

  const isSpeaking = state === 'speaking';
  const isListening = state === 'listening';
  const isThinking = state === 'thinking';

  const statusColor = useMemo(() => {
    if (isSpeaking) return '#34d399';
    if (isListening) return '#fb7185';
    if (isThinking) return '#c084fc';
    if (state === 'paused') return '#fbbf24';
    return '#22d3ee';
  }, [isSpeaking, isListening, isThinking, state]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const activeMotion = !reducedMotion;

    // Gentle idle breathing
    if (rootRef.current) {
      rootRef.current.position.y = activeMotion ? Math.sin(t * 1.4) * 0.045 - 0.1 : -0.1;
    }

    // Natural head nod/tilt
    if (headRef.current) {
      if (!activeMotion) {
        headRef.current.rotation.set(0, 0, 0);
      } else if (isSpeaking) {
        headRef.current.rotation.x = Math.sin(t * 3.4) * 0.06 - 0.03;
        headRef.current.rotation.y = Math.sin(t * 1.7) * 0.11;
        headRef.current.rotation.z = Math.sin(t * 1.2) * 0.04;
      } else if (isListening) {
        headRef.current.rotation.x = -0.05;
        headRef.current.rotation.y = Math.sin(t * 0.8) * 0.05;
        headRef.current.rotation.z = 0.09;
      } else if (isThinking) {
        headRef.current.rotation.x = -0.08;
        headRef.current.rotation.y = Math.sin(t * 1.2) * 0.15;
        headRef.current.rotation.z = -0.06;
      } else {
        headRef.current.rotation.x = Math.sin(t * 0.9) * 0.025;
        headRef.current.rotation.y = Math.sin(t * 0.65) * 0.06;
        headRef.current.rotation.z = 0;
      }
    }

    // Explaining hand gestures toward the classroom board
    if (rightArmRef.current) {
      if (!activeMotion) {
        rightArmRef.current.rotation.set(0, 0, -0.2);
      } else if (isSpeaking) {
        rightArmRef.current.rotation.x = -0.55 + Math.sin(t * 3.2) * 0.22;
        rightArmRef.current.rotation.z = -0.35 + Math.cos(t * 2.5) * 0.14;
      } else if (isThinking) {
        rightArmRef.current.rotation.x = -0.85;
        rightArmRef.current.rotation.z = -0.1;
      } else {
        rightArmRef.current.rotation.x = Math.sin(t * 1.1) * 0.06;
        rightArmRef.current.rotation.z = -0.22;
      }
    }

    if (leftArmRef.current) {
      if (!activeMotion) {
        leftArmRef.current.rotation.set(0, 0, 0.2);
      } else if (isSpeaking) {
        leftArmRef.current.rotation.x = -0.28 + Math.cos(t * 2.7) * 0.16;
        leftArmRef.current.rotation.z = 0.26 + Math.sin(t * 2.1) * 0.08;
      } else {
        leftArmRef.current.rotation.x = Math.cos(t * 1.0) * 0.05;
        leftArmRef.current.rotation.z = 0.22;
      }
    }

    // Occasional natural eye blink
    const blinkCycle = t % 4.2;
    const eyeScaleY = activeMotion && blinkCycle > 4.02 && blinkCycle < 4.18 ? 0.12 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;

    // Mouth height synced approximately with speech cadence
    if (mouthRef.current) {
      const m = isSpeaking ? Math.max(0.35, Math.min(2.6, 0.55 + mouthLevel * 2.0)) : 0.35;
      mouthRef.current.scale.y = activeMotion ? m : isSpeaking ? 1.2 : 0.35;
    }

    // Antenna tip pulse
    if (antennaTipRef.current) {
      const pulse = activeMotion && (isSpeaking || isListening || isThinking)
        ? 1 + Math.sin(t * 5) * 0.12
        : 1;
      antennaTipRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.1, 0]}>
      {/* Classroom Stage Pedestal */}
      <mesh position={[0, -1.25, 0]}>
        <cylinderGeometry args={[1.05, 1.22, 0.22, 32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, -1.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, 1.02, 48]} />
        <meshBasicMaterial color={statusColor} transparent opacity={0.65} />
      </mesh>

      {/* Torso */}
      <RoundedBox args={[0.96, 1.05, 0.62]} radius={0.18} smoothness={4} position={[0, -0.35, 0]}>
        <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.32} />
      </RoundedBox>
      {/* Chest screen */}
      <RoundedBox args={[0.56, 0.38, 0.06]} radius={0.05} position={[0, -0.22, 0.31]}>
        <meshStandardMaterial color="#082f49" emissive={statusColor} emissiveIntensity={isSpeaking ? 0.55 : 0.25} />
      </RoundedBox>
      {/* Waist / Base support */}
      <mesh position={[0, -0.96, 0]}>
        <cylinderGeometry args={[0.24, 0.34, 0.32, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.64, -0.02, 0]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#6366f1" metalness={0.4} roughness={0.35} />
        </mesh>
        <RoundedBox args={[0.22, 0.66, 0.22]} radius={0.09} position={[-0.02, -0.38, 0.04]}>
          <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.35} />
        </RoundedBox>
        <mesh position={[-0.02, -0.74, 0.08]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Right Arm (explaining / gesturing toward mini board) */}
      <group ref={rightArmRef} position={[0.64, -0.02, 0]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#6366f1" metalness={0.4} roughness={0.35} />
        </mesh>
        <RoundedBox args={[0.22, 0.66, 0.22]} radius={0.09} position={[0.02, -0.38, 0.04]}>
          <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0.02, -0.74, 0.08]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={0.45} />
        </mesh>
      </group>

      {/* Neck */}
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.14, 0.16, 0.22, 20]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.78, 0]}>
        <RoundedBox args={[1.16, 0.86, 0.76]} radius={0.22} smoothness={4}>
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.28} />
        </RoundedBox>
        {/* Ear rings */}
        <mesh position={[-0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.12, 20]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#7c3aed" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.12, 20]} />
          <meshStandardMaterial color="#8b5cf6" emissive="#7c3aed" emissiveIntensity={0.35} />
        </mesh>
        {/* Visor */}
        <RoundedBox args={[0.9, 0.52, 0.08]} radius={0.12} position={[0, 0.04, 0.36]}>
          <meshStandardMaterial color="#082f49" metalness={0.2} roughness={0.15} />
        </RoundedBox>
        {/* Expressive Eyes */}
        <mesh ref={leftEyeRef} position={[-0.22, 0.12, 0.42]}>
          <sphereGeometry args={[0.095, 18, 18]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.22, 0.12, 0.42]}>
          <sphereGeometry args={[0.095, 18, 18]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
        {/* Speech-Synced Mouth Bar */}
        <mesh ref={mouthRef} position={[0, -0.11, 0.42]}>
          <boxGeometry args={[0.34, 0.06, 0.03]} />
          <meshBasicMaterial color={isSpeaking ? '#34d399' : '#67e8f9'} />
        </mesh>
        {/* Antenna */}
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.32, 12]} />
          <meshStandardMaterial color="#67e8f9" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh ref={antennaTipRef} position={[0, 0.76, 0]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Small Holographic Classroom Slate beside the teacher */}
      <group position={[1.45, 0.25, -0.15]} rotation={[0, -0.35, 0]}>
        <RoundedBox args={[0.92, 0.72, 0.04]} radius={0.05}>
          <meshStandardMaterial
            color="#0c4a6e"
            emissive="#0ea5e9"
            emissiveIntensity={isSpeaking ? 0.38 : 0.16}
            transparent
            opacity={0.78}
          />
        </RoundedBox>
        <mesh position={[0, 0.14, 0.03]}>
          <boxGeometry args={[0.64, 0.06, 0.01]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
        <mesh position={[-0.08, -0.02, 0.03]}>
          <boxGeometry args={[0.48, 0.05, 0.01]} />
          <meshBasicMaterial color="#c084fc" />
        </mesh>
        <mesh position={[-0.12, -0.16, 0.03]}>
          <boxGeometry args={[0.4, 0.05, 0.01]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Lightweight React Three Fiber 3D Robot Teacher for the Live Tutor classroom.
 * Automatically falls back to the clean 2D TutorAvatar when WebGL is unavailable or lowGraphics is enabled.
 */
export function LiveTutorTeacher3D({
  state,
  mouthLevel = 0,
  reducedMotion = false,
  lowGraphics = false,
  className = '',
}: LiveTutorTeacher3DProps) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(checkWebGLSupport());
  }, []);

  const fallback2D = (
    <div
      className={`flex h-full min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-space-950 via-space-900 to-violet-950/60 p-6 text-center ${className}`}
    >
      <TutorAvatar
        avatarMode="robot"
        state={state}
        mouthLevel={mouthLevel}
        reducedMotion={reducedMotion}
      />
      <div className="space-y-0.5 text-xs text-slate-300">
        <div className="font-bold text-white">2D Classroom Teacher Mode</div>
        <div className="text-[11px] text-slate-400">
          {lowGraphics
            ? 'Low Graphics mode is active. All lessons, visuals, and voice controls remain enabled.'
            : 'WebGL is unavailable on this browser. All teaching features work identically in 2D.'}
        </div>
      </div>
    </div>
  );

  if (lowGraphics || !webglOk) {
    return fallback2D;
  }

  return (
    <WebGLErrorBoundary fallback={fallback2D}>
      <div
        className={`relative h-[280px] w-full overflow-hidden rounded-2xl border border-cyan-500/35 bg-gradient-to-b from-space-950 via-[#0a1230] to-space-950 sm:h-[320px] ${className}`}
        role="img"
        aria-label={`Interactive 3D LogicGalaxy Robot Teacher — ${state}`}
      >
        <Canvas
          camera={{ position: [0.35, 0.55, 4.35], fov: 38 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, powerPreference: 'low-power' }}
        >
          <ambientLight intensity={0.75} />
          <directionalLight position={[3, 4, 4]} intensity={1.3} color="#e0f2fe" />
          <pointLight position={[-3, 2, 2]} intensity={0.9} color="#8b5cf6" />
          <pointLight position={[2, 1, 2]} intensity={0.65} color="#22d3ee" />
          <RobotTeacherRig state={state} mouthLevel={mouthLevel} reducedMotion={reducedMotion} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 1.85}
            minAzimuthAngle={-0.65}
            maxAzimuthAngle={0.65}
          />
        </Canvas>
        <div className="pointer-events-none absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold text-slate-200 backdrop-blur-sm">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              state === 'speaking'
                ? 'bg-emerald-400'
                : state === 'listening'
                ? 'bg-rose-400'
                : state === 'thinking'
                ? 'bg-violet-400'
                : 'bg-cyan-400'
            }`}
          />
          <span className="capitalize">3D AI Teacher · {state}</span>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
