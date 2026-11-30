import * as THREE from 'three';
import { clampByte, createSeededRandom, fbm3D, ridged3D, smoothstep } from './noise';

export interface PlanetTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  cloudsMap?: THREE.CanvasTexture;
  nightMap?: THREE.CanvasTexture;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

interface Crater {
  x: number;
  y: number;
  z: number;
  radius: number;
  depth: number;
}

function generateCraters(count: number, seed: number, minR: number, maxR: number): Crater[] {
  const rand = createSeededRandom(seed);
  const craters: Crater[] = [];
  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const sqrt1u2 = Math.sqrt(1 - u * u);
    const r = minR + Math.pow(rand(), 2.4) * (maxR - minR);
    craters.push({
      x: sqrt1u2 * Math.cos(theta),
      y: u,
      z: sqrt1u2 * Math.sin(theta),
      radius: r,
      depth: 0.4 + rand() * 0.6,
    });
  }
  return craters;
}

function sampleCraters(nx: number, ny: number, nz: number, craters: Crater[]): number {
  let delta = 0;
  for (let i = 0; i < craters.length; i++) {
    const c = craters[i];
    const dx = nx - c.x;
    const dy = ny - c.y;
    const dz = nz - c.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    const rOuter = c.radius * 1.38;
    if (distSq < rOuter * rOuter) {
      const d = Math.sqrt(distSq) / c.radius;
      if (d < 1.0) {
        const bowl = (d * d - 1.0) * 0.55;
        delta += bowl * c.depth;
      } else {
        const rimT = (d - 1.0) / 0.38;
        const rim = Math.sin((1.0 - rimT) * Math.PI) * 0.24;
        delta += rim * c.depth;
      }
    }
  }
  return delta;
}

export function createMercuryTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = w;
  colorCanvas.height = bumpCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(w, h);
  const bImg = bCtx.createImageData(w, h);

  const craters = generateCraters(95, 101, 0.04, 0.22);

  for (let py = 0; py < h; py++) {
    const lat = (py / (h - 1) - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const base = fbm3D(nx * 3.2, ny * 3.2, nz * 3.2, 4, 17);
      const micro = fbm3D(nx * 11, ny * 11, nz * 11, 3, 29);
      const cr = sampleCraters(nx, ny, nz, craters);
      const elev = Math.max(0, Math.min(1, base * 0.65 + micro * 0.25 + cr * 0.5 + 0.1));

      const idx = (py * w + px) * 4;
      const shade = 78 + elev * 102;
      cImg.data[idx] = clampByte(shade * 1.04);
      cImg.data[idx + 1] = clampByte(shade * 0.99);
      cImg.data[idx + 2] = clampByte(shade * 0.93);
      cImg.data[idx + 3] = 255;

      const bVal = clampByte(elev * 255);
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    bumpMap: finalizeTexture(bumpCanvas, false, maxAnisotropy),
  };
}

export function createMoonTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 384;
  const h = 192;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = w;
  colorCanvas.height = bumpCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(w, h);
  const bImg = bCtx.createImageData(w, h);

  const craters = generateCraters(75, 404, 0.04, 0.24);

  for (let py = 0; py < h; py++) {
    const lat = (py / (h - 1) - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const maria = smoothstep(0.36, 0.58, fbm3D(nx * 2.1, ny * 2.1, nz * 2.1, 4, 88));
      const detail = fbm3D(nx * 9.5, ny * 9.5, nz * 9.5, 3, 99);
      const cr = sampleCraters(nx, ny, nz, craters);

      const lum = Math.max(0, Math.min(1, 0.32 + maria * 0.42 + detail * 0.16 + cr * 0.35));
      const idx = (py * w + px) * 4;
      const v = clampByte(lum * 225);
      cImg.data[idx] = v;
      cImg.data[idx + 1] = clampByte(v * 0.99);
      cImg.data[idx + 2] = clampByte(v * 0.97);
      cImg.data[idx + 3] = 255;

      const bVal = clampByte((0.5 + cr * 0.65 + (detail - 0.5) * 0.4) * 255);
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    bumpMap: finalizeTexture(bumpCanvas, false, maxAnisotropy),
  };
}

