import type {
  CatPose,
  CatStateSnapshot,
  CatZone,
  TrackedHand,
  TriggerEvent,
} from '../types';
import { STUDIO_BACK_PAWS, STUDIO_BELLY_PAWS, stageToPhotoUV } from '../tracking/gestureEngine';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export class CatPhysics {
  pose: CatPose = 'back';
  flipProgress = 0;
  flipVelocity = 0;

  bliss = 0.22;
  purrLevel = 0.12;
  tickleTension = 0;
  bellyTrapTime = 0;
  kneadAmount = 0;
  chinEcstasy = 0;
  rumpLift = 0;
  rumpLiftVel = 0;
  noseSquish = 0;

  headTilt = 0;
  headLift = 0;
  eyeOpen = 0.92;
  pupilDilation = 0.34;
  gazeX = 0.5;
  gazeY = 0.5;
  earFlat = 0;
  earTwitchL = 0;
  earTwitchR = 0;

  // Tail elastic pull & spring-back
  tailStretchX = 0;
  tailStretchY = 0;
  tailStretchVx = 0;
  tailStretchVy = 0;
  tailGrabbed = false;
  private tailGrabAnchorU = 0.80;
  private tailGrabAnchorV = 0.51;

  // 4-Paw Grab, Wiggle & Playful Hind-Foot Yank Physics!
  pawOffsets: [number, number, number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0, 0, 0];
  private pawVels = new Float32Array(8);
  grabbedPawIndex = -1;
  private pawGrabStartU = 0;
  private pawGrabStartV = 0;
  private hindFootAnnoyance = 0;
  private pawYankCooldown = 0;

  bongoCombo = 0;
  private lastBongoSec = 99;
  blinkPulse = 0;
  private blinkElapsed = 0;
  private frontPawHoldSec = 0;
  private tailFlickCooldown = 0;
  private liveRollPreview = 0;
  private wasTouching = false;
  private touchStartZone: CatZone = 'none';

  breathPhase = 0;
  activeZone: CatZone = 'none';
  contactPressure = 0;
  contactSpeed = 0;

  sizeScale = 1.0;
  chonkScale = 1.04;

  lastTriggerLabel = '';
  lastTriggerAge = 99;

  private idleSeconds = 5.0;
  private blinkTimer = 2.6;
  private blinkDuration = 0;
  private twitchTimer = 1.8;
  private blissChirpCooldown = 0;

  flip(target?: CatPose): TriggerEvent {
    const next: CatPose = target ?? (this.pose === 'back' ? 'belly' : 'back');
    this.pose = next;
    this.flipVelocity += next === 'belly' ? 2.6 : -2.6;
    this.tickleTension = 0;
    this.bellyTrapTime = 0;
    this.rumpLift = 0;
    this.tailGrabbed = false;
    this.grabbedPawIndex = -1;
    this.hindFootAnnoyance = 0;
    this.bliss = clamp(this.bliss + 0.12, 0, 1);

    const type = next === 'belly' ? 'flip_to_belly' : 'flip_to_back';
    return {
      type,
      x: 0.5,
      y: 0.5,
      intensity: 1,
      timestamp: performance.now(),
    };
  }

  step(
    dt: number,
    hands: TrackedHand[],
    incomingEvents: TriggerEvent[],
    primaryZone: CatZone,
    hitPawIndex: number,
    stageAspect: number,
    nowMs: number,
    rollPreview = 0,
  ): TriggerEvent[] {
    const safeDt = clamp(dt, 0.001, 0.05);
    const emitted: TriggerEvent[] = [...incomingEvents];
    this.lastTriggerAge += safeDt;
    this.blissChirpCooldown = Math.max(0, this.blissChirpCooldown - safeDt);
    this.pawYankCooldown = Math.max(0, this.pawYankCooldown - safeDt);
    this.tailFlickCooldown = Math.max(0, this.tailFlickCooldown - safeDt);
    this.lastBongoSec += safeDt;
    if (this.lastBongoSec > 1.15 && this.bongoCombo > 0) {
      this.bongoCombo = Math.max(0, this.bongoCombo - safeDt * 2.5);
    }
    this.liveRollPreview = lerp(this.liveRollPreview, rollPreview, 1 - Math.exp(-safeDt * 24));

    // 1. Handle discrete gesture events
    for (const ev of incomingEvents) {
      if (ev.type === 'flip_to_belly' && this.pose !== 'belly') {
        this.pose = 'belly';
        this.flipVelocity += 2.8;
        this.tickleTension = 0;
        this.bellyTrapTime = 0;
        this.tailGrabbed = false;
        this.grabbedPawIndex = -1;
        this.bliss = clamp(this.bliss + 0.14, 0, 1);
      } else if (ev.type === 'flip_to_back' && this.pose !== 'back') {
        this.pose = 'back';
        this.flipVelocity -= 2.8;
        this.tickleTension = 0;
        this.bellyTrapTime = 0;
        this.tailGrabbed = false;
        this.grabbedPawIndex = -1;
      } else if (ev.type === 'flip_cancel') {
        // Playful flop back onto current side!
        this.flipVelocity += (this.pose === 'back' ? -1.4 : 1.4) * ev.intensity;
        this.earTwitchL = 0.75;
      } else if (ev.type === 'rump_pat') {
        this.bongoCombo = Math.min(6, Math.floor(this.bongoCombo) + 1);
        this.lastBongoSec = 0;
        const comboBoost = 1 + this.bongoCombo * 0.14;
        this.rumpLiftVel += 4.6 * ev.intensity * comboBoost;
        this.bliss = clamp(this.bliss + 0.08, 0, 1);
        this.earTwitchR = 1.0;
        // Playful tail quiver on combo pats!
        this.tailStretchVy += (Math.random() > 0.5 ? 1 : -1) * (0.45 + this.bongoCombo * 0.18);
        if (Math.floor(this.bongoCombo) === 3 || Math.floor(this.bongoCombo) === 6) {
          emitted.push({
            type: 'bongo_combo',
            x: ev.x,
            y: ev.y,
            intensity: 1.0,
            timestamp: nowMs,
          });
        }
      } else if (ev.type === 'nose_boop') {
        this.noseSquish = 1.0;
        this.blinkDuration = 0.25;
        this.earTwitchL = 0.9;
        this.earTwitchR = 0.9;
      } else if (ev.type === 'chin_scritch') {
        this.chinEcstasy = clamp(this.chinEcstasy + 0.35, 0, 1);
        this.bliss = clamp(this.bliss + 0.14, 0, 1);
      }
    }

    // 2. Back <-> Belly spring roll
    const targetFlip = this.pose === 'belly' ? 1.0 : 0.0;
    const omega = 9.2;
    const zeta = 0.66;
    const flipAcc = omega * omega * (targetFlip - this.flipProgress) - 2 * zeta * omega * this.flipVelocity;
    this.flipVelocity += flipAcc * safeDt;
    this.flipProgress = clamp(this.flipProgress + this.flipVelocity * safeDt, -0.06, 1.06);

    // 3. Evaluate continuous hand contact, PAW GRAB, and TAIL GRAB!
    let maxPressure = 0;
    let avgSpeed = 0;
    let maxScritch = 0;
    let contactHand: TrackedHand | null = null;

    let stillHoldingTail = false;
    let stillHoldingPaw = false;

    const pawTable = this.pose === 'belly' ? STUDIO_BELLY_PAWS : STUDIO_BACK_PAWS;
    const anyPressed = hands.some((h) => h.active && h.pressure > 0.12);
    if (!anyPressed) {
      this.wasTouching = false;
      this.touchStartZone = 'none';
    } else if (!this.wasTouching) {
      this.wasTouching = true;
      this.touchStartZone = primaryZone;
    }

    for (const h of hands) {
      if (!h.active) continue;

      if (h.pressure > 0.12) {
        const uv = stageToPhotoUV(
          h.x, h.y, stageAspect, 16 / 9, 'studio_photo', this.pose === 'belly', this.sizeScale, this.chonkScale,
        );

        // --- A. PAW GRAB & WIGGLE ("抓脚 / 捏小爪爪"!) ---
        // Instant grab when touching directly onto a paw; during an active belly/back stroke, only grab if intentionally lingering!
        const canInitiatePawGrab = this.touchStartZone === 'paws' || h.speed < 0.26;
        if (this.pawYankCooldown <= 0 && !this.tailGrabbed) {
          if (
            this.grabbedPawIndex < 0 &&
            primaryZone === 'paws' &&
            hitPawIndex >= 0 &&
            h.pressure > 0.4 &&
            canInitiatePawGrab
          ) {
            this.grabbedPawIndex = hitPawIndex;
            this.pawGrabStartU = uv.u;
            this.pawGrabStartV = uv.v;
            this.hindFootAnnoyance = 0;
            stillHoldingPaw = true;
            emitted.push({
              type: 'paw_grab',
              x: h.x,
              y: h.y,
              intensity: hitPawIndex >= 2 ? 1.0 : 0.7,
              timestamp: nowMs,
            });
          } else if (this.grabbedPawIndex >= 0) {
            const pIdx = this.grabbedPawIndex;
            const [restU, restV] = pawTable[pIdx];
            const distFromPaw = Math.hypot(uv.u - restU, uv.v - restV);
            if (distFromPaw < 0.26) {
              stillHoldingPaw = true;
              const pullU = clamp((uv.u - this.pawGrabStartU) * 0.85, -0.10, 0.10);
              const pullV = clamp((uv.v - this.pawGrabStartV) * 0.85, -0.12, 0.12);
              const b = pIdx * 2;
              this.pawOffsets[b] = lerp(this.pawOffsets[b], pullU, 1 - Math.exp(-safeDt * 24));
              this.pawOffsets[b + 1] = lerp(this.pawOffsets[b + 1], pullV, 1 - Math.exp(-safeDt * 24));
              this.pawVels[b] = 0;
              this.pawVels[b + 1] = 0;

              if (pIdx < 2) {
                // Holding a FRONT paw = affectionate paw-hold, gentle inward squeeze after 0.5s & slow blink!
                this.frontPawHoldSec += safeDt;
                this.bliss = clamp(this.bliss + safeDt * 0.22, 0, 1);
                this.earTwitchL = Math.max(this.earTwitchL, 0.35 * h.speed);
                if (this.frontPawHoldSec > 0.55) {
                  // Subtle affectionate paw curl inward toward your palm!
                  this.pawOffsets[b] += (0.014 - this.pawOffsets[b]) * safeDt * 3.0;
                  this.chinEcstasy = clamp(this.chinEcstasy + safeDt * 0.45, 0, 0.72);
                }
              } else {
                // Holding/pulling a HIND bunny foot = ticklish! Pull too long/far -> playful YANK!
                const pullMag = Math.hypot(pullU, pullV);
                this.hindFootAnnoyance += safeDt * (0.68 + pullMag * 9.5 + h.speed * 0.45);
                this.earFlat = lerp(this.earFlat, clamp(this.hindFootAnnoyance * 0.75, 0, 0.85), 0.2);
                if (this.hindFootAnnoyance >= 1.0) {
                  // SNAP! Cat playfully kicks/yanks her hind foot back out of your hand!
                  const sgnV = pIdx === 2 ? 1 : -1;
                  this.pawVels[b] = -1.65; // yanks inward toward belly!
                  this.pawVels[b + 1] = sgnV * 0.95;
                  this.grabbedPawIndex = -1;
                  stillHoldingPaw = false;
                  this.hindFootAnnoyance = 0;
                  this.pawYankCooldown = 0.85;
                  this.bellyTrapTime = Math.max(this.bellyTrapTime, 0.75); // brief dilated-pupil "mew!"
                  this.earTwitchL = 1.0;
                  this.earTwitchR = 1.0;
                  emitted.push({
                    type: 'paw_yank',
                    x: h.x,
                    y: h.y,
                    intensity: 1.0,
                    timestamp: nowMs,
                  });
                }
              }
            }
          }
        }

        // --- B. TAIL-TIP TICKLE FLICK vs TAIL GRAB & PULL ---
        if (
          this.grabbedPawIndex < 0 &&
          !this.tailGrabbed &&
          primaryZone === 'tail' &&
          uv.u > 0.82 &&
          h.speed > 0.75 &&
          this.tailFlickCooldown <= 0
        ) {
          // Quick brush across the very tip of the tail -> sassy tail flick!
          this.tailFlickCooldown = 0.75;
          this.tailStretchVy += (h.vy >= 0 ? -1 : 1) * 1.95;
          this.earTwitchR = 0.9;
          emitted.push({ type: 'tail_flick', x: h.x, y: h.y, intensity: 0.85, timestamp: nowMs });
        } else if (this.grabbedPawIndex < 0 && (primaryZone === 'tail' || this.tailGrabbed) && h.pressure > 0.35) {
          if (!this.tailGrabbed && uv.u > 0.68) {
            this.tailGrabbed = true;
            this.tailGrabAnchorU = clamp(uv.u, 0.71, 0.92);
            this.tailGrabAnchorV = uv.v;
            stillHoldingTail = true;
            emitted.push({ type: 'tail_pull', x: h.x, y: h.y, intensity: 0.9, timestamp: nowMs });
          } else if (this.tailGrabbed && uv.u > 0.60 && Math.abs(uv.v - 0.51) < 0.36) {
            stillHoldingTail = true;
            const targetTx = clamp((uv.u - this.tailGrabAnchorU) * 1.15, -0.06, 0.22);
            const targetTy = clamp((uv.v - this.tailGrabAnchorV) * 1.05, -0.24, 0.24);
            this.tailStretchX = lerp(this.tailStretchX, targetTx, 1 - Math.exp(-safeDt * 22));
            this.tailStretchY = lerp(this.tailStretchY, targetTy, 1 - Math.exp(-safeDt * 22));
            this.tailStretchVx = 0;
            this.tailStretchVy = 0;
            this.earTwitchR = Math.max(this.earTwitchR, Math.min(0.8, Math.hypot(targetTx, targetTy) * 3));
          }
        }

        if (primaryZone !== 'none') {
          if (h.pressure > maxPressure) {
            maxPressure = h.pressure;
            contactHand = h;
          }
          avgSpeed = Math.max(avgSpeed, h.speed);
          maxScritch = Math.max(maxScritch, h.scritchEnergy);
        }
      }

      // Smoothly animate hand's cupped gripAmount (0 = open petting hand, 1 = closed paw/tail grip!)
      const wantsGrip = (stillHoldingPaw || stillHoldingTail) && h.pressure > 0.2;
      const gripRate = wantsGrip ? 16 : 12;
      h.gripAmount = lerp(h.gripAmount, wantsGrip ? 1.0 : 0.0, 1 - Math.exp(-safeDt * gripRate));
    }

    if (!stillHoldingPaw) {
      this.grabbedPawIndex = -1;
      this.frontPawHoldSec = 0;
      this.hindFootAnnoyance = Math.max(0, this.hindFootAnnoyance - safeDt * 1.5);
    }

    // Spring-damper elastic return for all non-held paws!
    const kPaw = 165;
    const dPaw = 11.5;
    for (let i = 0; i < 4; i++) {
      if (i === this.grabbedPawIndex) continue;
      const b = i * 2;
      this.pawVels[b] += (-kPaw * this.pawOffsets[b] - dPaw * this.pawVels[b]) * safeDt;
      this.pawVels[b + 1] += (-kPaw * this.pawOffsets[b + 1] - dPaw * this.pawVels[b + 1]) * safeDt;
      this.pawOffsets[b] += this.pawVels[b] * safeDt;
      this.pawOffsets[b + 1] += this.pawVels[b + 1] * safeDt;
    }

    if (this.tailGrabbed && !stillHoldingTail) {
      emitted.push({
        type: 'tail_release',
        x: 0.82,
        y: 0.52,
        intensity: clamp(Math.hypot(this.tailStretchX, this.tailStretchY) * 4.5, 0.3, 1),
        timestamp: nowMs,
      });
    }
    this.tailGrabbed = stillHoldingTail;

    if (!this.tailGrabbed) {
      const kTail = 148;
      const dTail = 10.2;
      this.tailStretchVx += (-kTail * this.tailStretchX - dTail * this.tailStretchVx) * safeDt;
      this.tailStretchVy += (-kTail * this.tailStretchY - dTail * this.tailStretchVy) * safeDt;
      this.tailStretchX += this.tailStretchVx * safeDt;
      this.tailStretchY += this.tailStretchVy * safeDt;
    }

    const inContact = contactHand !== null && (primaryZone !== 'none' || stillHoldingPaw || stillHoldingTail);
    this.activeZone = stillHoldingTail ? 'tail' : stillHoldingPaw ? 'paws' : inContact ? primaryZone : 'none';
    this.contactPressure = lerp(this.contactPressure, maxPressure, 1 - Math.exp(-safeDt * 18));
    this.contactSpeed = lerp(this.contactSpeed, avgSpeed, 1 - Math.exp(-safeDt * 14));

    if (inContact && this.idleSeconds > 3.6 && maxPressure > 0.35) {
      emitted.push({
        type: 'wake_trill',
        x: contactHand!.x,
        y: contactHand!.y,
        intensity: 0.85,
        timestamp: nowMs,
      });
      this.earTwitchL = 0.8;
    }
    this.idleSeconds = inContact ? 0 : this.idleSeconds + safeDt;

    // 4. Mood, Bliss, Chin Ecstasy, Belly Rub & Belly-Trap Bunny-Kick
    if (inContact && !stillHoldingTail && this.grabbedPawIndex < 2) {
      const sweetZone =
        primaryZone === 'chin' ||
        primaryZone === 'ears' ||
        primaryZone === 'head' ||
        primaryZone === 'belly' ||
        primaryZone === 'back';

      if (sweetZone && this.bellyTrapTime <= 0) {
        const strokeFactor = clamp(0.45 + avgSpeed * 0.75 + maxScritch * 0.8, 0.3, 1.8);
        const zoneBonus =
          primaryZone === 'chin' ? 1.55 : primaryZone === 'belly' ? 1.35 : primaryZone === 'ears' ? 1.3 : 1.0;
        const prevBliss = this.bliss;
        this.bliss = clamp(this.bliss + safeDt * 0.22 * strokeFactor * zoneBonus, 0, 1);
        if (prevBliss < 0.88 && this.bliss >= 0.88 && this.blissChirpCooldown <= 0) {
          this.blissChirpCooldown = 6.5;
          emitted.push({
            type: 'bliss_chirp',
            x: contactHand!.x,
            y: contactHand!.y,
            intensity: 1,
            timestamp: nowMs,
          });
        }
      }

      if (primaryZone === 'chin' || primaryZone === 'ears') {
        this.chinEcstasy = clamp(this.chinEcstasy + safeDt * (0.75 + maxScritch * 1.1), 0, 1);
        if (this.bellyTrapTime > 0) {
          this.bellyTrapTime = Math.max(0, this.bellyTrapTime - safeDt * 2.5);
          this.tickleTension = Math.max(0, this.tickleTension - safeDt * 1.6);
        }
      } else {
        this.chinEcstasy = Math.max(0, this.chinEcstasy - safeDt * 0.65);
      }

      if (
        this.pose === 'belly' &&
        !stillHoldingPaw &&
        (primaryZone === 'belly' || primaryZone === 'belly_sensitive')
      ) {
        const isSensitive = primaryZone === 'belly_sensitive';
        const isFastTickle = avgSpeed > (isSensitive ? 0.92 : 1.35) || (isSensitive && maxScritch > 0.58);

        if (isFastTickle) {
          const rate = (isSensitive ? 0.95 : 0.55) * (0.7 + avgSpeed * 0.55);
          this.tickleTension = clamp(this.tickleTension + safeDt * rate, 0, 1.15);
          if (this.tickleTension >= 1.0 && this.bellyTrapTime <= 0.1) {
            this.bellyTrapTime = 2.4;
            emitted.push({
              type: 'belly_trap',
              x: contactHand!.x,
              y: contactHand!.y,
              intensity: 1.0,
              timestamp: nowMs,
            });
          } else if (this.bellyTrapTime > 0) {
            this.bellyTrapTime = Math.min(2.6, this.bellyTrapTime + safeDt * 0.4);
          }
        } else {
          this.tickleTension = Math.max(0, this.tickleTension - safeDt * 0.38);
          if (this.bellyTrapTime <= 0) {
            this.kneadAmount = clamp(this.kneadAmount + safeDt * 0.65, 0, 1);
          }
        }
      }
    } else {
      this.bliss = Math.max(0.14, this.bliss - safeDt * 0.045);
      this.chinEcstasy = Math.max(0, this.chinEcstasy - safeDt * 0.75);
      this.tickleTension = Math.max(0, this.tickleTension - safeDt * 0.55);
    }

    if (this.bellyTrapTime > 0) {
      this.bellyTrapTime = Math.max(0, this.bellyTrapTime - safeDt);
      if (this.bellyTrapTime === 0) {
        this.tickleTension = 0.12;
        emitted.push({ type: 'belly_calm', x: 0.5, y: 0.5, intensity: 0.6, timestamp: nowMs });
      }
    }

    const targetKnead =
      this.bellyTrapTime > 0 || stillHoldingPaw
        ? 0
        : this.pose === 'belly'
          ? clamp((this.bliss - 0.35) * 1.45 + this.chinEcstasy * 0.85, 0, 1)
          : 0;
    this.kneadAmount = lerp(this.kneadAmount, targetKnead, 1 - Math.exp(-safeDt * 2.8));

    const targetPurr =
      this.bellyTrapTime > 0
        ? 0.12
        : clamp(
            this.bliss * 0.65 +
              (inContact ? 0.25 : 0) +
              this.chinEcstasy * 0.35 +
              this.kneadAmount * 0.18,
            0.05,
            1.0,
          );
    this.purrLevel = lerp(this.purrLevel, targetPurr, 1 - Math.exp(-safeDt * 3.5));

    const kRump = 72;
    const dRump = 8.4;
    this.rumpLiftVel += (-kRump * this.rumpLift - dRump * this.rumpLiftVel) * safeDt;
    this.rumpLift = clamp(this.rumpLift + this.rumpLiftVel * safeDt, 0, 1.25);

    this.noseSquish = Math.max(0, this.noseSquish - safeDt * 3.6);

    const leadHand = contactHand ?? hands.find((h) => h.active) ?? null;
    if (leadHand) {
      this.gazeX = lerp(this.gazeX, leadHand.x, 1 - Math.exp(-safeDt * 11));
      this.gazeY = lerp(this.gazeY, leadHand.y, 1 - Math.exp(-safeDt * 11));
    }

    // Active Head-Nuzzle ("顶手蹭蹭"): cat actively leans her head & chin INTO your fingers!
    const targetHeadTilt =
      inContact && (primaryZone === 'head' || primaryZone === 'chin' || primaryZone === 'ears')
        ? clamp((contactHand!.y - 0.50) * 3.1, -0.78, 0.78)
        : Math.sin(this.breathPhase * 0.35) * 0.05;
    this.headTilt = lerp(this.headTilt, targetHeadTilt, 1 - Math.exp(-safeDt * 8.5));

    const targetHeadLift =
      this.chinEcstasy * 1.15 +
      (inContact && primaryZone === 'chin' ? 0.55 * maxPressure : 0) +
      (inContact && primaryZone === 'head' ? -0.42 * maxPressure : 0);
    this.headLift = lerp(this.headLift, targetHeadLift, 1 - Math.exp(-safeDt * 8.0));

    const targetEarFlat =
      this.bellyTrapTime > 0
        ? 0.9
        : inContact && (primaryZone === 'head' || primaryZone === 'ears')
          ? 0.65 * maxPressure
          : this.bliss * 0.25;
    this.earFlat = lerp(this.earFlat, targetEarFlat, 1 - Math.exp(-safeDt * 9.0));

    this.twitchTimer -= safeDt;
    if (this.twitchTimer <= 0) {
      this.twitchTimer = 2.4 + Math.random() * 4.2;
      if (Math.random() < 0.5) this.earTwitchL = 0.7;
      else this.earTwitchR = 0.7;
    }
    this.earTwitchL = Math.max(0, this.earTwitchL - safeDt * 5.2);
    this.earTwitchR = Math.max(0, this.earTwitchR - safeDt * 5.2);

    this.blinkTimer -= safeDt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = this.bliss > 0.5 ? 2.2 + Math.random() * 2.6 : 2.8 + Math.random() * 3.6;
      this.blinkDuration = this.bliss > 0.5 ? 0.46 : 0.24;
      this.blinkElapsed = 0;
    }
    if (this.blinkDuration > 0) {
      this.blinkElapsed += safeDt;
      const bt = clamp(this.blinkElapsed / this.blinkDuration, 0, 1);
      this.blinkPulse = Math.sin(bt * Math.PI);
      if (this.blinkElapsed >= this.blinkDuration) {
        this.blinkDuration = 0;
        this.blinkPulse = 0;
      }
    } else {
      this.blinkPulse = 0;
    }

    const blissSquint =
      this.bellyTrapTime > 0
        ? 1.0
        : clamp(1.0 - this.chinEcstasy * 0.95 - Math.max(0, this.bliss - 0.52) * 1.45, 0.04, 1.0);
    this.eyeOpen = lerp(this.eyeOpen, this.blinkDuration > 0 ? 0.02 : blissSquint, 1 - Math.exp(-safeDt * 14));
    this.pupilDilation = lerp(
      this.pupilDilation,
      this.bellyTrapTime > 0 ? 0.86 : clamp(0.32 + this.tickleTension * 0.35 + (inContact ? 0.14 : 0), 0.26, 0.88),
      1 - Math.exp(-safeDt * 10),
    );

    const breathFreq = this.bellyTrapTime > 0 ? 0.72 : lerp(0.38, 0.29, this.bliss);
    this.breathPhase += safeDt * breathFreq * Math.PI * 2;

    return emitted;
  }

  snapshot(): CatStateSnapshot {
    const previewSign = this.pose === 'back' ? 1 : -1;
    const effectiveFlip = clamp(this.flipProgress + previewSign * this.liveRollPreview, -0.06, 1.06);
    return {
      pose: this.pose,
      flipProgress: effectiveFlip,
      flipVelocity: this.flipVelocity,
      bliss: this.bliss,
      purrLevel: this.purrLevel,
      tickleTension: this.tickleTension,
      bellyTrapTime: this.bellyTrapTime,
      kneadAmount: this.kneadAmount,
      chinEcstasy: this.chinEcstasy,
      rumpLift: this.rumpLift,
      noseSquish: this.noseSquish,
      headTilt: this.headTilt,
      headLift: this.headLift,
      eyeOpen: this.eyeOpen,
      pupilDilation: this.pupilDilation,
      gazeX: this.gazeX,
      gazeY: this.gazeY,
      earFlat: this.earFlat,
      earTwitchL: this.earTwitchL,
      earTwitchR: this.earTwitchR,
      tailStretchX: this.tailStretchX,
      tailStretchY: this.tailStretchY,
      tailGrabbed: this.tailGrabbed,
      pawOffsets: [...this.pawOffsets] as CatStateSnapshot['pawOffsets'],
      grabbedPawIndex: this.grabbedPawIndex,
      breathPhase: this.breathPhase,
      activeZone: this.activeZone,
      contactPressure: this.contactPressure,
      contactSpeed: this.contactSpeed,
      bongoCombo: this.bongoCombo,
      blinkPulse: this.blinkPulse,
      sizeScale: this.sizeScale,
      chonkScale: this.chonkScale,
      lastTriggerLabel: this.lastTriggerLabel,
      lastTriggerAge: this.lastTriggerAge,
    };
  }
}
