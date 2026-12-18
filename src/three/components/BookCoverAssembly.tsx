import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BOOK_DIM } from '../bookConstants';
import { CoverLeatherSet } from '../textures/leatherTexture';

/**
 * Builds a rounded-outer-corner hardcover board geometry (spine edge sharp at X=0,
 * outer fore-edge corners rounded) with normalized [0..1] UVs for crisp leather + gold leaf maps.
 */
export function createBookBoardGeometry(width: number, height: number, thickness: number): THREE.ExtrudeGeometry {
  const r = 0.065; // corner radius on fore-edge
  const hw = width;
  const hh = height / 2;

  const shape = new THREE.Shape();
  shape.moveTo(0, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(0, hh);
  shape.closePath();

  const bevel = 0.012;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, thickness - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });

  // Rotate so board lies flat in XZ plane, thickness along +Y
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, bevel, 0);

  // Normalize UVs to [0..1] mapped to top/bottom faces cleanly
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const uv = geom.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const u = Math.max(0, Math.min(1, x / width));
    const v = Math.max(0, Math.min(1, 0.5 - z / height));
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

interface FrontCoverProps {
  leather: CoverLeatherSet;
  endpaperMap: THREE.Texture;
  boardGeom: THREE.ExtrudeGeometry;
  onCoverClick: () => void;
  onCoverHover: (hovering: boolean) => void;
}

/**
 * Physical 3D Front Cover with beveled leather board, raised 3D gold ornamental frames,
 * corner brass fleurons, central embossed medallion, and interior marbled endpaper.
 */
export const FrontCoverMesh: React.FC<FrontCoverProps> = ({
  leather,
  endpaperMap,
  boardGeom,
  onCoverClick,
  onCoverHover,
}) => {
  const { COVER_W, COVER_H, COVER_THICKNESS, BLOCK_THICKNESS } = BOOK_DIM;
  // Inside hinge pivot at Y = HINGE_Y, front cover rests at local Y = +BLOCK_THICKNESS/2
  const baseY = BLOCK_THICKNESS / 2;
  const topSurfaceY = baseY + COVER_THICKNESS;

  const goldMatProps = {
    color: '#d9b566',
    metalness: 0.88,
    roughness: 0.24,
  };

  // Frame dimensions on the front cover
  const frameInset = 0.18;
  const frameW = COVER_W - frameInset * 2;
  const frameH = COVER_H - frameInset * 2;
  const barThick = 0.016;
  const barHeight = 0.007;

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onCoverClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onCoverHover(true);
      }}
      onPointerOut={() => onCoverHover(false)}
    >
      {/* Main Beveled Calfskin Board */}
      <mesh geometry={boardGeom} position={[0, baseY, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={leather.frontMap}
          bumpMap={leather.frontBump}
          bumpScale={0.016}
          roughnessMap={leather.frontRoughness}
          roughness={0.85}
          metalnessMap={leather.frontMetalness}
          metalness={0.92}
        />
      </mesh>

      {/* Inside Front Cover Marbled Endpaper (visible when cover opens) */}
      <mesh
        position={[COVER_W * 0.5, baseY - 0.001, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[COVER_W - 0.08, COVER_H - 0.08]} />
        <meshStandardMaterial map={endpaperMap} roughness={0.68} metalness={0.04} />
      </mesh>

      {/* REAL 3D RAISED GOLD ORNAMENTAL BORDER FRAME */}
      <group position={[COVER_W / 2, topSurfaceY + barHeight / 2 - 0.001, 0]}>
        {/* Top bar */}
        <mesh position={[0, 0, -frameH / 2]} castShadow>
          <boxGeometry args={[frameW, barHeight, barThick]} />
          <meshStandardMaterial {...goldMatProps} />
        </mesh>
        {/* Bottom bar */}
        <mesh position={[0, 0, frameH / 2]} castShadow>
          <boxGeometry args={[frameW, barHeight, barThick]} />
          <meshStandardMaterial {...goldMatProps} />
        </mesh>
        {/* Left bar */}
        <mesh position={[-frameW / 2, 0, 0]} castShadow>
          <boxGeometry args={[barThick, barHeight, frameH]} />
          <meshStandardMaterial {...goldMatProps} />
        </mesh>
        {/* Right bar */}
        <mesh position={[frameW / 2, 0, 0]} castShadow>
          <boxGeometry args={[barThick, barHeight, frameH]} />
          <meshStandardMaterial {...goldMatProps} />
        </mesh>

        {/* 4 Raised Corner Gold Rosettes */}
        {[
          [-frameW / 2 + 0.05, -frameH / 2 + 0.05],
          [frameW / 2 - 0.05, -frameH / 2 + 0.05],
          [-frameW / 2 + 0.05, frameH / 2 - 0.05],
          [frameW / 2 - 0.05, frameH / 2 - 0.05],
        ].map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx, 0.002, cz]} castShadow>
            <cylinderGeometry args={[0.036, 0.042, 0.01, 16]} />
            <meshStandardMaterial {...goldMatProps} />
          </mesh>
        ))}
      </group>

      {/* Raised 3D Central Medallion Ring (matching the painted astrolabe emblem at V ~ 0.52) */}
      <mesh
        position={[COVER_W * 0.5, topSurfaceY + 0.003, -COVER_H * 0.02]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <torusGeometry args={[0.235, 0.011, 12, 48]} />
        <meshStandardMaterial {...goldMatProps} />
      </mesh>
    </group>
  );
};

