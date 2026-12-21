import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { SkillLevel } from '../../types';

export interface CityDistrictData {
  slug: string;
  name: string;
  districtName: string;
  category: string;
  accentColor: string;
  isSupported: boolean;
  isSelectedInProfile: boolean;
  estimatedLevel: SkillLevel;
  hasCompletedAssessment: boolean;
  completedMissions: number;
  totalPlayableMissions: number;
  evidenceCount?: number;
  stage?: 1 | 2 | 3 | 4;
  hasWhatIfMastery: boolean;
  status: 'active' | 'unassessed' | 'unsupported';
  labRoute?: string | null;
  nextRecommendation: {
    label: string;
    to: string | null;
    detail: string;
  };
}

export function getDynamicDistrictPosition(index: number, total: number): [number, number, number] {
  if (total <= 1) return [0, 0, 1.8];
  if (total === 2) return [index === 0 ? -2.6 : 2.6, 0, 0.8];
  const radius = total <= 4 ? 3.15 : total <= 6 ? 3.55 : 4.25;
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
}

export const DISTRICT_LAYOUT: Record<string, [number, number, number]> = {
  python: [-3.1, 0, 1.2],
  sql: [3.1, 0, 1.2],
  javascript: [-3.35, 0, -2.05],
  java: [0, 0, -3.05],
  'machine-learning': [3.35, 0, -2.05],
};

const EXTRA_OUTPOST_SLOTS: Array<[number, number, number]> = [
  [-2.0, 0, 3.35],
  [0, 0, 3.55],
  [2.0, 0, 3.35],
];

export function getDistrictPosition(slug: string, extraIndex = 0): [number, number, number] {
  return DISTRICT_LAYOUT[slug] ?? EXTRA_OUTPOST_SLOTS[extraIndex % EXTRA_OUTPOST_SLOTS.length];
}

