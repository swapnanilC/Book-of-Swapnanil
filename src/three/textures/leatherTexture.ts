import * as THREE from 'three';

export interface CoverLeatherSet {
  frontMap: THREE.CanvasTexture;
  frontBump: THREE.CanvasTexture;
  frontRoughness: THREE.CanvasTexture;
  frontMetalness: THREE.CanvasTexture;
  plainMap: THREE.CanvasTexture;
  plainBump: THREE.CanvasTexture;
  plainRoughness: THREE.CanvasTexture;
  spineMap: THREE.CanvasTexture;
  spineBump: THREE.CanvasTexture;
  spineMetalness: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paintLeatherGrain(
  cCtx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D,
  rCtx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number
) {
  const rand = seededRandom(seed);

  // Rich antique mahogany-brown calfskin gradient
  const bg = cCtx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.85);
  bg.addColorStop(0, '#3e2116');
  bg.addColorStop(0.6, '#2d170f');
  bg.addColorStop(1, '#1b0c08');
  cCtx.fillStyle = bg;
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#7c7c7c';
  bCtx.fillRect(0, 0, w, h);

  // Slightly burnished center, rougher edges
  const rg = rCtx.createRadialGradient(w * 0.5, h * 0.5, w * 0.1, w * 0.5, h * 0.5, w * 0.8);
  rg.addColorStop(0, '#8e8e8e');
  rg.addColorStop(1, '#b6b6b6');
  rCtx.fillStyle = rg;
  rCtx.fillRect(0, 0, w, h);

  // Pebble grain cells
  const cellCount = Math.floor((w * h) / 68);
  for (let i = 0; i < cellCount; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rx = 2.2 + rand() * 3.8;
    const ry = 1.8 + rand() * 3.4;
    const ang = rand() * Math.PI;
    const light = rand() > 0.45;

    cCtx.fillStyle = light
      ? `rgba(82, 46, 29, ${0.07 + rand() * 0.12})`
      : `rgba(18, 8, 5, ${0.12 + rand() * 0.15})`;
    cCtx.beginPath();
    cCtx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    cCtx.fill();

    bCtx.fillStyle = light ? 'rgba(180, 180, 180, 0.24)' : 'rgba(55, 55, 55, 0.28)';
    bCtx.beginPath();
    bCtx.ellipse(x, y, rx * 0.88, ry * 0.88, ang, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Subtle antique leather creases & edge wear
  for (let i = 0; i < 160; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 18 + rand() * 75;
    const ang = (rand() - 0.5) * 1.4;
    cCtx.strokeStyle = `rgba(14, 6, 4, ${0.07 + rand() * 0.11})`;
    cCtx.lineWidth = 0.8 + rand() * 0.9;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(40, 40, 40, 0.2)';
    bCtx.lineWidth = cCtx.lineWidth;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    bCtx.stroke();
  }

  // Darkened patina vignette along outer margins
  const edgeGrad = cCtx.createLinearGradient(0, 0, w, 0);
  edgeGrad.addColorStop(0, 'rgba(10, 4, 2, 0.48)');
  edgeGrad.addColorStop(0.06, 'rgba(10, 4, 2, 0.0)');
  edgeGrad.addColorStop(0.94, 'rgba(10, 4, 2, 0.0)');
  edgeGrad.addColorStop(1, 'rgba(10, 4, 2, 0.42)');
  cCtx.fillStyle = edgeGrad;
  cCtx.fillRect(0, 0, w, h);
}

function drawOrnamentalFleuron(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rotRad: number,
  fill: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);
  ctx.strokeStyle = fill;
  ctx.fillStyle = fill;
  ctx.lineWidth = 2.6;

  // Classical L-bracket filigree scroll
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, size);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(10, 10);
  ctx.quadraticCurveTo(size * 0.55, 8, size * 0.85, 24);
  ctx.moveTo(10, 10);
  ctx.quadraticCurveTo(8, size * 0.55, 24, size * 0.85);
  ctx.stroke();

