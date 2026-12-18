import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { createWalnutWoodTextures } from '../textures/woodTexture';

interface LibraryEnvironmentProps {
  reducedMotion: boolean;
}

/**
 * Private library environment: dark walnut study table with thickness & beveled edges,
 * subtle mahogany background bookshelves, warm brass reading lamp, dust motes,
 * procedural studio/library reflections, and grounded contact shadows.
 */
export const LibraryEnvironment: React.FC<LibraryEnvironmentProps> = ({ reducedMotion }) => {
  const wood = useMemo(() => createWalnutWoodTextures(3, 2), []);
  const shelfWood = useMemo(() => createWalnutWoodTextures(2, 2), []);

  useEffect(() => {
    return () => {
      wood.dispose();
      shelfWood.dispose();
    };
  }, [wood, shelfWood]);

  // Subtle floating dust motes in the warm lamp beam
  const dustRef = useRef<THREE.Points>(null);
  const dustData = useMemo(() => {
    const count = 65;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = 0.25 + Math.random() * 3.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      speeds[i] = 0.15 + Math.random() * 0.25;
    }
    return { positions, speeds, count };
  }, []);

  useFrame(({ clock }) => {
    if (reducedMotion || !dustRef.current) return;
    const pos = dustRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.getElapsedTime();
    for (let i = 0; i < dustData.count; i++) {
      const baseY = pos.getY(i);
      let ny = baseY + 0.0012 * dustData.speeds[i];
      if (ny > 3.7) ny = 0.3;
      pos.setY(i, ny);
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.4 + i) * 0.0007);
    }
    pos.needsUpdate = true;
  });

  // Procedural low-poly book spine rows for distant library shelves
  const shelfBooks = useMemo(() => {
    const colors = ['#3b1b15', '#222b20', '#2d1c16', '#3d2c1a', '#1e222e', '#452019'];
    const items: { x: number; y: number; w: number; h: number; d: number; color: string }[] = [];
    const rows = [1.45, 2.75, 4.05];
    rows.forEach((ry, rIdx) => {
      let cx = -5.4;
      let idx = 0;
      while (cx < 5.4) {
        const w = 0.16 + ((idx * 17 + rIdx * 31) % 10) * 0.015;
        const h = 0.88 + ((idx * 23 + rIdx * 13) % 10) * 0.028;
        const d = 0.62 + ((idx * 7) % 5) * 0.03;
        if ((idx + rIdx) % 9 !== 0) {
          items.push({
            x: cx + w / 2,
            y: ry + h / 2,
            w,
            h,
            d,
            color: colors[(idx + rIdx * 2) % colors.length],
          });
        }
        cx += w + 0.015;
        idx++;
      }
    });
    return items;
  }, []);

  return (
    <group>
      {/* Procedural Warm Library Reflections (zero external network fetches) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="circle"
          intensity={2.4}
          color="#ffd79a"
          scale={5}
          position={[-4, 5.5, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#d49b5a"
          scale={[8, 3, 1]}
          position={[4, 4, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.45}
          color="#3b4d70"
          scale={[10, 4, 1]}
          position={[0, 6, 6]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Atmospheric Library Lighting */}
      <ambientLight intensity={0.34} color="#ffe7c7" />
      <hemisphereLight args={['#ffdcb4', '#160d09', 0.42]} />

      {/* Warm Key Light from upper-left reading angle (rakes across leather & gold relief) */}
      <directionalLight
        position={[-3.8, 6.2, 3.4]}
        intensity={2.35}
        color="#ffdfb3"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-camera-left={-4.8}
        shadow-camera-right={4.8}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.00035}
        shadow-normalBias={0.02}
      />

      {/* Secondary warm rim/specular highlight for gold embossed decorations */}
      <spotLight
        position={[3.6, 4.8, -2.6]}
        angle={0.55}
        penumbra={0.8}
        intensity={18}
        distance={14}
        decay={2}
        color="#ffca80"
      />

      {/* Subtle cool fill from library shadows */}
      <pointLight position={[4.5, 2.5, 4.5]} intensity={2.2} distance={14} decay={2} color="#6f87b0" />

      {/* DARK ANTIQUE WALNUT STUDY TABLE */}
      <group position={[0, 0, 0]}>
        {/* Main tabletop slab (top face sits precisely at Y = 0) */}
        <mesh position={[0, -0.16, 0]} receiveShadow castShadow>
          <boxGeometry args={[16, 0.32, 10.5]} />
          <meshStandardMaterial
            map={wood.map}
            bumpMap={wood.bumpMap}
            bumpScale={0.018}
            roughnessMap={wood.roughnessMap}
            roughness={0.52}
            metalness={0.06}
          />
        </mesh>

        {/* Molded front & side table edge trim */}
        <mesh position={[0, -0.34, 5.18]} receiveShadow>
          <boxGeometry args={[15.9, 0.08, 0.16]} />
          <meshStandardMaterial color="#1b0e09" roughness={0.5} metalness={0.08} />
        </mesh>
        <mesh position={[0, -0.58, 0]} receiveShadow>
          <boxGeometry args={[14.8, 0.48, 9.2]} />
          <meshStandardMaterial color="#140b07" roughness={0.65} />
        </mesh>
      </group>

      {/* Soft grounded Contact Shadows directly beneath the book */}
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.72}
        scale={10}
        blur={1.8}
        far={2.2}
        resolution={512}
        color="#080301"
      />

      {/* SUBTLE CLASSIC BRASS READING LAMP (upper-left corner of desk) */}
      <group position={[-4.2, 0, -2.5]} rotation={[0, 0.52, 0]}>
        {/* Weighted brass base */}
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.44, 0.1, 28]} />
          <meshStandardMaterial color="#9c7a38" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Brass stem */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 2.0, 16]} />
          <meshStandardMaterial color="#a8833e" metalness={0.85} roughness={0.26} />
        </mesh>
        {/* Curved arm */}
        <mesh position={[0.24, 2.05, 0]} rotation={[0, 0, -0.55]} castShadow>
          <cylinderGeometry args={[0.036, 0.04, 0.65, 16]} />
          <meshStandardMaterial color="#a8833e" metalness={0.85} roughness={0.26} />
        </mesh>
        {/* Classic emerald/amber library shade */}
        <mesh position={[0.48, 2.18, 0]} rotation={[0, 0, 0.28]} castShadow>
          <cylinderGeometry args={[0.22, 0.46, 0.34, 24, 1, true]} />
          <meshStandardMaterial
            color="#1c4732"
            roughness={0.35}
            metalness={0.15}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Warm glowing bulb core */}
        <mesh position={[0.48, 2.1, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color="#ffe4b0" />
        </mesh>
        <pointLight position={[0.48, 1.92, 0]} intensity={7.5} distance={10} decay={2} color="#ffc978" />
      </group>

      {/* SUBTLE BACKGROUND LIBRARY BOOKSHELVES (Atmospheric Depth) */}
      <group position={[0, -1.1, -6.4]}>
        {/* Back mahogany panel */}
        <mesh position={[0, 3.1, -0.45]}>
          <boxGeometry args={[14, 7.2, 0.25]} />
          <meshStandardMaterial color="#120906" roughness={0.85} />
        </mesh>
        {/* Horizontal shelf planks */}
        {[1.4, 2.7, 4.0, 5.3].map((sy, idx) => (
          <mesh key={idx} position={[0, sy, 0]}>
            <boxGeometry args={[12.4, 0.1, 0.9]} />
            <meshStandardMaterial
              map={shelfWood.map}
              roughness={0.68}
              color="#3d2217"
            />
          </mesh>
        ))}
        {/* Vertical pilasters */}
        {[-5.9, -2.0, 2.0, 5.9].map((vx, idx) => (
          <mesh key={idx} position={[vx, 3.3, 0.04]}>
            <boxGeometry args={[0.22, 5.8, 0.92]} />
            <meshStandardMaterial color="#1d0f0a" roughness={0.72} />
          </mesh>
        ))}
        {/* Distant leather-bound book spines */}
        {shelfBooks.map((b, idx) => (
          <mesh key={idx} position={[b.x, b.y, 0.04]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Subtle Floating Dust Motes */}
      {!reducedMotion && (
        <points ref={dustRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={dustData.count}
              array={dustData.positions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.024}
            color="#ffdca8"
            transparent
            opacity={0.38}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
};