export function createVenusTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const lat = (py / (h - 1) - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const warp = fbm3D(nx * 2.4, ny * 3.8, nz * 2.4, 4, 203);
      const swirl = fbm3D(
        nx * 1.8 + warp * 1.2,
        ny * 6.5 + warp * 0.55,
        nz * 1.8 - warp * 1.2,
        4,
        219,
      );
      const band = 0.5 + 0.5 * Math.sin(ny * 7.5 + swirl * 4.5);
      const mix = swirl * 0.65 + band * 0.35;

      const idx = (py * w + px) * 4;
      // Creamy sulfur ivory to warm amber-ochre clouds
      img.data[idx] = clampByte(192 + mix * 52);
      img.data[idx + 1] = clampByte(150 + mix * 64);
      img.data[idx + 2] = clampByte(88 + mix * 58);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return { map: finalizeTexture(canvas, true, maxAnisotropy) };
}

export function createEarthTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 1024;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const cloudCanvas = document.createElement('canvas');
  const nightCanvas = document.createElement('canvas');

  colorCanvas.width = roughCanvas.width = bumpCanvas.width = cloudCanvas.width = nightCanvas.width = w;
  colorCanvas.height = roughCanvas.height = bumpCanvas.height = cloudCanvas.height = nightCanvas.height = h;

  const cCtx = colorCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const clCtx = cloudCanvas.getContext('2d')!;
  const nCtx = nightCanvas.getContext('2d')!;

  const cImg = cCtx.createImageData(w, h);
  const rImg = rCtx.createImageData(w, h);
  const bImg = bCtx.createImageData(w, h);
  const clImg = clCtx.createImageData(w, h);
  const nImg = nCtx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const lat = (py / (h - 1) - 0.5) * Math.PI;
    const absLat = Math.abs(lat) / (Math.PI * 0.5);
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      // Continents with domain warp for natural coastlines
      const wx = fbm3D(nx * 1.9, ny * 1.9, nz * 1.9, 3, 311) * 0.45;
      const wy = fbm3D(nx * 1.9 + 5.2, ny * 1.9, nz * 1.9, 3, 317) * 0.45;
      const continent = fbm3D(nx * 2.3 + wx, ny * 2.3 + wy, nz * 2.3 - wx, 5, 331);
      const mountains = ridged3D(nx * 6.5, ny * 6.5, nz * 6.5, 4, 349);
      const moisture = fbm3D(nx * 3.4 + 2.1, ny * 3.4, nz * 3.4 - 1.4, 4, 367);

      const seaLevel = 0.51;
      const polarIce = smoothstep(0.76, 0.9, absLat + (continent - 0.5) * 0.22);

      let r = 0;
      let g = 0;
      let b = 0;
      let rough = 220;
      let bump = 110;
      let cityGlow = 0;

      if (polarIce > 0.55) {
        // Polar ice cap
        const iceMix = smoothstep(0.55, 0.85, polarIce);
        r = 218 + iceMix * 24;
        g = 228 + iceMix * 20;
        b = 238 + iceMix * 15;
        rough = 190;
        bump = 148;
      } else if (continent < seaLevel) {
        // Ocean: deep navy to coastal cerulean shelf
        const depth = smoothstep(0.28, seaLevel, continent);
        r = 10 + depth * 22;
        g = 32 + depth * 56;
        b = 76 + depth * 72;
        rough = 48; // Glossy ocean specular sun glint
        bump = 96;
      } else {
        // Land biomes
        const landElev = smoothstep(seaLevel, 0.82, continent);
        const aridity = smoothstep(0.32, 0.68, moisture) * (1.0 - smoothstep(0.55, 0.8, absLat));
        const mountainMask = smoothstep(0.52, 0.82, mountains * landElev * 1.6);

        // Temperate / tropical green
        let lr = 36 + (1 - landElev) * 18;
        let lg = 76 + (1 - landElev) * 28;
        let lb = 34 + (1 - landElev) * 14;

        // Blend desert ochre/sand in subtropical arid belts
        const desertBelt = (1.0 - Math.abs(absLat - 0.28) * 2.6) * aridity;
        const dMix = Math.max(0, Math.min(1, desertBelt * 1.4));
        lr = lr * (1 - dMix) + 178 * dMix;
        lg = lg * (1 - dMix) + 148 * dMix;
        lb = lb * (1 - dMix) + 102 * dMix;

        // Blend highland rock & snow peaks
        lr = lr * (1 - mountainMask) + (115 + mountainMask * 100) * mountainMask;
        lg = lg * (1 - mountainMask) + (110 + mountainMask * 102) * mountainMask;
        lb = lb * (1 - mountainMask) + (104 + mountainMask * 108) * mountainMask;

        r = lr;
        g = lg;
        b = lb;
        rough = 224;
        bump = 128 + landElev * 65 + mountainMask * 60;

        // Night city lights clustered along temperate coastlines and lowland plains
        if (absLat < 0.66 && landElev < 0.45) {
          const coastBias = smoothstep(0.45, 0.0, landElev);
          const urbanCluster = fbm3D(nx * 14, ny * 14, nz * 14, 3, 389);
          const urbanSparks = fbm3D(nx * 34, ny * 34, nz * 34, 2, 401);
          const pop = smoothstep(0.57, 0.77, urbanCluster) * smoothstep(0.52, 0.82, urbanSparks);
          cityGlow = pop * (0.45 + 0.55 * coastBias);
        }
      }

      const idx = (py * w + px) * 4;
      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      const rByte = clampByte(rough);
      rImg.data[idx] = rByte;
      rImg.data[idx + 1] = rByte;
      rImg.data[idx + 2] = rByte;
      rImg.data[idx + 3] = 255;

      const bByte = clampByte(bump);
      bImg.data[idx] = bByte;
      bImg.data[idx + 1] = bByte;
      bImg.data[idx + 2] = bByte;
      bImg.data[idx + 3] = 255;

      // Swirling weather systems / clouds
      const cw = fbm3D(nx * 2.6, ny * 3.4, nz * 2.6, 3, 419);
      const clouds = fbm3D(
        nx * 4.5 + cw * 1.15,
        ny * 5.2 - cw * 0.6,
        nz * 4.5 - cw * 1.15,
        4,
        433,
      );
      const cloudAlpha = smoothstep(0.49, 0.74, clouds) * 0.92;
      clImg.data[idx] = 248;
      clImg.data[idx + 1] = 250;
      clImg.data[idx + 2] = 255;
      clImg.data[idx + 3] = clampByte(cloudAlpha * 255);

      // Warm sodium-amber city lights on night map
      nImg.data[idx] = clampByte(cityGlow * 255);
      nImg.data[idx + 1] = clampByte(cityGlow * 195);
      nImg.data[idx + 2] = clampByte(cityGlow * 105);
      nImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  clCtx.putImageData(clImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    roughnessMap: finalizeTexture(roughCanvas, false, maxAnisotropy),
    bumpMap: finalizeTexture(bumpCanvas, false, maxAnisotropy),
    cloudsMap: finalizeTexture(cloudCanvas, true, maxAnisotropy),
    nightMap: finalizeTexture(nightCanvas, true, maxAnisotropy),
  };
}

