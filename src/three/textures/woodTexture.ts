import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic pseudo-random helper for repeatable procedural textures */
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates photorealistic antique dark walnut wood plank PBR textures
 * (albedo, bump, roughness) for the study table and library shelves.
 */
export function createWalnutWoodTextures(repeatX = 2, repeatY = 2): PbrTextureSet {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');

  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  const rand = seededRandom(4219);

  // Base walnut gradient
  cCtx.fillStyle = '#24140e';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#6c6c6c'; // Satin lacquer ~0.42 base roughness
  rCtx.fillRect(0, 0, size, size);

  // Horizontal planks with slight tone shifts
  const plankCount = 6;
  const plankH = size / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = (rand() - 0.5) * 14;
    const rBase = Math.max(18, Math.min(60, 38 + toneShift));
    const gBase = Math.max(10, Math.min(36, 21 + toneShift * 0.6));
    const bBase = Math.max(7, Math.min(26, 15 + toneShift * 0.45));

    const grad = cCtx.createLinearGradient(0, y0, size, y0 + plankH);
    grad.addColorStop(0, `rgb(${rBase - 3}, ${gBase - 2}, ${bBase - 1})`);
    grad.addColorStop(0.5, `rgb(${rBase + 4}, ${gBase + 2}, ${bBase + 1})`);
    grad.addColorStop(1, `rgb(${rBase - 2}, ${gBase - 1}, ${bBase})`);
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, y0, size, plankH);

    // Subtle wood grain waves inside plank
    const waveFreq = 0.012 + rand() * 0.01;
    const wavePhase = rand() * Math.PI * 2;
    const fibers = 165;

    for (let f = 0; f < fibers; f++) {
      const fy = y0 + (f / fibers) * plankH;
      const dark = rand() > 0.42;
      const alpha = 0.05 + rand() * 0.16;

      cCtx.strokeStyle = dark
        ? `rgba(12, 6, 4, ${alpha})`
        : `rgba(82, 46, 28, ${alpha * 0.65})`;
      cCtx.lineWidth = 0.8 + rand() * 2.1;

      bCtx.strokeStyle = dark ? `rgba(45, 45, 45, ${alpha})` : `rgba(175, 175, 175, ${alpha * 0.6})`;
      bCtx.lineWidth = cCtx.lineWidth;

      rCtx.strokeStyle = dark ? `rgba(130, 130, 130, ${alpha})` : `rgba(92, 92, 92, ${alpha * 0.5})`;
      rCtx.lineWidth = cCtx.lineWidth;

      cCtx.beginPath();
      bCtx.beginPath();
      rCtx.beginPath();
      for (let x = 0; x <= size; x += 32) {
        const dy = Math.sin(x * waveFreq + wavePhase + f * 0.08) * 3.5;
        if (x === 0) {
          cCtx.moveTo(x, fy + dy);
          bCtx.moveTo(x, fy + dy);
          rCtx.moveTo(x, fy + dy);
        } else {
          cCtx.lineTo(x, fy + dy);
          bCtx.lineTo(x, fy + dy);
          rCtx.lineTo(x, fy + dy);
        }
      }
      cCtx.stroke();
      bCtx.stroke();
      rCtx.stroke();
    }

    // Subtle knot / burl per plank occasionally
    if (rand() > 0.45) {
      const kx = 120 + rand() * (size - 240);
      const ky = y0 + plankH * (0.25 + rand() * 0.5);
      const kr = 14 + rand() * 22;
      for (let ring = 4; ring >= 1; ring--) {
        cCtx.strokeStyle = `rgba(14, 7, 4, ${0.14 + (4 - ring) * 0.05})`;
        cCtx.lineWidth = 1.6;
        cCtx.beginPath();
        cCtx.ellipse(kx, ky, kr * ring * 0.6, kr * ring * 0.22, 0.08, 0, Math.PI * 2);
        cCtx.stroke();
      }
    }

    // Plank bevel seam
    cCtx.fillStyle = 'rgba(7, 3, 2, 0.72)';
    cCtx.fillRect(0, y0, size, 2.5);
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, y0, size, 3);
    rCtx.fillStyle = '#b8b8b8';
    rCtx.fillRect(0, y0, size, 3);
  }

  // Fine antique surface patina & micro scratches
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 8 + rand() * 40;
    const ang = (rand() - 0.5) * 0.35;
    cCtx.strokeStyle = `rgba(65, 38, 22, ${0.04 + rand() * 0.06})`;
    cCtx.lineWidth = 0.7;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    cCtx.stroke();

    rCtx.strokeStyle = `rgba(155, 155, 155, ${0.08 + rand() * 0.08})`;
    rCtx.lineWidth = 0.8;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    rCtx.stroke();
  }

  const setup = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  const map = setup(colorCanvas, true);
  const bumpMap = setup(bumpCanvas, false);
  const roughnessMap = setup(roughCanvas, false);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}