interface BackCoverProps {
  leather: CoverLeatherSet;
  endpaperMap: THREE.Texture;
  boardGeom: THREE.ExtrudeGeometry;
}

/**
 * Physical 3D Back Cover resting on the walnut table at Y = 0.
 */
export const BackCoverMesh: React.FC<BackCoverProps> = ({ leather, endpaperMap, boardGeom }) => {
  const { COVER_W, COVER_H, COVER_THICKNESS } = BOOK_DIM;

  return (
    <group position={[0, 0, 0]}>
      <mesh geometry={boardGeom} castShadow receiveShadow>
        <meshStandardMaterial
          map={leather.plainMap}
          bumpMap={leather.plainBump}
          bumpScale={0.014}
          roughnessMap={leather.plainRoughness}
          roughness={0.78}
          metalness={0.04}
        />
      </mesh>
      {/* Inside Back Cover Marbled Endpaper */}
      <mesh
        position={[COVER_W * 0.5, COVER_THICKNESS + 0.001, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[COVER_W - 0.08, COVER_H - 0.08]} />
        <meshStandardMaterial map={endpaperMap} roughness={0.68} metalness={0.04} />
      </mesh>
    </group>
  );
};

interface SpineProps {
  leather: CoverLeatherSet;
}

/**
 * Curved 3D Ribbed Leather Spine with 5 raised hubs (nerfs), gold bands,
 * embossed vertical spine lettering, and top/bottom woven headbands.
 */
export const BookSpineMesh: React.FC<SpineProps> = ({ leather }) => {
  const { COVER_H, COVER_THICKNESS, BLOCK_THICKNESS, PAGE_H } = BOOK_DIM;
  const spineRadius = (COVER_THICKNESS * 2 + BLOCK_THICKNESS) / 2;

  // Half-cylinder bulging toward -X, running along Z
  const spineGeom = useMemo(() => {
    const g = new THREE.CylinderGeometry(
      spineRadius,
      spineRadius,
      COVER_H,
      24,
      1,
      false,
      Math.PI,
      Math.PI
    );
    g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, [spineRadius, COVER_H]);

  const hubPositionsZ = [-1.05, -0.52, 0, 0.52, 1.05];

  return (
    <group>
      {/* Main curved leather spine */}
      <mesh geometry={spineGeom} castShadow receiveShadow>
        <meshStandardMaterial
          map={leather.spineMap}
          bumpMap={leather.spineBump}
          bumpScale={0.015}
          metalnessMap={leather.spineMetalness}
          metalness={0.85}
          roughness={0.58}
        />
      </mesh>

      {/* 5 Raised Leather & Gold Spine Hubs (Nerfs) */}
      {hubPositionsZ.map((hz, i) => (
        <group key={i} position={[0, 0, hz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <torusGeometry args={[spineRadius + 0.004, 0.014, 10, 24, Math.PI]} />
            <meshStandardMaterial color="#27120b" roughness={0.62} metalness={0.08} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.018]}>
            <torusGeometry args={[spineRadius + 0.006, 0.004, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#d8b467" roughness={0.26} metalness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Top and Bottom Crimson/Gold Headbands */}
      {[-PAGE_H / 2 + 0.02, PAGE_H / 2 - 0.02].map((bz, idx) => (
        <mesh key={idx} position={[-0.04, 0, bz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[spineRadius * 0.72, spineRadius * 0.72, 0.03, 16, 1, false, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#7d261f" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
};
