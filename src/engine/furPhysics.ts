import type { CatPose, TrackedHand } from '../types';
import { evalAnatomicalGrain } from './furAnalyser';

export interface FurFieldSample {
  /** Lifted/curled fur height [-0.35 sleek .. 1.0 fluffed against grain] */
  height: number;
  /** Lateral + parting displacement X */
  partX: number;
  /** Lateral + parting displacement Y */
  partY: number;
  /** Direct fingertip pressure indentation [0..1] */
  press: number;
  /** Loose skin elastic slide X */
  skinX: number;
  /** Loose skin elastic slide Y */
  skinY: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Physical cat-coat & loose-skin simulation on an 84x52 grid (<0.35ms/frame):
 *  - Directional grain physics: petting WITH grain flattens into sleek velvety sheen;
 *    petting AGAINST grain or swirling belly lifts & curls individual locks upward!
 *  - Underdamped harmonic spring-back: hairs pinned under passing fingertips POP up
 *    and bounce softly as fingertips glide away!
 *  - Multi-finger parting furrows: each of the 5 fingertips parts fur sideways into
 *    distinct realistic finger-combed tracks!
 *  - BareSkin elastic hide-rolling wave: loose scruff/back/belly skin bunches gently
 *    into a shadowed ridge ahead of your moving palm and glides back elastically!
 */
export class FurPhysicsGrid {
  readonly cols = 84;
  readonly rows = 52;
  readonly count: number;

  // Static per-cell anatomical fur grain & pile properties
  private grainX: Float32Array;
  private grainY: Float32Array;
  private pile: Float32Array;
  private recovery: Float32Array;

  // Dynamic fur state per cell
  private bend: Float32Array;      // target curl / ruffled state [0..1]
  private height: Float32Array;    // actual lifted pile height [0..1] (underdamped spring!)
  private vel: Float32Array;       // spring velocity of pile height
  private sleek: Float32Array;     // with-grain smooth flattened sheen [0..1]
  private partX: Float32Array;     // lateral parting displacement X [-1..1]
  private partY: Float32Array;     // lateral parting displacement Y [-1..1]
  private press: Float32Array;     // finger pressure depression [0..1]

  // Loose cat skin rolling wave state (BareSkin)
  private skinDx = 0;
  private skinDy = 0;
  private skinAmount = 0;
  private skinU = 0.48;
  private skinV = 0.51;
  private skinNx = 1;
  private skinNy = 0;
  private skinSeated = false;

  // Packed RGBA8 upload buffers for zero-copy WebGL2 texSubImage2D!
  /** Fur state texture: R=lift(0.25=rest, <0.25=sleek, >0.25=fluffed), G=partX, B=partY, A=press */
  readonly furTexData: Uint8Array;
  /** Skin wave texture: R=skinSlideX, G=skinSlideY, B=skinFoldLight, A=sleekSheen */
  readonly skinTexData: Uint8Array;

  private lastPose: CatPose | null = null;
  private lastIsReal = false;

  constructor() {
    this.count = this.cols * this.rows;
    this.grainX = new Float32Array(this.count);
    this.grainY = new Float32Array(this.count);
    this.pile = new Float32Array(this.count);
    this.recovery = new Float32Array(this.count);

    this.bend = new Float32Array(this.count);
    this.height = new Float32Array(this.count);
    this.vel = new Float32Array(this.count);
    this.sleek = new Float32Array(this.count);
    this.partX = new Float32Array(this.count);
    this.partY = new Float32Array(this.count);
    this.press = new Float32Array(this.count);

    this.furTexData = new Uint8Array(this.count * 4);
    this.skinTexData = new Uint8Array(this.count * 4);
    this.configurePose('belly', false);
    this.clear();
  }

  configurePose(pose: CatPose, isRealPhoto: boolean): void {
    if (this.lastPose === pose && this.lastIsReal === isRealPhoto) return;
    this.lastPose = pose;
    this.lastIsReal = isRealPhoto;
    const isBelly = pose === 'belly';

    for (let j = 0; j < this.rows; j++) {
      const v = (j + 0.5) / this.rows;
      for (let i = 0; i < this.cols; i++) {
        const u = (i + 0.5) / this.cols;
        const idx = j * this.cols + i;
        const g = evalAnatomicalGrain(u, v, pose, isRealPhoto);
        this.grainX[idx] = g.gx;
        this.grainY[idx] = g.gy;
        this.pile[idx] = g.pile;
        // Organic spatial variation in recovery rate so fur tufts settle unevenly like real hair!
        const wave = 0.5 * Math.sin(53 * u + 17 * v) + 0.5 * Math.sin(35 * v - 21 * u);
        // Fluffy belly fur holds combed/ruffled trails longer than sleeker back fur!
        const baseRate = isBelly ? 0.24 : 0.36;
        this.recovery[idx] = baseRate * (1 + 0.26 * wave);
      }
    }
  }

