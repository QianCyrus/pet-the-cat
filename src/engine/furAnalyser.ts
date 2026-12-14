import type { CatPose } from '../types';

export interface GuardHairSeed {
  /** Normalized photo UV [0..1] */
  u: number;
  v: number;
  /** Natural fur grain direction */
  gx: number;
  gy: number;
  /** Real sampled hair tip color (RGB 0..1) */
  r: number;
  g: number;
  b: number;
  /** Lighter/warmer undercoat root color (RGB 0..1) */
  ur: number;
  ug: number;
  ub: number;
  /** Strand length & pile thickness */
  length: number;
  pile: number;
  /** Random phase for natural organic stagger */
  phase: number;
}

export interface AnalysedCoatData {
  width: number;
  height: number;
  /** RGBA8 fibre map: R=crest, G=lockX, B=lockY, A=pileMask */
  fibrePixels: Uint8Array;
  /** Sampled real-color guard hair seeds distributed across the cat's fur */
  guardHairs: GuardHairSeed[];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes anatomical fur grain tangent (gx, gy) and plush pile thickness [0..1]
 * for studio overhead cat photos (back view & belly view) and original bedroom photos.
 */
export function evalAnatomicalGrain(
  u: number,
  v: number,
  pose: CatPose,
  isRealPhoto = false,
): { gx: number; gy: number; pile: number } {
  if (isRealPhoto) {
    if (pose === 'belly') {
      // real-belly.jpg: head (0.52,0.40), belly (0.38,0.62)
      const dx = u - 0.52;
      const dy = v - 0.40;
      const len = Math.hypot(dx, dy) + 1e-4;
      const bellyMask = smoothstep(0.42, 0.14, Math.hypot((u - 0.44) / 0.85, (v - 0.50) / 1.05));
      return { gx: dx / len, gy: dy / len, pile: bellyMask * 0.9 };
    } else {
      const dx = u - 0.60;
      const dy = v - 0.37;
      const len = Math.hypot(dx, dy) + 1e-4;
      const faceMask = smoothstep(0.50, 0.16, Math.hypot(u - 0.64, v - 0.36));
      return { gx: dx / len, gy: dy / len, pile: faceMask * 0.78 };
    }
  }

  if (pose === 'back') {
    // Studio demo-back.jpg: nose(0.175,0.51), head(0.26,0.48), torso(0.50,0.52), tail(0.70..0.94)
    const mTorso = smoothstep(0.35, 0.14, Math.hypot((u - 0.50) / 0.72, (v - 0.51) / 0.60));
    const mHead = smoothstep(0.20, 0.08, Math.hypot((u - 0.26) / 0.78, (v - 0.48) / 0.82));
    const mTail =
      smoothstep(0.11, 0.03, Math.abs(v - 0.51 - Math.sin(Math.max(0, u - 0.70) * 10) * 0.055)) *
      smoothstep(0.66, 0.73, u) *
      smoothstep(0.96, 0.88, u);
    // Reduce pile right on thin ears & nose tip so they stay crisp
    const earL = smoothstep(0.065, 0.02, Math.hypot(u - 0.265, v - 0.365));
    const earR = smoothstep(0.065, 0.02, Math.hypot(u - 0.275, v - 0.575));
    const nose = smoothstep(0.045, 0.015, Math.hypot(u - 0.175, v - 0.51));
    const rawPile = Math.max(mTorso, mHead * 0.82, mTail * 0.72);
    const pile = clamp(rawPile * (1 - 0.65 * Math.max(earL, earR)) * (1 - 0.8 * nose), 0, 1);

    let gx = 1.0;
    let gy = (v - 0.51) * 0.95;
    if (u < 0.34) {
      // Hair radiates smoothly backward from nose over forehead & cheeks
      gx = u - 0.165;
      gy = (v - 0.50) * 1.15;
    } else if (u > 0.70) {
      // Tail curve tangent
      gx = 0.92;
      gy = Math.cos((u - 0.70) * 10) * 0.45 + (u > 0.86 ? 0.55 : 0);
    }
    const len = Math.hypot(gx, gy) + 1e-5;
    return { gx: gx / len, gy: gy / len, pile };
  } else {
    // Studio demo-belly.jpg: head(0.235,0.49), nose(0.245,0.525), plush white belly(0.48,0.51), tail(0.71..0.94)
    const mBelly = smoothstep(0.37, 0.12, Math.hypot((u - 0.49) / 0.74, (v - 0.515) / 0.66));
    const mHead = smoothstep(0.20, 0.08, Math.hypot((u - 0.235) / 0.74, (v - 0.49) / 0.80));
    const mTail =
      smoothstep(0.12, 0.03, Math.abs(v - 0.52 - Math.sin(Math.max(0, u - 0.71) * 9.5) * 0.055)) *
      smoothstep(0.68, 0.74, u) *
      smoothstep(0.96, 0.88, u);
    // Keep eyes, nose, and pink toe beans razor crisp (zero fur displacement over eyes/nose!)
    const eye1 = smoothstep(0.036, 0.015, Math.hypot(u - 0.232, v - 0.458));
    const eye2 = smoothstep(0.036, 0.015, Math.hypot(u - 0.206, v - 0.542));
    const nose = smoothstep(0.034, 0.012, Math.hypot(u - 0.246, v - 0.524));
    const faceKeep = Math.max(eye1, eye2, nose);

    // Belly fur is EXTRA lush & fluffy!
    const bellyBoost = smoothstep(0.22, 0.04, Math.hypot((u - 0.49) / 0.85, (v - 0.52) / 0.62));
    const rawPile = Math.max(mBelly * (0.85 + 0.25 * bellyBoost), mHead * 0.72, mTail * 0.78);
    const pile = clamp(rawPile * (1 - 0.96 * faceKeep), 0, 1);

    let gx = 0.65;
    let gy = Math.sign(v - 0.515 || 1) * (0.55 + Math.abs(v - 0.515) * 2.2);
    if (u < 0.31) {
      gx = u - 0.23;
      gy = v - 0.50;
    } else if (u > 0.71) {
      gx = 0.92;
      gy = Math.cos((u - 0.71) * 9.5) * 0.45 + (u > 0.86 ? 0.55 : 0);
    }
    const len = Math.hypot(gx, gy) + 1e-5;
    return { gx: gx / len, gy: gy / len, pile };
  }
}

/**
 * Analyses a loaded cat photograph to build:
 *  1) Pixel-accurate photographic Hair-Lock & Fibre Map (ridge crest, real clump travel vector, pile mask)
 *  2) ~2,800 real-colored Guard Hair seeds sampled straight from the cat's actual fur pixels
 */
export function analyseCatPhoto(
  img: HTMLImageElement,
  pose: CatPose,
  isRealPhoto = false,
): AnalysedCoatData {
  const maxW = 960;
  const scale = Math.min(1, maxW / Math.max(img.naturalWidth, 1));
  const w = Math.max(64, Math.round(img.naturalWidth * scale));
  const h = Math.max(64, Math.round(img.naturalHeight * scale));

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Estimate background linen color from the 4 corners (for clean automatic cat-vs-cloth separation)
  const sampleRGB = (px: number, py: number) => {
    const idx = (clamp(py, 0, h - 1) * w + clamp(px, 0, w - 1)) * 4;
    return [data[idx], data[idx + 1], data[idx + 2]];
  };
  const c1 = sampleRGB(Math.round(w * 0.04), Math.round(h * 0.06));
  const c2 = sampleRGB(Math.round(w * 0.96), Math.round(h * 0.06));
  const c3 = sampleRGB(Math.round(w * 0.04), Math.round(h * 0.94));
  const c4 = sampleRGB(Math.round(w * 0.96), Math.round(h * 0.94));
  const bgR = (c1[0] + c2[0] + c3[0] + c4[0]) * 0.25;
  const bgG = (c1[1] + c2[1] + c3[1] + c4[1]) * 0.25;
  const bgB = (c1[2] + c2[2] + c3[2] + c4[2]) * 0.25;

  // Perceptual luminance buffer
  const luma = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    luma[i] = (2 * data[o] + 5 * data[o + 1] + data[o + 2]) * 0.125;
  }