export function createMarsTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = w;
  colorCanvas.height = bumpCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(w, h);
  const bImg = bCtx.createImageData(w, h);

  const craters = generateCraters(60, 505, 0.04, 0.18);

  for (let py = 0; py < h; py++) {
    const lat = (py / (h - 1) - 0.5) * Math.PI;
    const absLat = Math.abs(lat) / (Math.PI * 0.5);
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const terrain = fbm3D(nx * 2.8, ny * 2.8, nz * 2.8, 4, 521);
      const darkBasalt = smoothstep(0.35, 0.62, fbm3D(nx * 2.1 + 3.0, ny * 2.1, nz * 2.1, 3, 541));
      const detail = fbm3D(nx * 9.0, ny * 9.0, nz * 9.0, 3, 563);
      const cr = sampleCraters(nx, ny, nz, craters);

      const iceCap = smoothstep(0.84, 0.94, absLat + (terrain - 0.5) * 0.12);

      let r = 132 + darkBasalt * 78 + detail * 20;
      let g = 62 + darkBasalt * 48 + detail * 14;
      let b = 38 + darkBasalt * 28 + detail * 8;

      if (iceCap > 0.01) {
        r = r * (1 - iceCap) + 232 * iceCap;
        g = g * (1 - iceCap) + 226 * iceCap;
        b = b * (1 - iceCap) + 220 * iceCap;
      }

      const idx = (py * w + px) * 4;
      cImg.data[idx] = clampByte(r);
      cImg.data[idx + 1] = clampByte(g);
      cImg.data[idx + 2] = clampByte(b);
      cImg.data[idx + 3] = 255;

      const bVal = clampByte((0.45 + terrain * 0.3 + cr * 0.45 + detail * 0.15) * 255);
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  return {
    map: finalizeTexture(colorCanvas, true, maxAnisotropy),
    bumpMap: finalizeTexture(bumpCanvas, false, maxAnisotropy),
  };
}