function DistrictFoundation({
  color,
  selected,
  status,
  radius = 1.52,
  sides = 6,
  onClick,
}: {
  color: string;
  selected: boolean;
  status: CityDistrictData['status'];
  radius?: number;
  sides?: number;
  onClick: () => void;
}) {
  const rimColor =
    status === 'active' ? color : status === 'unassessed' ? '#38bdf8' : '#475569';
  const rimOpacity = selected ? 0.95 : status === 'active' ? 0.72 : status === 'unassessed' ? 0.42 : 0.25;

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Plinth slab */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[radius, radius * 1.07, 0.16, sides]} />
        <meshStandardMaterial
          color={status === 'unsupported' ? '#131b2b' : '#10203a'}
          metalness={0.55}
          roughness={0.38}
        />
      </mesh>
      {/* Perimeter status ring */}
      <mesh position={[0, 0.165, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.84, radius * 0.95, sides]} />
        <meshBasicMaterial color={rimColor} transparent opacity={rimOpacity} side={THREE.DoubleSide} />
      </mesh>
      {/* Active selection halo */}
      {selected && (
        <mesh position={[0, 0.175, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.03, radius * 1.11, sides]} />
          <meshBasicMaterial color="#e2e8f0" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function PythonRobotLab({
  district,
  selected,
  reducedMotion,
  onSelect,
}: {
  district: CityDistrictData;
  selected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const haloRef = useRef<THREE.Mesh>(null);
  const done = district.completedMissions;
  const active = district.status === 'active';

  useFrame((_, dt) => {
    if (haloRef.current && !reducedMotion) {
      haloRef.current.rotation.z += dt * 0.65;
    }
  });

  return (
    <group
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
      <DistrictFoundation
        color="#22d3ee"
        selected={selected}
        status={district.status}
        radius={1.58}
        sides={6}
        onClick={onSelect}
      />

      {/* Starter Robotics Pad (Always present honestly at 0 missions) */}
      <RoundedBox args={[1.15, 0.28, 1.15]} radius={0.05} position={[0, 0.3, 0]}>
        <meshStandardMaterial
          color={active ? '#163554' : '#132540'}
          metalness={0.62}
          roughness={0.32}
        />
      </RoundedBox>
      <mesh position={[0, 0.455, 0]}>
        <boxGeometry args={[0.92, 0.04, 0.92]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={active ? 0.95 : 0.28}
        />
      </mesh>
      {/* Blueprint corner markers when 0 missions */}
      {done === 0 && (
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.88, 0.22, 0.88]} />
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.42} />
        </mesh>
      )}

      {/* Unlock 1+: Core Hexagonal Robotics Tower */}
      {done >= 1 && (
        <group position={[-0.1, 0.44, -0.05]}>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.42, 0.52, 1.44, 6]} />
            <meshStandardMaterial color="#1a3b5c" metalness={0.72} roughness={0.26} />
          </mesh>
          {[0.38, 0.78, 1.18].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.47, 0.48, 0.08, 6]} />
              <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.15} />
            </mesh>
          ))}
        </group>
      )}

      {/* Unlock 2+: Twin Automation Annex Wing + Skybridge */}
      {done >= 2 && (
        <group>
          <RoundedBox args={[0.56, 1.05, 0.56]} radius={0.05} position={[0.68, 0.68, 0.25]}>
            <meshStandardMaterial color="#1c3554" metalness={0.7} roughness={0.28} />
          </RoundedBox>
          <mesh position={[0.68, 1.08, 0.25]}>
            <boxGeometry args={[0.42, 0.08, 0.58]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.0} />
          </mesh>
          {/* Skybridge */}
          <mesh position={[0.3, 0.92, 0.1]} rotation={[0, -0.35, 0]}>
            <boxGeometry args={[0.55, 0.1, 0.2]} />
            <meshStandardMaterial color="#67e8f9" emissive="#0ea5e9" emissiveIntensity={0.7} />
          </mesh>
        </group>
      )}

      {/* Unlock 3+: Observatory Dome & Cooling Pylons */}
      {done >= 3 && (
        <group position={[-0.1, 1.88, -0.05]}>
          <mesh>
            <sphereGeometry args={[0.38, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial
              color="#22d3ee"
              transparent
              opacity={0.48}
              roughness={0.1}
              metalness={0.3}
              clearcoat={1}
            />
          </mesh>
          {[-0.68, 0.68].map((px) => (
            <mesh key={px} position={[px, -1.0, -0.45]}>
              <cylinderGeometry args={[0.07, 0.09, 0.9, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* Unlock 4+: Spire Crown & Telemetry Ring */}
      {done >= 4 && (
        <group position={[-0.1, 2.38, -0.05]}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.1, 0.65, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh ref={haloRef} position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.025, 8, 32]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.4} />
          </mesh>
        </group>
      )}

      {/* What-If Mastery Beacon */}
      {district.hasWhatIfMastery && (
        <mesh position={[-0.1, done >= 4 ? 2.75 : 2.25, -0.05]}>
          <octahedronGeometry args={[0.14]} />
          <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={1.6} />
        </mesh>
      )}
    </group>
  );
}

function SqlDatabaseCity({
  district,
  selected,
  reducedMotion,
  onSelect,
}: {
  district: CityDistrictData;
  selected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const done = district.completedMissions;
  const active = district.status === 'active';

  useFrame((_, dt) => {
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z -= dt * 0.55;
    }
  });

  return (
    <group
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
      <DistrictFoundation
        color="#a855f7"
        selected={selected}
        status={district.status}
        radius={1.58}
        sides={8}
        onClick={onSelect}
      />

      {/* Starter Schema Terminal Pad */}
      <RoundedBox args={[1.22, 0.26, 1.05]} radius={0.05} position={[0, 0.29, 0]}>
        <meshStandardMaterial
          color={active ? '#2b1c4d' : '#1b1d36'}
          metalness={0.62}
          roughness={0.34}
        />
      </RoundedBox>
      <mesh position={[0, 0.435, 0]}>
        <boxGeometry args={[1.0, 0.04, 0.82]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#a855f7"
          emissiveIntensity={active ? 0.9 : 0.25}
        />
      </mesh>
      {done === 0 && (
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.92, 0.22, 0.78]} />
          <meshBasicMaterial color="#c084fc" wireframe transparent opacity={0.4} />
        </mesh>
      )}

      {/* Unlock 1+: Layered Data Vault Monolith */}
      {done >= 1 && (
        <group position={[0.08, 0.42, -0.06]}>
          {[0, 1, 2].map((tier) => (
            <group key={tier} position={[0, tier * 0.42 + 0.18, 0]}>
              <RoundedBox args={[0.95 - tier * 0.1, 0.28, 0.82 - tier * 0.08]} radius={0.04}>
                <meshStandardMaterial color="#271c47" metalness={0.74} roughness={0.28} />
              </RoundedBox>
              <mesh position={[0, 0.155, 0]}>
                <boxGeometry args={[0.82 - tier * 0.1, 0.035, 0.72 - tier * 0.08]} />
                <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.15} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Unlock 2+: Secondary Indexed Vault Tower + Conduit */}
      {done >= 2 && (
        <group>
          <RoundedBox args={[0.52, 1.38, 0.52]} radius={0.04} position={[-0.7, 0.85, 0.22]}>
            <meshStandardMaterial color="#241b40" metalness={0.75} roughness={0.26} />
          </RoundedBox>
          <mesh position={[-0.7, 0.95, 0.49]}>
            <boxGeometry args={[0.14, 1.05, 0.03]} />
            <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={1.3} />
          </mesh>
          <mesh position={[-0.32, 0.9, 0.12]}>
            <boxGeometry args={[0.5, 0.08, 0.18]} />
            <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={0.85} />
          </mesh>
        </group>
      )}

      {/* Unlock 3+: Analytics High-Rise Core */}
      {done >= 3 && (
        <group position={[0.08, 1.66, -0.06]}>
          <RoundedBox args={[0.54, 0.92, 0.54]} radius={0.05} position={[0, 0.46, 0]}>
            <meshStandardMaterial color="#312059" metalness={0.78} roughness={0.24} />
          </RoundedBox>
          <mesh position={[0, 0.46, 0.28]}>
            <boxGeometry args={[0.3, 0.65, 0.03]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
          </mesh>
        </group>
      )}

      {/* Unlock 4+: Twin Crown Pylons & Floating Query Ring */}
      {done >= 4 && (
        <group position={[0.08, 2.55, -0.06]}>
          {[-0.18, 0.18].map((px) => (
            <mesh key={px} position={[px, 0.22, 0]}>
              <boxGeometry args={[0.06, 0.52, 0.06]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
          <mesh ref={ringRef} position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.48, 0.025, 8, 32]} />
            <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={1.45} />
          </mesh>
        </group>
      )}

      {district.hasWhatIfMastery && (
        <mesh position={[0.08, done >= 4 ? 3.12 : 2.35, -0.06]}>
          <octahedronGeometry args={[0.14]} />
          <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={1.6} />
        </mesh>
      )}
    </group>
  );
}

function FutureDistrict({
  district,
  selected,
  onSelect,
}: {
  district: CityDistrictData;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <group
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
      <DistrictFoundation
        color="#64748b"
        selected={selected}
        status="unsupported"
        radius={1.22}
        sides={6}
        onClick={onSelect}
      />

      {district.slug === 'javascript' && (
        <group position={[0, 0.2, 0]}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.72, 0.82, 0.22, 16]} />
            <meshStandardMaterial color="#1b2434" metalness={0.4} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <sphereGeometry args={[0.62, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color="#64748b" wireframe transparent opacity={0.55} />
          </mesh>
        </group>
      )}

      {district.slug === 'java' && (
        <group position={[0, 0.2, 0]}>
          <RoundedBox args={[1.25, 0.36, 0.88]} radius={0.04} position={[0, 0.18, 0]}>
            <meshStandardMaterial color="#1a2232" metalness={0.45} roughness={0.55} />
          </RoundedBox>
          {[-0.48, 0.48].map((gx) => (
            <mesh key={gx} position={[gx, 0.56, 0]}>
              <boxGeometry args={[0.08, 0.52, 0.08]} />
              <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 0.82, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.12]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      )}

      {district.slug === 'machine-learning' && (
        <group position={[0, 0.2, 0]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.56, 0.72, 0.36, 8]} />
            <meshStandardMaterial color="#192434" metalness={0.45} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.65, 0]} rotation={[0.45, 0.4, 0]}>
            <cylinderGeometry args={[0.52, 0.12, 0.22, 16, 1, true]} />
            <meshStandardMaterial
              color="#64748b"
              wireframe
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {!['javascript', 'java', 'machine-learning'].includes(district.slug) && (
        <RoundedBox args={[0.8, 0.26, 0.8]} radius={0.04} position={[0, 0.3, 0]}>
          <meshStandardMaterial color="#192334" metalness={0.4} roughness={0.55} />
        </RoundedBox>
      )}
    </group>
  );
}

function AvenueConduit({
  from,
  to,
  active,
  color,
  reducedMotion,
}: {
  from: [number, number, number];
  to: [number, number, number];
  active: boolean;
  color: string;
  reducedMotion: boolean;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const curve = useMemo(
    () =>
      new THREE.LineCurve3(
        new THREE.Vector3(from[0], 0.05, from[2]),
        new THREE.Vector3(to[0], 0.05, to[2])
      ),
    [from, to]
  );

  useFrame(({ clock }) => {
    if (!pulseRef.current || !active) return;
    const t = reducedMotion ? 0.5 : (clock.elapsedTime * 0.28) % 1;
    curve.getPointAt(t, pulseRef.current.position);
    pulseRef.current.position.y = 0.09;
  });

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 12, 0.06, 6, false]} />
        <meshStandardMaterial
          color={active ? color : '#1b2840'}
          emissive={active ? color : '#0b1424'}
          emissiveIntensity={active ? 0.9 : 0.15}
        />
      </mesh>
      {active && (
        <mesh ref={pulseRef}>
          <boxGeometry args={[0.16, 0.08, 0.16]} />
          <meshStandardMaterial color="#e0f2fe" emissive={color} emissiveIntensity={1.6} />
        </mesh>
      )}
    </group>
  );
}

function CityCameraRig({
  focusPos,
  resetKey,
  userInteracting,
  reducedMotion,
}: {
  focusPos: [number, number, number] | null;
  resetKey: number;
  userInteracting: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desiredCam = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const transitioning = useRef(true);
  const x = focusPos?.[0];
  const z = focusPos?.[2];

  useEffect(() => {
    userInteracting.current = false;
    transitioning.current = true;
  }, [x, z, resetKey, reducedMotion, userInteracting]);

  useFrame(({ controls }, dt) => {
    if (!transitioning.current || userInteracting.current) return;
    if (focusPos) {
      desiredLook.set(focusPos[0] * 0.68, 0.75, focusPos[2] * 0.68);
      desiredCam.set(focusPos[0] * 0.55 + 1.6, 5.4, focusPos[2] * 0.55 + 7.4);
    } else {
      desiredLook.set(0, 0.45, -0.2);
      desiredCam.set(0, 9.2, 15);
    }

    const orbit = controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-2.8 * dt);
    camera.position.lerp(desiredCam, alpha);
    if (orbit?.target) {
      orbit.target.lerp(desiredLook, alpha);
      orbit.update();
    } else {
      camera.lookAt(desiredLook);
    }
    if (camera.position.distanceToSquared(desiredCam) < 0.001) transitioning.current = false;
  });

  return null;
}

function DynamicSkillDistrict({
  district,
  selected,
  onSelect,
}: {
  district: CityDistrictData;
  selected: boolean;
  onSelect: () => void;
}) {
  const stage =
    district.stage ??
    (district.completedMissions >= 3
      ? 4
      : district.completedMissions >= 1
      ? 3
      : district.hasCompletedAssessment
      ? 2
      : 1);
  return (
    <group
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
      <DistrictFoundation
        color={district.accentColor}
        selected={selected}
        status={district.status}
        radius={1.4}
        sides={6}
        onClick={onSelect}
      />
      <RoundedBox args={[1.05, 0.24, 1.05]} radius={0.04} position={[0, 0.28, 0]}>
        <meshStandardMaterial color="#132642" metalness={0.58} roughness={0.35} />
      </RoundedBox>
      {stage === 1 && (
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.78, 0.2, 0.78]} />
          <meshBasicMaterial color={district.accentColor} wireframe transparent opacity={0.45} />
        </mesh>
      )}
      {stage >= 2 && (
        <group>
          <RoundedBox args={[0.88, 0.65, 0.88]} radius={0.05} position={[0, 0.72, 0]}>
            <meshStandardMaterial color="#193354" metalness={0.65} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 1.06, 0]}>
            <boxGeometry args={[0.72, 0.05, 0.72]} />
            <meshStandardMaterial color={district.accentColor} emissive={district.accentColor} emissiveIntensity={0.85} />
          </mesh>
        </group>
      )}
      {stage >= 3 && (
        <group>
          <RoundedBox args={[0.48, 1.15, 0.48]} radius={0.04} position={[0.48, 0.82, -0.15]}>
            <meshStandardMaterial color="#1f3b61" metalness={0.72} roughness={0.26} />
          </RoundedBox>
          <mesh position={[-0.36, 0.9, 0.25]}>
            <cylinderGeometry args={[0.18, 0.22, 0.95, 8]} />
            <meshStandardMaterial color="#1b3352" metalness={0.7} roughness={0.28} />
          </mesh>
        </group>
      )}
      {stage >= 4 && (
        <group position={[0, 1.55, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.04, 0.16, 0.75, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <octahedronGeometry args={[0.16]} />
            <meshStandardMaterial color={district.accentColor} emissive={district.accentColor} emissiveIntensity={1.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function CityDistricts({
  districts,
  selectedSlug,
  resetKey = 0,
  userInteracting,
  onSelect,
  reducedMotion,
}: {
  districts: CityDistrictData[];
  selectedSlug: string | null;
  resetKey?: number;
  userInteracting: React.MutableRefObject<boolean>;
  onSelect: (slug: string) => void;
  reducedMotion: boolean;
}) {
  const selectedIdx = districts.findIndex((d) => d.slug === selectedSlug);
  const focusPos =
    selectedIdx >= 0 ? getDynamicDistrictPosition(selectedIdx, districts.length) : null;

  return (
    <>
      <color attach="background" args={['#050a18']} />
      <fog attach="fog" args={['#050a18', 21, 38]} />

      {/* Balanced architectural twilight lighting */}
      <hemisphereLight args={['#93c5fd', '#091022', 0.62]} />
      <directionalLight position={[8, 12, 7]} intensity={1.7} color="#e0f2fe" />
      <directionalLight position={[-9, 6, -7]} intensity={1.05} color="#a855f7" />

      {/* Tiered deep-navy city deck */}
      <mesh position={[0, -0.32, 0]}>
        <cylinderGeometry args={[6.4, 6.85, 0.45, 8]} />
        <meshStandardMaterial color="#091326" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.95, 6.12, 8]} />
        <meshBasicMaterial color="#1e3a5f" side={THREE.DoubleSide} />
      </mesh>
      <gridHelper args={[10.8, 22, '#142b47', '#0c1c32']} position={[0, -0.085, 0]} />

      {/* Central Civic Hub Plaza */}
      <group position={[0, 0, 0.15]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.92, 1.04, 0.2, 8]} />
          <meshStandardMaterial color="#132642" metalness={0.68} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.64, 0.74, 8]} />
          <meshBasicMaterial color="#22d3ee" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.18, 0.34, 0.52, 8]} />
          <meshStandardMaterial color="#1e3a5f" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.84, 0]}>
          <octahedronGeometry args={[0.18]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.1} />
        </mesh>
      </group>

      {/* Districts + Avenues generated dynamically from selected student skills */}
      {districts.map((district, idx) => {
        const pos = getDynamicDistrictPosition(idx, districts.length);
        const isSelected = selectedSlug === district.slug;
        const stage = district.stage ?? 1;
        const labelY = stage >= 4 ? 2.6 : stage >= 3 ? 2.05 : stage >= 2 ? 1.65 : 1.15;

        return (
          <group key={district.slug}>
            <AvenueConduit
              from={[0, 0, 0.15]}
              to={pos}
              active={district.status === 'active'}
              color={district.accentColor}
              reducedMotion={reducedMotion}
            />
            <group position={pos}>
              {district.slug === 'python' ? (
                <PythonRobotLab
                  district={district}
                  selected={isSelected}
                  reducedMotion={reducedMotion}
                  onSelect={() => onSelect(district.slug)}
                />
              ) : district.slug === 'sql' ? (
                <SqlDatabaseCity
                  district={district}
                  selected={isSelected}
                  reducedMotion={reducedMotion}
                  onSelect={() => onSelect(district.slug)}
                />
              ) : district.isSupported ? (
                <DynamicSkillDistrict
                  district={district}
                  selected={isSelected}
                  onSelect={() => onSelect(district.slug)}
                />
              ) : (
                <FutureDistrict
                  district={district}
                  selected={isSelected}
                  onSelect={() => onSelect(district.slug)}
                />
              )}

              <Html position={[0, labelY, 0]} center style={{ pointerEvents: 'none' }}>
                <div
                  className={`whitespace-nowrap rounded-lg border px-2 py-0.5 text-center backdrop-blur-md transition ${
                    isSelected
                      ? 'border-cyan-300 bg-[#050d20]/95 text-white shadow-lg'
                      : district.status === 'active'
                      ? 'border-cyan-500/45 bg-[#050d20]/88 text-cyan-100'
                      : district.status === 'unassessed'
                      ? 'border-sky-500/35 bg-[#060f24]/85 text-slate-200'
                      : 'border-slate-700/70 bg-[#070d1d]/80 text-slate-400'
                  }`}
                >
                  <div className="text-[11px] font-bold leading-tight">{district.name}</div>
                  <div className="text-[9px] leading-tight opacity-85">
                    {district.status === 'unsupported'
                      ? 'Coming Soon'
                      : `Stage ${stage}/4 · ${district.estimatedLevel}`}
                  </div>
                </div>
              </Html>
            </group>
          </group>
        );
      })}

      <CityCameraRig
        focusPos={focusPos}
        resetKey={resetKey}
        userInteracting={userInteracting}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