  const fibrePixels = new Uint8Array(w * h * 4);

  // Extract real photographic hair-lock ridges, slopes, splay vectors, and accurate cat-fur pile mask
  for (let y = 2; y < h - 2; y++) {
    const v = y / h;
    for (let x = 2; x < w - 2; x++) {
      const u = x / w;
      const idx = y * w + x;
      const o = idx * 4;

      const { gx, gy, pile: geomPile } = evalAnatomicalGrain(u, v, pose, isRealPhoto);

      // Color separation from linen background (prevents linen cloth from lifting like fur!)
      let finalPile = geomPile;
      if (!isRealPhoto && geomPile > 0.01) {
        const dr = data[o] - bgR;
        const dg = data[o + 1] - bgG;
        const db = data[o + 2] - bgB;
        const colorDiff = Math.hypot(dr, dg, db);
        // White belly fur is brighter than beige linen; orange fur is warmer/more saturated; shadow edge is darker
        const isCatPixel = smoothstep(14, 34, colorDiff);
        // Inside core body ellipse, trust geometry even where fur tone briefly crosses linen tone
        const coreTrust = smoothstep(0.45, 0.78, geomPile);
        finalPile = geomPile * Math.max(isCatPixel, coreTrust);
      }

      if (finalPile < 0.01) {
        fibrePixels[o] = 128;
        fibrePixels[o + 1] = 128;
        fibrePixels[o + 2] = 128;
        fibrePixels[o + 3] = 0;
        continue;
      }

      // Sample along & across the real fur grain at multi-pixel lock scale!
      const ax = Math.round(gx * 2.0);
      const ay = Math.round(gy * 2.0);
      const cx = Math.round(-gy * 2.0);
      const cy = Math.round(gx * 2.0);

      const sampleL = (sx: number, sy: number) =>
        luma[clamp(sy, 0, h - 1) * w + clamp(sx, 0, w - 1)];

      const c0 = luma[idx];
      const core = (2 * c0 + sampleL(x + ax, y + ay) + sampleL(x - ax, y - ay)) * 0.25;
      const left =
        (2 * sampleL(x - cx, y - cy) +
          sampleL(x - cx - ax, y - cy - ay) +
          sampleL(x - cx + ax, y - cy + ay)) *
        0.25;
      const right =
        (2 * sampleL(x + cx, y + cy) +
          sampleL(x + cx - ax, y + cy - ay) +
          sampleL(x + cx + ax, y + cy + ay)) *
        0.25;

      // Also sample finer 1px strand detail for crisp individual hair sharpness!
      const fineCross =
        c0 - 0.5 * (sampleL(x - Math.round(-gy), y - Math.round(gx)) + sampleL(x + Math.round(-gy), y + Math.round(gx)));

      const range = 5.5 + 0.052 * core;
      const crest = clamp(((core - 0.5 * (left + right)) + fineCross * 0.65) / range, -1, 1);
      const slope = clamp((left - right) / (2.0 * range), -1, 1);

      // Lock displacement vector: top crest hairs travel strongly along grain; slopes splay outward!
      const travel = 0.58 + 0.42 * crest;
      const splay = 0.46 * slope;
      const lx = clamp(travel * gx - splay * gy, -1, 1);
      const ly = clamp(travel * gy + splay * gx, -1, 1);

      fibrePixels[o] = Math.round(128 + 127 * crest);
      fibrePixels[o + 1] = Math.round(128 + 127 * lx);
      fibrePixels[o + 2] = Math.round(128 + 127 * ly);
      fibrePixels[o + 3] = Math.round(255 * clamp(finalPile, 0, 1));
    }
  }