  clear(): void {
    this.bend.fill(0);
    this.height.fill(0);
    this.vel.fill(0);
    this.sleek.fill(0);
    this.partX.fill(0);
    this.partY.fill(0);
    this.press.fill(0);
    this.skinDx = 0;
    this.skinDy = 0;
    this.skinAmount = 0;
    this.skinSeated = false;
    this.packTextures();
  }

  /**
   * Advances physical fur-pile, multi-finger parting, and loose-skin wave simulation.
   * Coordinates of `pads` must be in **photo UV space [0..1]** so physics aligns 1-to-1 with real fur pixels!
   */
  step(
    dt: number,
    pose: CatPose,
    isRealPhoto: boolean,
    photoPads: Array<{
      u: number;
      v: number;
      vx: number;
      vy: number;
      radius: number;
      pressure: number;
      scritch: number;
      isPalm: boolean;
    }>,
    fluffScale = 1.0,
  ): void {
    this.configurePose(pose, isRealPhoto);
    const safeDt = clamp(dt, 0.002, 0.045);
    const aspect = 9 / 16; // photo height / width
    const isBelly = pose === 'belly';

    // --- 1. UPDATE LOOSE CAT SKIN WAVE (BareSkin elastic hide rolling!) ---
    let palmContact: (typeof photoPads)[number] | null = null;
    for (const p of photoPads) {
      if (p.isPalm && p.pressure > 0.08) {
        if (!palmContact || p.pressure > palmContact.pressure) palmContact = p;
      }
    }
    if (!palmContact && photoPads.length > 0 && photoPads[0].pressure > 0.08) {
      palmContact = photoPads[0];
    }

    const skinTau = palmContact ? 0.115 : 0.095;
    const skinDecay = Math.exp(-safeDt / skinTau);
    this.skinDx *= skinDecay;
    this.skinDy *= skinDecay;

    if (palmContact) {
      const gain = skinTau * (1 - skinDecay) * palmContact.pressure;
      this.skinDx += gain * clamp(palmContact.vx, -1.1, 1.1);
      this.skinDy += gain * clamp(palmContact.vy * aspect, -1.1, 1.1);
      const blend = this.skinSeated ? -Math.expm1(-safeDt / 0.032) : 1;
      this.skinU += (palmContact.u - this.skinU) * blend;
      this.skinV += (palmContact.v - this.skinV) * blend;
      this.skinSeated = true;
    } else {
      this.skinSeated = false;
    }

    const skinLen = Math.hypot(this.skinDx, this.skinDy);
    if (skinLen < 0.0002) {
      this.skinAmount = 0;
    } else {
      this.skinNx = this.skinDx / skinLen;
      this.skinNy = this.skinDy / skinLen;
      const capped = Math.min(skinLen, 0.042);
      this.skinDx = this.skinNx * capped;
      this.skinDy = this.skinNy * capped;
      this.skinAmount = capped / 0.042;
    }

    // --- 2. UNDERDAMPED HARMONIC SPRING COEFFICIENTS FOR REAL HAIR POP-BACK ---
    const omega = isBelly ? 34 : 44;
    const damping = 0.69;
    const phase = safeDt * omega;
    const freq = Math.sqrt(1 - damping * damping);
    const springDecay = Math.exp(-damping * phase);
    const cs = springDecay * Math.cos(phase * freq);
    const sn = (springDecay * Math.sin(phase * freq)) / freq;
    const pressApproach = -Math.expm1(-safeDt / 0.028);
    const pressRelease = Math.exp(-safeDt * 13.0);

    // Precompute bounding box of all active pads for fast culling
    let minU = 2, maxU = -1, minV = 2, maxV = -1;
    const hasPads = photoPads.length > 0;
    if (hasPads) {
      for (const pad of photoPads) {
        const r = pad.radius * 2.1;
        if (pad.u - r < minU) minU = pad.u - r;
        if (pad.u + r > maxU) maxU = pad.u + r;
        if (pad.v - r / aspect < minV) minV = pad.v - r / aspect;
        if (pad.v + r / aspect > maxV) maxV = pad.v + r / aspect;
      }
    }

    // --- 3. STEP EVERY FUR CELL ---
    for (let j = 0; j < this.rows; j++) {
      const v = (j + 0.5) / this.rows;
      const inRow = hasPads && v >= minV && v <= maxV;
      for (let i = 0; i < this.cols; i++) {
        const idx = j * this.cols + i;
        const pileVal = this.pile[idx];
        if (pileVal < 0.02) {
          this.press[idx] *= pressRelease;
          continue;
        }

        const u = (i + 0.5) / this.cols;
        const gx = this.grainX[idx];
        const gy = this.grainY[idx];

        // Elastic recovery (faster when nearly flat, slower plush memory when strongly fluffed!)
        const curBend = this.bend[idx];
        const relax = Math.exp(-safeDt * this.recovery[idx] * (1 + 2.8 * clamp(1 - 2.6 * curBend, 0, 1)) / Math.max(0.65, fluffScale));
        let b = curBend * relax;
        let sl = this.sleek[idx] * Math.exp(-safeDt * 0.52);
        let px = this.partX[idx] * relax;
        let py = this.partY[idx] * relax;
        let pr = this.press[idx] * pressRelease;

        let localComp = 0;
        let caughtLift = 0;

        if (inRow && u >= minU && u <= maxU) {
          for (let k = 0; k < photoPads.length; k++) {
            const pad = photoPads[k];
            if (pad.pressure < 0.05) continue;

            const du = u - pad.u;
            const dv = (v - pad.v) * aspect;
            const d2 = du * du + dv * dv;
            const rad = pad.radius;
            const r2 = rad * rad;
            if (d2 > r2 * 4.0) continue;

            const w = Math.exp(-d2 / (r2 * 0.65));
            const load = pad.pressure * w;
            localComp = Math.max(localComp, load * (pad.isPalm ? 0.72 : 1.0));
            pr = Math.max(pr, load * (pad.isPalm ? 0.78 : 1.0));

            const vx = pad.vx;
            const vy = pad.vy * aspect;
            const spd = Math.hypot(vx, vy);
            const travel = spd * safeDt;

            if (spd > 0.025 || pad.scritch > 0.15) {
              const ux = spd > 0.025 ? vx / spd : -gx;
              const uy = spd > 0.025 ? vy / spd : -gy;

              // Dot products with natural fur grain!
              const along = ux * gx + uy * gy;
              const cross = uy * gx - ux * gy;

              // AGAINST-GRAIN LIFT (`逆毛`): dramatically catches & lifts hair locks!
              // Belly fur is fluffier so cross-strokes & swirls also fluff it right up!
              const against = clamp(
                -1.15 * along + (isBelly ? 0.62 : 0.28) * Math.abs(cross) + pad.scritch * 0.65,
                0,
                1.35,
              );
              // WITH-GRAIN SLEEK (`顺毛`): smooths down lifted locks into glossy velvet alignment!
              const withGrain = clamp(along, 0, 1);

              const work = (travel + pad.scritch * safeDt * 0.28) * load;
              const gain = -Math.expm1(-work * (isBelly ? 48 : 38));

              if (against > 0.06) {
                const targetBend = clamp(against * pileVal * (0.95 + 0.35 * fluffScale), 0, 1);
                b += (targetBend - b) * gain;
                sl *= 1 - gain * 0.85;
              } else if (withGrain > 0.15) {
                // Petting with the grain smooths fluffed fur back down cleanly!
                b *= 1 - gain * withGrain * 0.82;
                sl += (withGrain * pileVal - sl) * gain * 1.15;
              }

              // Multi-finger PARTING FURROWS: push hair outward sideways away from each fingertip center!
              const dist = Math.sqrt(d2) + 1e-4;
              const radX = du / dist;
              const radY = dv / dist;
              // Fingertips carve crisp parting furrows; palm drags hair gently in stroke direction
              const splayStrength = pad.isPalm ? 0.25 : 0.85;
              const ringMask = Math.exp(-Math.pow((dist / rad - 0.68) / 0.55, 2));
              const dragGain = -Math.expm1(-work * 26);

              px += (ux * 0.55 + radX * splayStrength * ringMask - px) * dragGain * (0.45 + 0.55 * against);
              py += (uy * 0.55 + radY * splayStrength * ringMask - py) * dragGain * (0.45 + 0.55 * against);

              // Trailing edge of fingertip catches & flips hair tips right as it sweeps past!
              const behind = -(du * ux + dv * uy) / rad;
              if (behind > 0.15 && behind < 1.35 && against > 0.12) {
                caughtLift = Math.max(caughtLift, against * load * 0.85 * pileVal);
              }
            }
          }
        }

        // Underdamped spring physics for lifted pile height!
        // While directly compressed under a finger, hairs flatten down; as finger leaves, they POP up!
        const targetH = b * (1 - 0.88 * localComp);
        let h = this.height[idx];
        let vSpring = this.vel[idx];
        if (localComp > 0.08 && h > targetH) {
          h += (targetH - h) * pressApproach;
          vSpring = 0;
        } else {
          const delta = h - targetH;
          const nextH = targetH + delta * cs + (vSpring + damping * delta * omega) * (sn / omega);
          const nextV = (vSpring * cs - (delta * omega + damping * vSpring) * sn);
          h = clamp(nextH, 0, 1.15);
          vSpring = nextV;
        }
        if (caughtLift > h) {
          h += (caughtLift - h) * 0.45;
          vSpring += (caughtLift - h) * 8.0;
        }

        this.bend[idx] = clamp(b, 0, 1);
        this.height[idx] = clamp(h, 0, 1);
        this.vel[idx] = clamp(vSpring, -12, 12);
        this.sleek[idx] = clamp(sl, 0, 1);
        this.partX[idx] = clamp(px, -1, 1);
        this.partY[idx] = clamp(py, -1, 1);
        this.press[idx] = clamp(pr, 0, 1);
      }
    }

    this.packTextures();
  }

