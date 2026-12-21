import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Satellites({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const sat1 = useRef<THREE.Group>(null);
  const sat2 = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (sat1.current) {
      sat1.current.position.set(Math.cos(t * 0.45) * 4.2, Math.sin(t * 0.9) * 1.1 + 1.2, Math.sin(t * 0.45) * 4.2);
      sat1.current.rotation.y = t * 0.7;
    }
    if (sat2.current) {
      sat2.current.position.set(Math.cos(-t * 0.32 + 2) * 7.8, Math.cos(t * 0.6) * 1.4 - 0.8, Math.sin(-t * 0.32 + 2) * 7.8);
      sat2.current.rotation.y = -t * 0.5;
    }
  });

  const SatelliteMesh = () => (
    <group>
      <mesh>
        <boxGeometry args={[0.26, 0.18, 0.18]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[-0.36, 0, 0]}>
        <boxGeometry args={[0.38, 0.02, 0.22]} />
        <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.36, 0, 0]}>
        <boxGeometry args={[0.38, 0.02, 0.22]} />
        <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );

  return (
    <>
      <group ref={sat1} position={[4.2, 1.2, 0]}>
        <SatelliteMesh />
      </group>
      <group ref={sat2} position={[-6, -0.8, 4.5]}>
        <SatelliteMesh />
      </group>
    </>
  );
}
