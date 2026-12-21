import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function CentralPlanet({
  reducedMotion = false,
  lowGraphics = false,
}: {
  reducedMotion?: boolean;
  lowGraphics?: boolean;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (coreRef.current) coreRef.current.rotation.y += delta * 0.18;
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.08;
  });

  const segments = lowGraphics ? 18 : 36;

  return (
    <group position={[0, 0, 0]}>
      {/* Core glowing planet */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[1.65, segments, segments]} />
        <meshStandardMaterial
          color="#4338ca"
          emissive="#3b0764"
          emissiveIntensity={0.6}
          roughness={0.35}
          metalness={0.25}
        />
      </mesh>

      {/* Atmospheric halo */}
      <mesh scale={1.14}>
        <sphereGeometry args={[1.65, segments, segments]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.1} wireframe={lowGraphics} />
      </mesh>

      {/* Tilted holographic ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[2.65, 0.06, 12, lowGraphics ? 36 : 72]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Secondary outer accent ring */}
      <mesh rotation={[-Math.PI / 2.9, -0.2, 0]}>
        <torusGeometry args={[3.05, 0.03, 10, lowGraphics ? 32 : 64]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.75} />
      </mesh>
    </group>
  );
}
