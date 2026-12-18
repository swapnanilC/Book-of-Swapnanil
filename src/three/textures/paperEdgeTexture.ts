import * as THREE from 'three';

export interface PaperAuxiliaryTextures {
  edgeMap: THREE.CanvasTexture;
  edgeBump: THREE.CanvasTexture;
  endpaperMap: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Creates realistic layered deckle page-edge strata and antique marbled endpaper textures.
 */
export function createPaperAuxiliaryTextures(): PaperAuxiliaryTextures {
  const rand = seededRandom(3088);

  // 1. Layered page-edge striations (horizontal lines simulating stacked ivory sheets)
  const ew = 512;
  const eh = 512;
  const eCanvas = document.createElement('canvas');
  const ebCanvas = document.createElement('canvas');
  eCanvas.width = ebCanvas.width = ew;
  eCanvas.height = ebCanvas.height = eh;
  const ec = eCanvas.getContext('2d')!;
  const eb = ebCanvas.getContext('2d')!;

  ec.fillStyle = '#ddd0b3';
  ec.fillRect(0, 0, ew, eh);
  eb.fillStyle = '#888888';
  eb.fillRect(0, 0, ew, eh);

  for (let y = 0; y < eh; y += 2) {
    const shade = Math.floor((rand() - 0.5) * 30);
    const r = Math.min(240, Math.max(165, 214 + shade));
    const g = Math.min(228, Math.max(148, 198 + shade));
    const b = Math.min(200, Math.max(120, 165 + shade));
    ec.fillStyle = `rgb(${r},${g},${b})`;
    ec.fillRect(0, y, ew, 1.5);

    const bVal = Math.min(220, Math.max(40, 128 + shade * 2.5));
    eb.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    eb.fillRect(0, y, ew, 1.5);
  }

  // Slight aged browning toward outer edges
  const ageGrad = ec.createLinearGradient(0, 0, ew, 0);
  ageGrad.addColorStop(0, 'rgba(92, 62, 34, 0.22)');
  ageGrad.addColorStop(0.5, 'rgba(92, 62, 34, 0.0)');
  ageGrad.addColorStop(1, 'rgba(92, 62, 34, 0.22)');
  ec.fillStyle = ageGrad;
  ec.fillRect(0, 0, ew, eh);

  // 2. Antique marbled endpaper (inside front & back leather boards)
  const mw = 512;
  const mh = 720;
  const mCanvas = document.createElement('canvas');
  mCanvas.width = mw;
  mCanvas.height = mh;
  const mc = mCanvas.getContext('2d')!;

  mc.fillStyle = '#241712';
  mc.fillRect(0, 0, mw, mh);

  // Subtle marbled waves in antique indigo, burgundy, and gold ochre
  const palette = ['rgba(110, 56, 38, 0.28)', 'rgba(182, 144, 78, 0.22)', 'rgba(42, 60, 74, 0.30)'];
  for (let i = 0; i < 65; i++) {
    mc.strokeStyle = palette[i % palette.length];
    mc.lineWidth = 4 + rand() * 14;
    const baseY = (i / 65) * mh;
    const freq = 0.015 + rand() * 0.02;
    const amp = 14 + rand() * 24;
    const phase = rand() * Math.PI * 2;
    mc.beginPath();
    for (let x = 0; x <= mw; x += 16) {
      const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.5) * 10;
      if (x === 0) mc.moveTo(x, y);
      else mc.lineTo(x, y);
    }
    mc.stroke();
  }

  // Fine gold inner frame
  mc.strokeStyle = 'rgba(201, 162, 87, 0.55)';
  mc.lineWidth = 2;
  mc.strokeRect(24, 24, mw - 48, mh - 48);

  const edgeMap = new THREE.CanvasTexture(eCanvas);
  edgeMap.colorSpace = THREE.SRGBColorSpace;
  edgeMap.wrapS = edgeMap.wrapT = THREE.RepeatWrapping;
  edgeMap.anisotropy = 4;

  const edgeBump = new THREE.CanvasTexture(ebCanvas);
  edgeBump.wrapS = edgeBump.wrapT = THREE.RepeatWrapping;

  const endpaperMap = new THREE.CanvasTexture(mCanvas);
  endpaperMap.colorSpace = THREE.SRGBColorSpace;
  endpaperMap.anisotropy = 4;

  return {
    edgeMap,
    edgeBump,
    endpaperMap,
    dispose: () => {
      edgeMap.dispose();
      edgeBump.dispose();
      endpaperMap.dispose();
    },
  };
}