export function createJupiterTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  // Authentic multi-band Jovian palette stops
  const palette: [number, number, number][] = [
    [138, 124, 108], // polar muted umber
    [214, 198, 174], // temperate ivory zone
    [168, 114, 78],  // north equatorial rust belt
    [232, 220, 198], // bright equatorial zone
    [176, 108, 72],  // south equatorial ochre-terracotta belt
    [224, 206, 182], // south tropical zone
    [152, 112, 86],  // temperate sienna belt
    [126, 118, 108], // south polar hood
  ];

  const samplePalette = (t: number): [number, number, number] => {
    const clamped = Math.max(0, Math.min(0.9999, t));
    const scaled = clamped * (palette.length - 1);
    const i = Math.floor(scaled);
    const f = scaled - i;
    const c0 = palette[i];
    const c1 = palette[i + 1];
    return [
      c0[0] + (c1[0] - c0[0]) * f,
      c0[1] + (c1[1] - c0[1]) * f,
      c0[2] + (c1[2] - c0[2]) * f,
    ];
  };

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const u = px / w;
      const lon = u * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      // Zonal jetstream turbulence
      const turb = fbm3D(nx * 3.8, ny * 11.0, nz * 3.8, 4, 607);
      const eddy = fbm3D(nx * 8.5 + turb * 0.9, ny * 22.0, nz * 8.5 - turb * 0.9, 3, 619);

      const bandCoord =
        v +
        (turb - 0.5) * 0.065 +
        (eddy - 0.5) * 0.025 +
        Math.sin(v * Math.PI * 14 + turb * 5.0) * 0.014;

      let [r, g, b] = samplePalette(bandCoord);

      // Fine bright/dark atmospheric striations
      const striation = Math.sin(bandCoord * 52.0 + eddy * 4.0) * 10;
      r += striation;
      g += striation * 0.88;
      b += striation * 0.72;

      // Great Red Spot at ~22° South
      const spotLat = 0.62;
      const spotLon = 0.34;
      let dLon = u - spotLon;
      if (dLon > 0.5) dLon -= 1;
      if (dLon < -0.5) dLon += 1;
      const dLat = v - spotLat;
      const spotDist = Math.sqrt((dLon / 0.068) ** 2 + (dLat / 0.044) ** 2);
      if (spotDist < 1.35) {
        const spotCore = 1.0 - smoothstep(0.1, 1.0, spotDist);
        const swirlAngle = Math.atan2(dLat / 0.044, dLon / 0.068) + (1.0 - spotDist) * 4.5;
        const spotSwirl = 0.5 + 0.5 * Math.sin(swirlAngle * 3.0 + turb * 4.0);
        const sr = 196 + spotSwirl * 26;
        const sg = 82 + spotSwirl * 34;
        const sb = 54 + spotSwirl * 22;
        r = r * (1 - spotCore) + sr * spotCore;
        g = g * (1 - spotCore) + sg * spotCore;
        b = b * (1 - spotCore) + sb * spotCore;
      }

      const idx = (py * w + px) * 4;
      img.data[idx] = clampByte(r);
      img.data[idx + 1] = clampByte(g);
      img.data[idx + 2] = clampByte(b);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return { map: finalizeTexture(canvas, true, maxAnisotropy) };
}

