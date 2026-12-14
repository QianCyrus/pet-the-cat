import type {
  CatCoatConfig,
  CatPose,
  CatZone,
  TrackedHand,
  TriggerEvent,
} from '../types';

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * Exact anatomical paw rest centers in 16:9 Studio Photo UV space [0..1]
 * [0]=Front-Upper, [1]=Front-Lower, [2]=Hind-Upper, [3]=Hind-Lower
 */
export const STUDIO_BELLY_PAWS: ReadonlyArray<[number, number]> = [
  [0.386, 0.442],
  [0.376, 0.618],
  [0.668, 0.388],
  [0.678, 0.686],
];

export const STUDIO_BACK_PAWS: ReadonlyArray<[number, number]> = [
  [0.325, 0.605], // Cute white tucked loaf front paw!
  [0.335, 0.405],
  [0.585, 0.365],
  [0.605, 0.645],
];

export function stageToPhotoUV(
  x: number,
  y: number,
  stageAspect: number,
  texAspect: number,
  renderMode: CatCoatConfig['renderMode'],
  isBelly: boolean,
  sizeScale: number,
  chonkScale: number,
): { u: number; v: number } {
  const sm = smoothstep(0.55, 1.12, stageAspect);
  const mobileZoom = 1.16 + (1.0 - 1.16) * sm;
  const centerU = 0.53 + (0.50 - 0.53) * sm;
  const sc = Math.max(0.72, sizeScale) * mobileZoom;
  const sy = Math.max(0.72, sizeScale) * (1 + (chonkScale - 1) * 0.45) * mobileZoom;
  let cx = (x - 0.5) / sc;
  let cy = (y - 0.5) / sy;

  if (renderMode === 'studio_photo') {
    cy *= texAspect / stageAspect;
    return { u: cx + centerU, v: cy + 0.5 };
  } else {
    const focusX = isBelly ? 0.45 : 0.62;
    const focusY = isBelly ? 0.48 : 0.44;
    if (stageAspect >= texAspect) {
      cy *= texAspect / stageAspect;
    } else {
      cx *= stageAspect / texAspect;
    }
    return { u: cx + focusX, v: cy + focusY };
  }
}

export class GestureEngine {
  private lastPatMs = 0;
  private lastChinChirpMs = 0;
  private prevVy = 0;

  /**
   * Returns exact paw index (0..3) if (x, y) is over one of the cat's 4 paws, else -1.
   */
  findHitPaw(
    x: number,
    y: number,
    pose: CatPose,
    sizeScale: number,
    chonkScale: number,
    renderMode: CatCoatConfig['renderMode'],
    stageAspect: number,
  ): number {
    if (renderMode !== 'studio_photo') return -1;
    const { u, v } = stageToPhotoUV(x, y, stageAspect, 16 / 9, 'studio_photo', pose === 'belly', sizeScale, chonkScale);
    if (pose === 'belly') {
      for (let i = 0; i < 4; i++) {
        const [pu, pv] = STUDIO_BELLY_PAWS[i];
        const rx = i < 2 ? 0.056 : 0.060;
        const ry = i < 2 ? 0.075 : 0.082;
        if (Math.hypot((u - pu) / rx, (v - pv) / ry) < 1.0) return i;
      }
      return -1;
    } else {
      // In back view, the cute tucked white front paw at (0.325, 0.605) is grab-able!
      const [pu, pv] = STUDIO_BACK_PAWS[0];
      if (Math.hypot((u - pu) / 0.055, (v - pv) / 0.072) < 1.0) return 0;
      return -1;
    }
  }