  private packTextures(): void {
    const aspect = 9 / 16;
    const hasSkin = this.skinAmount > 0.005;

    for (let j = 0; j < this.rows; j++) {
      const v = (j + 0.5) / this.rows;
      for (let i = 0; i < this.cols; i++) {
        const u = (i + 0.5) / this.cols;
        const idx = j * this.cols + i;
        const o = idx * 4;

        // Fur texture:
        // R: signed height encoded as 0.25 + 0.75 * height - 0.25 * sleek (0 = ultra-sleek, 0.25 = rest, 1.0 = max fluffed!)
        const hEnc = clamp(0.25 + 0.75 * this.height[idx] - 0.24 * this.sleek[idx], 0, 1);
        this.furTexData[o] = Math.round(hEnc * 255);
        this.furTexData[o + 1] = Math.round((this.partX[idx] * 0.5 + 0.5) * 255);
        this.furTexData[o + 2] = Math.round((this.partY[idx] * 0.5 + 0.5) * 255);
        this.furTexData[o + 3] = Math.round(this.press[idx] * 255);

        // Loose-skin elastic wave texture (BareSkin)
        let sx = 0;
        let sy = 0;
        let foldLight = 0;
        if (hasSkin && this.pile[idx] > 0.1) {
          const dx = u - this.skinU;
          const dy = (v - this.skinV) * aspect;
          if (Math.abs(dx) < 0.24 && Math.abs(dy) < 0.24) {
            const along = dx * this.skinNx + dy * this.skinNy;
            const cross = -dx * this.skinNy + dy * this.skinNx;
            const across = cross / 0.068;
            if (Math.abs(across) < 2.4 && along > -0.16 && along < 0.16) {
              // Loose scruff/torso/belly skin mobility
              const mobility = smoothstep(0.18, 0.30, u) * (1 - smoothstep(0.68, 0.78, u)) * this.pile[idx];
              const amt = this.skinAmount * mobility;
              const env = Math.exp(-across * across);
              const center = 0.042 - 0.014 * Math.min(across * across, 2);
              const ridge = (along - center) / 0.019;
              const main = Math.exp(-ridge * ridge);
              const drag = Math.exp(-Math.pow((along + 0.015) / (along < -0.015 ? 0.082 : 0.052), 2));
              const slide = amt * env * (0.024 * drag - 0.004 * main);
              sx = this.skinNx * slide;
              sy = (this.skinNy * slide) / aspect;
              // Top-left key light incidence on the bunched skin ridge!
              const incidence = -0.57 * this.skinNx - 0.82 * this.skinNy;
              foldLight = amt * env * (incidence * 0.32 * ridge * main - 0.045 * main);
            }
          }
        }

        this.skinTexData[o] = Math.round(clamp(sx * 16 + 0.5, 0, 1) * 255);
        this.skinTexData[o + 1] = Math.round(clamp(sy * 16 + 0.5, 0, 1) * 255);
        this.skinTexData[o + 2] = Math.round(clamp(foldLight * 1.6 + 0.5, 0, 1) * 255);
        this.skinTexData[o + 3] = Math.round(this.sleek[idx] * 255);
      }
    }
  }

  /** Fast CPU bilinear query for Guard Hair strand physics */
  sampleAt(u: number, v: number): FurFieldSample {
    const fx = clamp(u * this.cols - 0.5, 0, this.cols - 1.001);
    const fy = clamp(v * this.rows - 0.5, 0, this.rows - 1.001);
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;

    const i00 = y0 * this.cols + x0;
    const i10 = i00 + 1;
    const i01 = i00 + this.cols;
    const i11 = i01 + 1;

    const bilerp = (arr: Float32Array) =>
      (arr[i00] * (1 - tx) + arr[i10] * tx) * (1 - ty) +
      (arr[i01] * (1 - tx) + arr[i11] * tx) * ty;

    const sIdx = i00 * 4;
    return {
      height: bilerp(this.height) - bilerp(this.sleek) * 0.25,
      partX: bilerp(this.partX),
      partY: bilerp(this.partY),
      press: bilerp(this.press),
      skinX: (this.skinTexData[sIdx] / 255 - 0.5) / 16,
      skinY: (this.skinTexData[sIdx + 1] / 255 - 0.5) / 16,
    };
  }
}
