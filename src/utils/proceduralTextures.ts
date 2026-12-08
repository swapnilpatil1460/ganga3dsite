import * as THREE from 'three';

export interface PBRTextureSet {
  map?: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

// Deterministic fast PRNG so procedural textures look consistent across renders
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  {
    repeat = [1, 1],
    srgb = false,
    anisotropy = 8,
  }: { repeat?: [number, number]; srgb?: boolean; anisotropy?: number } = {}
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = anisotropy;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let cachedGrip: PBRTextureSet | null = null;
export function getCameraGripTextures(): PBRTextureSet {
  if (cachedGrip) return cachedGrip;

  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const aCtx = albedoCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  aCtx.fillStyle = '#171b23';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c8c8c8'; // ~0.78 roughness base
  rCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(4207);

  // Tactile leatherette / elastomer micro-pebbles (tiled across wrap boundaries)
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1.6 + rand() * 3.1;
    const shade = Math.floor(20 + rand() * 18);
    const bumpVal = Math.floor(135 + rand() * 115);
    const roughVal = Math.floor(145 + rand() * 75);

    const drawDot = (ox: number, oy: number) => {
      const grad = bCtx.createRadialGradient(ox, oy, 0, ox, oy, rad);
      grad.addColorStop(0, `rgb(${bumpVal},${bumpVal},${bumpVal})`);
      grad.addColorStop(0.75, `rgb(${Math.floor(bumpVal * 0.72)},${Math.floor(bumpVal * 0.72)},${Math.floor(bumpVal * 0.72)})`);
      grad.addColorStop(1, 'rgba(65,65,65,0)');
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.arc(ox, oy, rad, 0, Math.PI * 2);
      bCtx.fill();

      aCtx.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade + 10}, 0.55)`;
      aCtx.beginPath();
      aCtx.arc(ox, oy, rad * 0.85, 0, Math.PI * 2);
      aCtx.fill();

      rCtx.fillStyle = `rgba(${roughVal}, ${roughVal}, ${roughVal}, 0.45)`;
      rCtx.beginPath();
      rCtx.arc(ox, oy, rad * 0.9, 0, Math.PI * 2);
      rCtx.fill();
    };

    drawDot(x, y);
    if (x < rad) drawDot(x + size, y);
    if (x > size - rad) drawDot(x - size, y);
    if (y < rad) drawDot(x, y + size);
    if (y > size - rad) drawDot(x, y - size);
  }

  cachedGrip = {
    map: finalizeTexture(albedoCanvas, { repeat: [3, 3], srgb: true }),
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [3, 3] }),
    roughnessMap: finalizeTexture(roughCanvas, { repeat: [3, 3] }),
  };
  return cachedGrip;
}

let cachedMetal: PBRTextureSet | null = null;
export function getBrushedMetalTextures(): PBRTextureSet {
  if (cachedMetal) return cachedMetal;

  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  bumpCanvas.width = roughCanvas.width = size;
  bumpCanvas.height = roughCanvas.height = size;

  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#484848'; // satin anodized metal (~0.28 roughness)
  rCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(9911);
  for (let y = 0; y < size; y++) {
    const streak = Math.floor(114 + (rand() - 0.5) * 32);
    bCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    bCtx.fillRect(0, y, size, 1);

    const rTone = Math.floor(62 + rand() * 34);
    rCtx.fillStyle = `rgb(${rTone},${rTone},${rTone})`;
    rCtx.fillRect(0, y, size, 1);
  }

  // Subtle horizontal brushed micro-lines
  for (let i = 0; i < 1400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 30 + rand() * 140;
    const alpha = 0.08 + rand() * 0.14;
    const light = rand() > 0.5 ? 210 : 60;
    bCtx.fillStyle = `rgba(${light},${light},${light},${alpha})`;
    bCtx.fillRect(x, y, len, 1);
  }

  cachedMetal = {
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [2, 2] }),
    roughnessMap: finalizeTexture(roughCanvas, { repeat: [2, 2] }),
  };
  return cachedMetal;
}

let cachedKnurling: PBRTextureSet | null = null;
export function getKnurlingTextures(): PBRTextureSet {
  if (cachedKnurling) return cachedKnurling;

  const width = 1024;
  const height = 256;
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  bumpCanvas.width = roughCanvas.width = width;
  bumpCanvas.height = roughCanvas.height = height;

  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, width, height);
  rCtx.fillStyle = '#606060';
  rCtx.fillRect(0, 0, width, height);

  const ribs = 160;
  const step = width / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * step;
    const g = bCtx.createLinearGradient(x, 0, x + step, 0);
    g.addColorStop(0, '#2a2a2a');
    g.addColorStop(0.25, '#8a8a8a');
    g.addColorStop(0.5, '#f2f2f2');
    g.addColorStop(0.75, '#8a8a8a');
    g.addColorStop(1, '#2a2a2a');
    bCtx.fillStyle = g;
    bCtx.fillRect(x, 10, step, height - 20);

    const rg = rCtx.createLinearGradient(x, 0, x + step, 0);
    rg.addColorStop(0, '#8e8e8e');
    rg.addColorStop(0.5, '#303030');
    rg.addColorStop(1, '#8e8e8e');
    rCtx.fillStyle = rg;
    rCtx.fillRect(x, 10, step, height - 20);
  }

  cachedKnurling = {
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [2, 1] }),
    roughnessMap: finalizeTexture(roughCanvas, { repeat: [2, 1] }),
  };
  return cachedKnurling;
}

let cachedLensMarking: THREE.CanvasTexture | null = null;
export function getLensMarkingTexture(): THREE.CanvasTexture {
  if (cachedLensMarking) return cachedLensMarking;

  const width = 2048;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#121721';
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal satin band
  const bandGrad = ctx.createLinearGradient(0, 0, 0, height);
  bandGrad.addColorStop(0, '#0d1119');
  bandGrad.addColorStop(0.5, '#192130');
  bandGrad.addColorStop(1, '#0d1119');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(0, 28, width, height - 56);

  // Precision aperture & distance scale ticks
  ctx.strokeStyle = 'rgba(226, 242, 255, 0.72)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 64; i++) {
    const x = (i / 64) * width;
    const tall = i % 4 === 0;
    ctx.beginPath();
    ctx.moveTo(x, tall ? 38 : 52);
    ctx.lineTo(x, 76);
    ctx.stroke();
  }

  // Cyan index marker
  ctx.fillStyle = '#38e8ff';
  ctx.fillRect(width * 0.24 - 4, 24, 8, 52);

  // Engraved barrel lettering
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 42px "Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('GANGA OPTICS   50mm   f/1.2 APO   CINEMA', 110, 152);

  ctx.fillStyle = '#67e8f9';
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText('Ø77   0.45m / 1.5ft   AF / MF   OCTANE SERIES', 1140, 152);

  cachedLensMarking = finalizeTexture(canvas, { repeat: [1, 1], srgb: true, anisotropy: 16 });
  return cachedLensMarking;
}

let cachedCeramic: PBRTextureSet | null = null;
export function getStudioCeramicTextures(): PBRTextureSet {
  if (cachedCeramic) return cachedCeramic;

  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  bumpCanvas.width = roughCanvas.width = size;
  bumpCanvas.height = roughCanvas.height = size;

  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const rand = mulberry32(1337);
  for (let i = 0; i < size * size; i++) {
    const n = Math.floor(124 + (rand() - 0.5) * 14);
    const r = Math.floor(110 + (rand() - 0.5) * 24);
    const idx = i * 4;
    bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = n;
    bImg.data[idx + 3] = 255;

    rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = r;
    rImg.data[idx + 3] = 255;
  }
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  cachedCeramic = {
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [6, 6] }),
    roughnessMap: finalizeTexture(roughCanvas, { repeat: [6, 6] }),
  };
  return cachedCeramic;
}

let cachedWood: PBRTextureSet | null = null;
export function getOakWoodTextures(): PBRTextureSet {
  if (cachedWood) return cachedWood;

  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const aCtx = albedoCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  const rand = mulberry32(8080);
  const plankCount = 10;
  const plankW = size / plankCount;

  aCtx.fillStyle = '#3c2b1e';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#989898';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < plankCount; i++) {
    const x0 = i * plankW;
    const baseR = 72 + Math.floor(rand() * 24);
    const baseG = 52 + Math.floor(rand() * 18);
    const baseB = 38 + Math.floor(rand() * 12);

    aCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    aCtx.fillRect(x0 + 2, 0, plankW - 4, size);

    const plankRough = 120 + Math.floor(rand() * 40);
    rCtx.fillStyle = `rgb(${plankRough},${plankRough},${plankRough})`;
    rCtx.fillRect(x0 + 2, 0, plankW - 4, size);

    // Organic wood grain waves
    for (let g = 0; g < 36; g++) {
      const gx = x0 + 5 + rand() * (plankW - 10);
      const dark = rand() > 0.35;
      aCtx.strokeStyle = dark ? 'rgba(24, 15, 9, 0.24)' : 'rgba(180, 138, 98, 0.12)';
      aCtx.lineWidth = 1 + rand() * 1.8;
      bCtx.strokeStyle = dark ? 'rgba(68, 68, 68, 0.32)' : 'rgba(165, 165, 165, 0.22)';
      bCtx.lineWidth = aCtx.lineWidth;

      aCtx.beginPath();
      bCtx.beginPath();
      const freq = 0.01 + rand() * 0.012;
      const phase = rand() * 10;
      for (let y = 0; y <= size; y += 16) {
        const dx = Math.sin(y * freq + phase) * 3.2;
        if (y === 0) {
          aCtx.moveTo(gx + dx, y);
          bCtx.moveTo(gx + dx, y);
        } else {
          aCtx.lineTo(gx + dx, y);
          bCtx.lineTo(gx + dx, y);
        }
      }
      aCtx.stroke();
      bCtx.stroke();
    }

    // Horizontal plank seam
    const seamY = Math.floor(((i * 317) % 720) + 140);
    aCtx.fillStyle = '#18110b';
    aCtx.fillRect(x0, seamY, plankW, 3);
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(x0, seamY, plankW, 4);

    // Plank side chamfer groove
    aCtx.fillStyle = '#18110b';
    aCtx.fillRect(x0, 0, 3, size);
    bCtx.fillStyle = '#1c1c1c';
    bCtx.fillRect(x0, 0, 4, size);
    rCtx.fillStyle = '#d8d8d8';
    rCtx.fillRect(x0, 0, 4, size);
  }

  cachedWood = {
    map: finalizeTexture(albedoCanvas, { repeat: [2, 2], srgb: true }),
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [2, 2] }),
    roughnessMap: finalizeTexture(roughCanvas, { repeat: [2, 2] }),
  };
  return cachedWood;
}

let cachedBrick: PBRTextureSet | null = null;
export function getArtisanBrickTextures(): PBRTextureSet {
  if (cachedBrick) return cachedBrick;

  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const aCtx = albedoCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  const rand = mulberry32(31415);

  // Recessed warm charcoal mortar bed
  aCtx.fillStyle = '#252120';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#2e2e2e';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#ebebeb';
  rCtx.fillRect(0, 0, size, size);

  const rows = 16;
  const cols = 8;
  const brickH = size / rows;
  const brickW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (brickW / 2);
    for (let c = -1; c <= cols; c++) {
      const x = c * brickW + offset + 5;
      const y = r * brickH + 5;
      const w = brickW - 10;
      const h = brickH - 10;

      const warmth = 76 + Math.floor(rand() * 34);
      const red = warmth + 36;
      const green = warmth + 6;
      const blue = warmth - 8;

      aCtx.fillStyle = `rgb(${red},${green},${blue})`;
      aCtx.fillRect(x, y, w, h);

      const bumpBase = 160 + Math.floor(rand() * 48);
      bCtx.fillStyle = `rgb(${bumpBase},${bumpBase},${bumpBase})`;
      bCtx.fillRect(x, y, w, h);

      const roughBase = 175 + Math.floor(rand() * 40);
      rCtx.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
      rCtx.fillRect(x, y, w, h);

      // Tactile kiln-fired mineral speckles on each brick
      for (let s = 0; s < 22; s++) {
        const sx = x + rand() * w;
        const sy = y + rand() * h;
        const sw = 2 + rand() * 8;
        const sh = 1.5 + rand() * 4;
        aCtx.fillStyle = rand() > 0.5 ? 'rgba(20,14,12,0.22)' : 'rgba(220,175,150,0.1)';
        aCtx.fillRect(sx, sy, sw, sh);
        bCtx.fillStyle = rand() > 0.5 ? 'rgba(95,95,95,0.4)' : 'rgba(235,235,235,0.35)';
        bCtx.fillRect(sx, sy, sw, sh);
      }
    }
  }

  cachedBrick = {
    map: finalizeTexture(albedoCanvas, { repeat: [2, 1.5], srgb: true }),
    bumpMap: finalizeTexture(bumpCanvas, { repeat: [2, 1.5] }),
    roughnessMap: finalizeTexture(roughCanvas, { repeat: [2, 1.5] }),
  };
  return cachedBrick;
}

let cachedSoftbox: THREE.CanvasTexture | null = null;
export function getSoftboxDiffuserTexture(): THREE.CanvasTexture {
  if (cachedSoftbox) return cachedSoftbox;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size * 0.68);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.65, '#eef6ff');
  grad.addColorStop(1, '#9fb8d4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Ripstop nylon weave grid
  ctx.strokeStyle = 'rgba(180, 200, 225, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  cachedSoftbox = finalizeTexture(canvas, { repeat: [1, 1], srgb: true });
  return cachedSoftbox;
}