  // Corner rosette dot
  ctx.beginPath();
  ctx.arc(16, 16, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(size * 0.48, 12, 2.5, 0, Math.PI * 2);
  ctx.arc(12, size * 0.48, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Creates physically-based textures for the front cover (gold embossed Dumas-era typography),
 * back cover (plain antique calfskin + blind tooling), and ribbed leather spine.
 */
export function createCoverLeatherTextures(): CoverLeatherSet {
  const W = 1024;
  const H = 1440;

  // --- PLAIN LEATHER (Back cover & inside board edges) ---
  const pColor = document.createElement('canvas');
  const pBump = document.createElement('canvas');
  const pRough = document.createElement('canvas');
  pColor.width = pBump.width = pRough.width = W;
  pColor.height = pBump.height = pRough.height = H;

  const pcCtx = pColor.getContext('2d')!;
  const pbCtx = pBump.getContext('2d')!;
  const prCtx = pRough.getContext('2d')!;
  paintLeatherGrain(pcCtx, pbCtx, prCtx, W, H, 9103);

  // Subtle blind-tooled border on back cover
  pcCtx.strokeStyle = 'rgba(14, 6, 3, 0.55)';
  pcCtx.lineWidth = 5;
  pcCtx.strokeRect(58, 58, W - 116, H - 116);
  pbCtx.strokeStyle = '#383838';
  pbCtx.lineWidth = 6;
  pbCtx.strokeRect(58, 58, W - 116, H - 116);

  // --- FRONT COVER (Gold-leaf embossed typography + ornamental filigree) ---
  const fColor = document.createElement('canvas');
  const fBump = document.createElement('canvas');
  const fRough = document.createElement('canvas');
  const fMetal = document.createElement('canvas');
  fColor.width = fBump.width = fRough.width = fMetal.width = W;
  fColor.height = fBump.height = fRough.height = fMetal.height = H;

  const fcCtx = fColor.getContext('2d')!;
  const fbCtx = fBump.getContext('2d')!;
  const frCtx = fRough.getContext('2d')!;
  const fmCtx = fMetal.getContext('2d')!;

  paintLeatherGrain(fcCtx, fbCtx, frCtx, W, H, 7331);
  fmCtx.fillStyle = '#080808'; // Non-metallic leather base
  fmCtx.fillRect(0, 0, W, H);

  // Spine hinge crease (blind-tooled vertical groove on left edge)
  const hingeGrad = fcCtx.createLinearGradient(28, 0, 74, 0);
  hingeGrad.addColorStop(0, 'rgba(10, 4, 2, 0.55)');
  hingeGrad.addColorStop(0.5, 'rgba(80, 45, 28, 0.25)');
  hingeGrad.addColorStop(1, 'rgba(10, 4, 2, 0)');
  fcCtx.fillStyle = hingeGrad;
  fcCtx.fillRect(28, 0, 46, H);

  // Helper that stamps gold leaf simultaneously onto color, bump (raised), roughness (glossy metal), and metalness!
  const stampGold = (drawFn: (ctx: CanvasRenderingContext2D, mode: 'color' | 'bump' | 'rough' | 'metal') => void) => {
    drawFn(fcCtx, 'color');
    drawFn(fbCtx, 'bump');
    drawFn(frCtx, 'rough');
    drawFn(fmCtx, 'metal');
  };

  const goldGrad = fcCtx.createLinearGradient(120, 120, W - 120, H - 120);
  goldGrad.addColorStop(0, '#d8b467');
  goldGrad.addColorStop(0.35, '#f2d992');
  goldGrad.addColorStop(0.65, '#c69a47');
  goldGrad.addColorStop(1, '#e8ca7e');

  const pickFill = (mode: 'color' | 'bump' | 'rough' | 'metal'): string | CanvasGradient => {
    if (mode === 'color') return goldGrad;
    if (mode === 'bump') return '#ececec'; // Raised embossing
    if (mode === 'rough') return '#3c3c3c'; // Polished metallic gold (~0.23 roughness)
    return '#e8e8e8'; // High metalness (~0.91)
  };

  // Ornamental double-border gold tooling + corner fleurons
  stampGold((ctx, mode) => {
    const stroke = pickFill(mode);
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.fillStyle = stroke;

    // Outer double fillet
    ctx.lineWidth = 4.5;
    ctx.strokeRect(86, 86, W - 172, H - 172);
    ctx.lineWidth = 2;
    ctx.strokeRect(102, 102, W - 204, H - 204);

    // Inner decorative hairline frame with notched corners
    ctx.lineWidth = 1.8;
    ctx.strokeRect(136, 136, W - 272, H - 272);

    // Corner fleurons
    const pad = 112;
    drawOrnamentalFleuron(ctx, pad, pad, 95, 0, mode === 'color' ? '#dfc076' : (stroke as string));
    drawOrnamentalFleuron(ctx, W - pad, pad, 95, Math.PI / 2, mode === 'color' ? '#dfc076' : (stroke as string));
    drawOrnamentalFleuron(ctx, W - pad, H - pad, 95, Math.PI, mode === 'color' ? '#dfc076' : (stroke as string));
    drawOrnamentalFleuron(ctx, pad, H - pad, 95, -Math.PI / 2, mode === 'color' ? '#dfc076' : (stroke as string));

    // Top & bottom central cartouche flourishes
    const drawDiamondLine = (cy: number) => {
      ctx.beginPath();
      ctx.moveTo(220, cy);
      ctx.lineTo(W / 2 - 44, cy);
      ctx.moveTo(W / 2 + 44, cy);
      ctx.lineTo(W - 220, cy);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(W / 2, cy - 10);
      ctx.lineTo(W / 2 + 16, cy);
      ctx.lineTo(W / 2, cy + 10);
      ctx.lineTo(W / 2 - 16, cy);
      ctx.closePath();
      ctx.fill();
    };
    drawDiamondLine(210);
    drawDiamondLine(H - 210);
    ctx.restore();
  });

  // Author & Title Embossed Typography
  stampGold((ctx, mode) => {
    const fill = pickFill(mode);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtle dark blind-deboss shadow beneath gold text on color map
    if (mode === 'color') {
      ctx.shadowColor = 'rgba(8, 3, 1, 0.85)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 3;
    }

    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;

    // 1. SWAPNANIL CHAKRABORTY
    ctx.font = '600 50px "Cinzel", Georgia, serif';
    ctx.fillText('SWAPNANIL', W / 2, 315);
    ctx.font = '600 48px "Cinzel", Georgia, serif';
    ctx.fillText('CHAKRABORTY', W / 2, 380);

    // 2. — A Learner —
    ctx.font = 'italic 500 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('—  A Learner  —', W / 2, 465);

    // 3. Central Classical Emblem (Astrolabe / Quill & Compass Medallion)
    const cx = W / 2;
    const cy = 690;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 98, 0, Math.PI * 2);
    ctx.stroke();

    // 8-point classical compass star inside emblem
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const outer = i % 2 === 0 ? 88 : 54;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.4;
      ctx.stroke();
    }
    // Inner monogram ring + "S"
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = mode === 'color' ? '#26120b' : '#404040';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = fill;
    ctx.font = '700 40px "Cinzel", Georgia, serif';
    ctx.fillText('S', cx, cy + 2);

    // 4. THE STORY OF A CURIOUS MIND
    ctx.font = '600 44px "Cinzel", Georgia, serif';
    ctx.fillText('THE STORY OF', W / 2, 920);
    ctx.font = '700 50px "Cinzel", Georgia, serif';
    ctx.fillText('A CURIOUS MIND', W / 2, 986);

    // Small divider rule
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 120, 1060);
    ctx.lineTo(W / 2 + 120, 1060);
    ctx.stroke();

    // 5. EST. 2026
    ctx.font = '600 32px "Cinzel", Georgia, serif';
    ctx.fillText('EST. 2026', W / 2, 1135);

    ctx.restore();
  });

