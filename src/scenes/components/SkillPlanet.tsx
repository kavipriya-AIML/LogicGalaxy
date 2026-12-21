import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export interface SkillPlanetProps {
  slug: string;
  name: string;
  planetName: string;
  color: string;
  orbitRadius: number;
  orbitSpeed: number;
  initialAngle: number;
  selected: boolean;
  isSupported: boolean;
  completedCount?: number;
  reducedMotion?: boolean;
  lowGraphics?: boolean;
  onSelect: (slug: string, worldPos: THREE.Vector3) => void;
}

export function SkillPlanet({
  slug,
  name,
  planetName,
  color,
  orbitRadius,
  orbitSpeed,
  initialAngle,
  selected,
  isSupported,
  completedCount = 0,
  reducedMotion = false,
  lowGraphics = false,
  onSelect,
}: SkillPlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const planetRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(initialAngle);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!reducedMotion && !selected) {
      angleRef.current += delta * orbitSpeed;
    }
    const x = Math.cos(angleRef.current) * orbitRadius;
    const z = Math.sin(angleRef.current) * orbitRadius;
    const y = Math.sin(angleRef.current * 2) * 0.45;
    groupRef.current.position.set(x, y, z);

    if (planetRef.current && !reducedMotion) {
      planetRef.current.rotation.y += delta * 0.45;
    }
  });

  const radius = selected ? 0.78 : hovered ? 0.72 : 0.64;
  const segs = lowGraphics ? 14 : 28;

  return (
    <group>
      {/* Faint orbit ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[orbitRadius - 0.02, orbitRadius + 0.02, lowGraphics ? 48 : 96]} />
        <meshBasicMaterial color={color} transparent opacity={selected ? 0.45 : 0.16} side={THREE.DoubleSide} />
      </mesh>

      <group
        ref={groupRef}
        position={[
          Math.cos(initialAngle) * orbitRadius,
          Math.sin(initialAngle * 2) * 0.45,
          Math.sin(initialAngle) * orbitRadius,
        ]}
      >
        <mesh
          ref={planetRef}
          onClick={(e) => {
            e.stopPropagation();
            if (groupRef.current) {
              const world = new THREE.Vector3();
              groupRef.current.getWorldPosition(world);
              onSelect(slug, world);
            }
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
        >
          <sphereGeometry args={[radius, segs, segs]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={selected || hovered ? 0.55 : 0.25}
            roughness={0.32}
            metalness={0.2}
          />
        </mesh>

        {/* Evolving planetary structures unlocked by completed missions */}
        {completedCount >= 1 && (
          <mesh rotation={[Math.PI / 3, 0.3, 0]}>
            <torusGeometry args={[radius + 0.25, 0.03, 8, 32]} />
            <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={0.8} />
          </mesh>
        )}
        {completedCount >= 2 && (
          <mesh position={[0, radius + 0.18, 0]}>
            <coneGeometry args={[0.14, 0.32, 6]} />
            <meshStandardMaterial color="#e2e8f0" emissive={color} emissiveIntensity={0.7} />
          </mesh>
        )}
        {completedCount >= 3 && (
          <mesh position={[radius + 0.35, 0.15, 0]}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1} />
          </mesh>
        )}

        <Html position={[0, radius + 0.5, 0]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
          <div
            className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md transition ${
              selected
                ? 'border-cyan-300 bg-space-900/95 text-cyan-200 shadow-lg'
                : 'border-slate-500/30 bg-space-950/80 text-slate-200'
            }`}
          >
            <span className="font-semibold">{name}</span>
            <span className="ml-1.5 text-[10px] text-slate-400">· {planetName}</span>
            {!isSupported && (
              <span className="ml-1.5 rounded bg-slate-700/70 px-1 text-[9px] text-slate-300">Soon</span>
            )}
          </div>
        </Html>
      </group>
    </group>
  );
}