  classifyZone(
    x: number,
    y: number,
    pose: CatPose,
    sizeScale: number,
    chonkScale: number,
    renderMode: CatCoatConfig['renderMode'] = 'studio_photo',
    stageAspect = 1.6,
  ): CatZone {
    if (renderMode === 'studio_photo') {
      const { u, v } = stageToPhotoUV(
        x, y, stageAspect, 16 / 9, 'studio_photo', pose === 'belly', sizeScale, chonkScale,
      );

      // Check 4 paws FIRST so grabbing paws feels crisp and reliable!
      if (this.findHitPaw(x, y, pose, sizeScale, chonkScale, renderMode, stageAspect) >= 0) {
        return 'paws';
      }

      if (pose === 'back') {
        if (Math.hypot((u - 0.175) / 0.04, (v - 0.51) / 0.055) < 1) return 'nose';
        if (
          Math.hypot((u - 0.265) / 0.055, (v - 0.365) / 0.065) < 1 ||
          Math.hypot((u - 0.275) / 0.055, (v - 0.575) / 0.065) < 1
        ) return 'ears';
        if (Math.hypot((u - 0.26) / 0.105, (v - 0.49) / 0.155) < 1) return 'head';
        // Full ginger-ringed tail curve!
        const tailCurveY = 0.505 + Math.sin(Math.max(0, u - 0.70) * 9.5) * 0.045;
        if (u > 0.69 && u < 0.95 && Math.abs(v - tailCurveY) < 0.125) return 'tail';
        if (Math.hypot((u - 0.51) / 0.24, (v - 0.52) / 0.23) < 1) {
          return u > 0.56 ? 'rump' : 'back';
        }
        return 'none';
      } else {
        if (Math.hypot((u - 0.245) / 0.036, (v - 0.525) / 0.05) < 1) return 'nose';
        if (Math.hypot((u - 0.305) / 0.062, (v - 0.51) / 0.115) < 1) return 'chin';
        if (
          Math.hypot((u - 0.195) / 0.06, (v - 0.37) / 0.075) < 1 ||
          Math.hypot((u - 0.155) / 0.06, (v - 0.53) / 0.075) < 1
        ) return 'ears';
        if (Math.hypot((u - 0.235) / 0.10, (v - 0.49) / 0.15) < 1) return 'head';
        const tailCurveY = 0.515 + Math.sin(Math.max(0, u - 0.71) * 9.5) * 0.045;
        if (u > 0.70 && u < 0.95 && Math.abs(v - tailCurveY) < 0.13) return 'tail';
        if (Math.hypot((u - 0.575) / 0.105, (v - 0.52) / 0.16) < 1) return 'belly_sensitive';
        if (Math.hypot((u - 0.48) / 0.205, (v - 0.515) / 0.21) < 1) return 'belly';
        return 'none';
      }
    }

    return 'belly';
  }

  evaluate(
    hands: TrackedHand[],
    pose: CatPose,
    sizeScale: number,
    chonkScale: number,
    renderMode: CatCoatConfig['renderMode'],
    stageAspect: number,
    nowMs: number,
  ): { events: TriggerEvent[]; primaryZone: CatZone; hitPawIndex: number } {
    const events: TriggerEvent[] = [];
    let primaryZone: CatZone = 'none';
    let hitPawIndex = -1;

    for (const hand of hands) {
      if (!hand.active) continue;
      const zone = this.classifyZone(hand.x, hand.y, pose, sizeScale, chonkScale, renderMode, stageAspect);
      if (primaryZone === 'none' && zone !== 'none') primaryZone = zone;
      if (zone === 'paws' && hitPawIndex < 0) {
        hitPawIndex = this.findHitPaw(hand.x, hand.y, pose, sizeScale, chonkScale, renderMode, stageAspect);
      }

      // Rhythmic rump bongo-pat while rubbing back & forth over rump
      if (pose === 'back' && zone === 'rump' && hand.pressure > 0.35) {
        const fastTap = Math.abs(hand.vy) > 0.85 && hand.vy * this.prevVy < -0.14;
        if (fastTap && nowMs - this.lastPatMs > 180) {
          this.lastPatMs = nowMs;
          events.push({
            type: 'rump_pat',
            x: hand.x,
            y: hand.y,
            intensity: Math.min(1, 0.52 + Math.abs(hand.vy) * 0.35),
            timestamp: nowMs,
          });
        }
      }
      this.prevVy = hand.vy;

      // Chin / ear scritch sweet-spot chirp
      if (
        (zone === 'chin' || zone === 'ears') &&
        hand.pressure > 0.32 &&
        (hand.gesture === 'scritch' || hand.scritchEnergy > 0.38 || hand.speed > 0.24)
      ) {
        if (nowMs - this.lastChinChirpMs > 2300) {
          this.lastChinChirpMs = nowMs;
          events.push({
            type: 'chin_scritch',
            x: hand.x,
            y: hand.y,
            intensity: Math.max(0.65, hand.scritchEnergy),
            timestamp: nowMs,
          });
        }
      }
    }

    return { events, primaryZone, hitPawIndex };
  }
}
