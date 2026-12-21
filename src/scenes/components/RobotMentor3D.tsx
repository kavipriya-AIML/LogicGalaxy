import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type RobotMood = 'idle' | 'happy' | 'thinking' | 'celebrating';

export function RobotMentor3D({
  position = [0, 0, 0],
  scale = 1,
  mood = 'idle',
  reducedMotion = false,
}: {
  position?: [number, number, number];
  scale?: number;
  mood?: RobotMood;
  reducedMotion?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (reducedMotion) {
      groupRef.current.position.set(position[0], position[1], position[2]);
      return;
    }

    const t = clock.getElapsedTime();
    const bobAmp = mood === 'celebrating' ? 0.22 : 0.09;
    const bobSpeed = mood === 'celebrating' ? 6 : 2.4;
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, position[0], 0.14);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, position[2], 0.14);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      position[1] + Math.sin(t * bobSpeed) * bobAmp,
      0.16
    );

    if (headRef.current) {
      headRef.current.rotation.y = mood === 'thinking' ? Math.sin(t * 1.6) * 0.3 : Math.sin(t * 0.9) * 0.12;
      headRef.current.rotation.z = mood === 'thinking' ? 0.12 : 0;
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (mood === 'celebrating' || mood === 'happy') {
        leftArmRef.current.rotation.z = 2.4 + Math.sin(t * 7) * 0.25;
        rightArmRef.current.rotation.z = -2.4 - Math.sin(t * 7) * 0.25;
      } else {
        leftArmRef.current.rotation.z = 0.25 + Math.sin(t * 2) * 0.08;
        rightArmRef.current.rotation.z = -0.25 - Math.sin(t * 2) * 0.08;
      }
    }
  });

  const visorColor =
    mood === 'celebrating' || mood === 'happy'
      ? '#34d399'
      : mood === 'thinking'
      ? '#fbbf24'
      : '#22d3ee';

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Hover thruster ring */}
      <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.04, 10, 24]} />
        <meshStandardMaterial color={visorColor} emissive={visorColor} emissiveIntensity={1.2} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.62, 0.68, 0.45]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Chest energy core */}
      <mesh position={[0, 0.04, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 18]} />
        <meshStandardMaterial color={visorColor} emissive={visorColor} emissiveIntensity={1.1} />
      </mesh>

      {/* Left & Right Arms */}
      <mesh ref={leftArmRef} position={[-0.44, 0.06, 0]}>
        <capsuleGeometry args={[0.08, 0.34, 6, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.44, 0.06, 0]}>
        <capsuleGeometry args={[0.08, 0.34, 6, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Head */}
      <group ref={headRef} position={[0, 0.62, 0]}>
        <mesh>
          <boxGeometry args={[0.56, 0.44, 0.44]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.25} roughness={0.25} />
        </mesh>
        {/* Visor */}
        <mesh position={[0, 0, 0.23]}>
          <boxGeometry args={[0.42, 0.22, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.8} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.1, 0.01, 0.255]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={visorColor} emissive={visorColor} emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0.1, 0.01, 0.255]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={visorColor} emissive={visorColor} emissiveIntensity={1.5} />
        </mesh>
        {/* Antenna */}
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.3} />
        </mesh>
      </group>
    </group>
  );
}
