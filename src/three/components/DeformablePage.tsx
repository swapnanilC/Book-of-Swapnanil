import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { PageLink } from '../../data/bookData';
import { BOOK_DIM, clamp } from '../bookConstants';

interface DeformablePageProps {
  leafIndex: number;
  isTurned: boolean;
  isBookOpen: boolean;
  openProgressRef: React.MutableRefObject<number>;
  frontTexture: THREE.Texture;
  backTexture: THREE.Texture;
  frontLinks: PageLink[];
  backLinks: PageLink[];
  restYRight: number;
  restYLeft: number;
  reducedMotion: boolean;
  onTurnForward: () => void;
  onTurnBackward: () => void;
  onHoverLink: (link: PageLink | null) => void;
  onHoverCorner: (side: 'left' | 'right' | null) => void;
}

/**
 * A genuinely 3D physical turning book leaf with thickness (BoxGeometry),
 * real-time curved S-bend & corner-peel vertex deformation, dynamic normals,
 * shadow casting, and UV-raycasted clickable links & turn corners.
 */
export const DeformablePage: React.FC<DeformablePageProps> = ({
  leafIndex,
  isTurned,
  isBookOpen,
  openProgressRef,
  frontTexture,
  backTexture,
  frontLinks,
  backLinks,
  restYRight,
  restYLeft,
  reducedMotion,
  onTurnForward,
  onTurnBackward,
  onHoverLink,
  onHoverCorner,
}) => {
  const { PAGE_W, PAGE_H, LEAF_THICKNESS } = BOOK_DIM;
  const meshRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef<number>(isTurned ? 1 : 0);
  const turnDirRef = useRef<number>(1);
  const prevTargetRef = useRef<number>(isTurned ? 1 : 0);
  const needsInitRef = useRef<boolean>(true);

  const targetProgress = isTurned ? 1 : 0;
  if (targetProgress !== prevTargetRef.current) {
    turnDirRef.current = targetProgress > prevTargetRef.current ? 1 : -1;
    prevTargetRef.current = targetProgress;
  }

  // Create subdivided 3D BoxGeometry and record rest coordinates
  const { geometry, restCoords } = useMemo(() => {
    const geom = new THREE.BoxGeometry(PAGE_W, PAGE_H, LEAF_THICKNESS, 26, 10, 1);
    // Rotate so width is +X [0..PAGE_W], height is Z [-PAGE_H/2..+PAGE_H/2], thickness is Y
    geom.rotateX(-Math.PI / 2);
    geom.translate(PAGE_W / 2, 0, 0);

    const pos = geom.attributes.position as THREE.BufferAttribute;
    const rest = new Float32Array(pos.array.length);
    rest.set(pos.array);

    return { geometry: geom, restCoords: rest };
  }, [PAGE_W, PAGE_H, LEAF_THICKNESS]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  // 6 materials matching BoxGeometry face groups: 0..3 = thin ivory edges, 4 = recto (+Y), 5 = verso (-Y)
  const materials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      color: '#dfd0af',
      roughness: 0.88,
      metalness: 0.02,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      roughness: 0.86,
      metalness: 0.02,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: backTexture,
      roughness: 0.86,
      metalness: 0.02,
    });
    return [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat];
  }, [frontTexture, backTexture]);

  useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose());
    };
  }, [materials]);

  const applyDeformation = (p: number) => {
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    const dir = turnDirRef.current;
    const sinP = Math.sin(p * Math.PI);
    const baseTheta = p * Math.PI;
    const liftY = sinP * 0.07;

    for (let i = 0; i < count; i++) {
      const ox = restCoords[i * 3];
      const oy = restCoords[i * 3 + 1];
      const oz = restCoords[i * 3 + 2];

      const u = clamp(ox / PAGE_W, 0, 1);
      const vNorm = oz / (PAGE_H * 0.5); // -1 (top) to +1 (bottom)

      // Natural gutter arch near spine when resting flat on either side
      const restWeight = 1 - sinP;
      const gutterCurve = Math.sin(u * Math.PI * 1.4) * Math.exp(-u * 4.2) * 0.055 * restWeight;

      // Dynamic bending & corner peel while turning
      const lag = sinP * 0.48 * Math.pow(u, 1.25) * dir;
      const cornerTwist = sinP * 0.14 * u * (vNorm - 0.15) * dir;
      const theta = clamp(baseTheta - lag + cornerTwist, 0, Math.PI);

      // Gentle upward paper bow in the middle of the sheet
      const bow = sinP * Math.sin(u * Math.PI) * 0.08;

      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const nx = -sinT;
      const ny = cosT;

      const px = cosT * ox + nx * (oy + bow);
      const py = sinT * ox + ny * (oy + bow) + gutterCurve + liftY;

      pos.setXYZ(i, px, py, oz);
    }

    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  };

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    const target = isBookOpen ? targetProgress : 0;
    const speed = reducedMotion ? 16 : 3.4;
    const diff = target - progressRef.current;
    const isMoving = Math.abs(diff) > 0.0008;

    if (isMoving) {
      const step = Math.min(1, delta * speed);
      progressRef.current += diff * step;
      if (Math.abs(target - progressRef.current) < 0.001) {
        progressRef.current = target;
      }
      applyDeformation(progressRef.current);
    } else if (needsInitRef.current) {
      progressRef.current = target;
      applyDeformation(progressRef.current);
      needsInitRef.current = false;
    }

    // Interpolate vertical rest level between right stack and left stack
    const p = progressRef.current;
    const yBase = restYRight * (1 - p) + restYLeft * p;
    meshRef.current.position.y = yBase;

    // Hide turning leaves cleanly inside the closed book until cover lifts slightly
    meshRef.current.visible = openProgressRef.current > 0.04;
  });

  /** Converts raycast UV into normalized canvas coordinates and detects link hits */
  const findHitLink = (e: ThreeEvent<PointerEvent | MouseEvent>): PageLink | null => {
    if (!e.uv || !isBookOpen) return null;
    // Ignore links while leaf is mid-turn
    const p = progressRef.current;
    if (p > 0.05 && p < 0.95) return null;

    const faceSide = p < 0.5 ? 'front' : 'back';
    const links = faceSide === 'front' ? frontLinks : backLinks;
    const u = e.uv.x;
    const canvasY = 1 - e.uv.y; // Canvas Y is top-down

    for (const link of links) {
      if (!link.rect) continue;
      const { x, y, w, h } = link.rect;
      if (u >= x && u <= x + w && canvasY >= y && canvasY <= y + h) {
        return link;
      }
    }
    return null;
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isBookOpen) return;
    e.stopPropagation();

    const hitLink = findHitLink(e);
    if (hitLink) {
      onHoverLink(hitLink);
      onHoverCorner(null);
      return;
    }
    onHoverLink(null);

    if (e.uv) {
      const p = progressRef.current;
      if (p < 0.05 && e.uv.x > 0.62) {
        onHoverCorner('right');
        return;
      }
      if (p > 0.95 && e.uv.x < 0.38) {
        onHoverCorner('left');
        return;
      }
    }
    onHoverCorner(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!isBookOpen) return;
    e.stopPropagation();

    const hitLink = findHitLink(e);
    if (hitLink) {
      window.open(hitLink.url, '_blank', 'noopener,noreferrer');
      return;
    }

    const p = progressRef.current;
    if (p < 0.15) {
      onTurnForward();
    } else if (p > 0.85) {
      onTurnBackward();
    }
  };

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={materials}
      position={[0.02, restYRight, 0]}
      castShadow
      receiveShadow
      onPointerMove={handlePointerMove}
      onPointerOut={() => {
        onHoverLink(null);
        onHoverCorner(null);
      }}
      onClick={handleClick}
      name={`deformable-leaf-${leafIndex}`}
    />
  );
};