  // --- SPINE TEXTURE (Vertical title & gold bands) ---
  const SW = 360;
  const SH = 1440;
  const sColor = document.createElement('canvas');
  const sBump = document.createElement('canvas');
  const sMetal = document.createElement('canvas');
  sColor.width = sBump.width = sMetal.width = SW;
  sColor.height = sBump.height = sMetal.height = SH;

  const scCtx = sColor.getContext('2d')!;
  const sbCtx = sBump.getContext('2d')!;
  const smCtx = sMetal.getContext('2d')!;
  const sDummyRough = document.createElement('canvas');
  sDummyRough.width = SW;
  sDummyRough.height = SH;
  paintLeatherGrain(scCtx, sbCtx, sDummyRough.getContext('2d')!, SW, SH, 5501);
  smCtx.fillStyle = '#080808';
  smCtx.fillRect(0, 0, SW, SH);

  const spineGoldBands = [140, 290, 1150, 1300];
  for (const y of spineGoldBands) {
    scCtx.fillStyle = '#dfc076';
    scCtx.fillRect(22, y - 5, SW - 44, 10);
    sbCtx.fillStyle = '#ededed';
    sbCtx.fillRect(22, y - 5, SW - 44, 10);
    smCtx.fillStyle = '#ebebeb';
    smCtx.fillRect(22, y - 5, SW - 44, 10);
  }

  // Vertical spine title
  const drawSpineText = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.save();
    ctx.translate(SW / 2, SH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = '600 32px "Cinzel", Georgia, serif';
    ctx.fillText('THE STORY OF A CURIOUS MIND', 0, -14);
    ctx.font = '500 22px "Cinzel", Georgia, serif';
    ctx.fillText('SWAPNANIL CHAKRABORTY', 0, 22);
    ctx.restore();
  };
  drawSpineText(scCtx, '#e5c687');
  drawSpineText(sbCtx, '#ededed');
  drawSpineText(smCtx, '#eaeaea');

  // Bottom spine year
  const drawSpineBottom = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = '600 24px "Cinzel", Georgia, serif';
    ctx.fillText('MMXXVI', SW / 2, 1232);
    ctx.restore();
  };
  drawSpineBottom(scCtx, '#e5c687');
  drawSpineBottom(sbCtx, '#ededed');
  drawSpineBottom(smCtx, '#eaeaea');

  const toTex = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const frontMap = toTex(fColor, true);
  const frontBump = toTex(fBump, false);
  const frontRoughness = toTex(fRough, false);
  const frontMetalness = toTex(fMetal, false);

  const plainMap = toTex(pColor, true);
  const plainBump = toTex(pBump, false);
  const plainRoughness = toTex(pRough, false);

  const spineMap = toTex(sColor, true);
  const spineBump = toTex(sBump, false);
  const spineMetalness = toTex(sMetal, false);

  return {
    frontMap,
    frontBump,
    frontRoughness,
    frontMetalness,
    plainMap,
    plainBump,
    plainRoughness,
    spineMap,
    spineBump,
    spineMetalness,
    dispose: () => {
      frontMap.dispose();
      frontBump.dispose();
      frontRoughness.dispose();
      frontMetalness.dispose();
      plainMap.dispose();
      plainBump.dispose();
      plainRoughness.dispose();
      spineMap.dispose();
      spineBump.dispose();
      spineMetalness.dispose();
    },
  };
}