export function createSaturnTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const absLat = Math.abs(lat) / (Math.PI * 0.5);
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const haze = fbm3D(nx * 2.5, ny * 9.0, nz * 2.5, 3, 709);
      const fine = Math.sin(v * 38.0 + haze * 2.2) * 0.5 + 0.5;
      const broad = Math.sin(v * 11.5 + haze * 1.4) * 0.5 + 0.5;

      // Subtle polar slate-gold hexagon darkening
      const polarDark = smoothstep(0.68, 0.98, absLat);

      let r = 206 + broad * 26 + fine * 10 - polarDark * 56;
      let g = 184 + broad * 24 + fine * 9 - polarDark * 48;
      let b = 136 + broad * 22 + fine * 8 - polarDark * 26;

      const idx = (py * w + px) * 4;
      img.data[idx] = clampByte(r);
      img.data[idx + 1] = clampByte(g);
      img.data[idx + 2] = clampByte(b);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return { map: finalizeTexture(canvas, true, maxAnisotropy) };
}

export function createUranusTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const n = fbm3D(nx * 2.2, ny * 6.0, nz * 2.2, 3, 809);
      const band = Math.sin(v * 12.0 + n * 1.1) * 0.5 + 0.5;

      const idx = (py * w + px) * 4;
      img.data[idx] = clampByte(150 + band * 28);
      img.data[idx + 1] = clampByte(208 + band * 24);
      img.data[idx + 2] = clampByte(218 + band * 20);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return { map: finalizeTexture(canvas, true, maxAnisotropy) };
}

export function createNeptuneTextures(maxAnisotropy: number): PlanetTextureBundle {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const swirl = fbm3D(nx * 3.0, ny * 9.0, nz * 3.0, 4, 907);
      const band = Math.sin(v * 18.0 + swirl * 3.2) * 0.5 + 0.5;
      const cirrus = smoothstep(0.68, 0.84, fbm3D(nx * 5.0, ny * 20.0, nz * 5.0, 3, 929));

      const idx = (py * w + px) * 4;
      img.data[idx] = clampByte(38 + band * 30 + cirrus * 120);
      img.data[idx + 1] = clampByte(78 + band * 52 + cirrus * 115);
      img.data[idx + 2] = clampByte(174 + band * 56 + cirrus * 65);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return { map: finalizeTexture(canvas, true, maxAnisotropy) };
}

export function createGalileanMoonTexture(
  baseRgb: [number, number, number],
  accentRgb: [number, number, number],
  seed: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const lat = (py / (h - 1) - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let px = 0; px < w; px++) {
      const lon = (px / w) * Math.PI * 2;
      const nx = cosLat * Math.cos(lon);
      const ny = sinLat;
      const nz = cosLat * Math.sin(lon);

      const n = fbm3D(nx * 4.2, ny * 4.2, nz * 4.2, 4, seed);
      const idx = (py * w + px) * 4;
      img.data[idx] = clampByte(baseRgb[0] * (1 - n) + accentRgb[0] * n);
      img.data[idx + 1] = clampByte(baseRgb[1] * (1 - n) + accentRgb[1] * n);
      img.data[idx + 2] = clampByte(baseRgb[2] * (1 - n) + accentRgb[2] * n);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return finalizeTexture(canvas, true, maxAnisotropy);
}