  // Deterministic pseudo-random sampling of ~2,800 real-colored guard hairs across the cat's fur!
  const guardHairs: GuardHairSeed[] = [];
  const targetCount = pose === 'belly' ? 3000 : 2500;
  let seed = pose === 'belly' ? 918273 : 372819;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  let attempts = 0;
  while (guardHairs.length < targetCount && attempts < targetCount * 8) {
    attempts++;
    const u = 0.14 + rand() * 0.80;
    const v = 0.22 + rand() * 0.58;
    const px = clamp(Math.floor(u * w), 2, w - 3);
    const py = clamp(Math.floor(v * h), 2, h - 3);
    const o = (py * w + px) * 4;
    const pile = fibrePixels[o + 3] / 255;
    if (pile < 0.28 || rand() > pile * 1.15) continue;

    const { gx, gy } = evalAnatomicalGrain(u, v, pose, isRealPhoto);
    const r = data[o] / 255;
    const g = data[o + 1] / 255;
    const b = data[o + 2] / 255;

    // Fluffy undercoat tends to be slightly brighter & warmer (creamier on orange/white fur!)
    const ur = clamp(r * 1.14 + 0.08, 0, 1);
    const ug = clamp(g * 1.12 + 0.06, 0, 1);
    const ub = clamp(b * 1.08 + 0.04, 0, 1);

    const isBellyCenter = pose === 'belly' && u > 0.30 && u < 0.68 && Math.abs(v - 0.52) < 0.18;
    const baseLen = isBellyCenter ? 0.022 + rand() * 0.018 : 0.015 + rand() * 0.013;

    guardHairs.push({
      u,
      v,
      gx,
      gy,
      r,
      g,
      b,
      ur,
      ug,
      ub,
      length: baseLen,
      pile,
      phase: rand() * Math.PI * 2,
    });
  }

  return { width: w, height: h, fibrePixels, guardHairs };
}
