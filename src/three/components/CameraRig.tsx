import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface CameraRigProps {
  isOpen: boolean;
  isMobile: boolean;
  mobileSide: 'left' | 'right';
  resetSignal: number;
  zoomCommand: { id: number; delta: number };
  reducedMotion: boolean;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  isOpen,
  isMobile,
  mobileSide,
  resetSignal,
  zoomCommand,
  reducedMotion,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  const desiredPos = useRef(new THREE.Vector3(1.35, 3.85, 3.75));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.24, 0.05));
  const isAnimating = useRef(true);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isMobile && aspect < 0.8 ? 46 : 36;
      if (camera.fov !== targetFov) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }

    if (!isOpen) {
      if (isMobile) {
        desiredPos.current.set(1.25, 4.6, 4.8);
        desiredTarget.current.set(0, 0.2, 0.05);
      } else {
        desiredPos.current.set(1.35, 3.85, 3.75);
        desiredTarget.current.set(0, 0.24, 0.05);
      }
    } else if (isMobile) {
      const tx = mobileSide === 'left' ? -1.04 : 1.04;
      // Pull back cleanly so the entire page width + leather border fits inside 390px
      desiredPos.current.set(tx, 5.45, 2.75);
      desiredTarget.current.set(tx, 0.14, 0.02);
    } else {
      desiredPos.current.set(0, 5.15, 2.75);
      desiredTarget.current.set(0, 0.14, 0.02);
    }
    isAnimating.current = true;
  }, [isOpen, isMobile, mobileSide, resetSignal, camera, size.width, size.height]);

  // Handle explicit zoom +/- buttons
  useEffect(() => {
    if (zoomCommand.id === 0 || !controlsRef.current) return;
    const target = controlsRef.current.target;
    const offset = camera.position.clone().sub(target);
    const currentDist = offset.length();
    const nextDist = Math.max(2.6, Math.min(9.5, currentDist + zoomCommand.delta));
    offset.setLength(nextDist);
    desiredPos.current.copy(target).add(offset);
    desiredTarget.current.copy(target);
    isAnimating.current = true;
  }, [zoomCommand, camera]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;

    const factor = reducedMotion ? 1 : Math.min(1, delta * 3.8);
    camera.position.lerp(desiredPos.current, factor);
    controlsRef.current.target.lerp(desiredTarget.current, factor);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.015 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.015
    ) {
      camera.position.copy(desiredPos.current);
      controlsRef.current.target.copy(desiredTarget.current);
      controlsRef.current.update();
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={2.6}
      maxDistance={9.5}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI / 2 - 0.14}
      minAzimuthAngle={-Math.PI * 0.48}
      maxAzimuthAngle={Math.PI * 0.48}
      rotateSpeed={0.68}
      zoomSpeed={0.75}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
};
