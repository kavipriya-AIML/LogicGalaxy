import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export function CameraRig({
  targetPos,
  reducedMotion = false,
}: {
  targetPos: THREE.Vector3 | null;
  reducedMotion?: boolean;
}) {
  const { camera } = useThree();
  const defaultCamPos = new THREE.Vector3(0, 6.2, 13.5);
  const lookAtVec = new THREE.Vector3(0, 0, 0);

  useFrame(() => {
    const desiredPos = targetPos
      ? new THREE.Vector3(targetPos.x * 0.65 + 2.5, targetPos.y + 2.6, targetPos.z * 0.65 + 5.2)
      : defaultCamPos;
    const desiredLook = targetPos ?? lookAtVec;

    if (reducedMotion) {
      camera.position.copy(desiredPos);
      camera.lookAt(desiredLook);
      return;
    }

    camera.position.lerp(desiredPos, 0.055);
    camera.lookAt(desiredLook);
  });

  return null;
}
