import type {
  CatPose,
  CatZone,
  FingertipState,
  HandGesture,
  TrackedHand,
  TriggerEvent,
} from '../types';
import { OneEuro2D } from './oneEuro';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

interface PointerSlot {
  pointerId: number;
  pointerType: string;
  filter: OneEuro2D;
  hand: TrackedHand;
  pressed: boolean;
  over: boolean;
  startX: number;
  startY: number;
  startMs: number;
  startZone: CatZone;
  moved: boolean;
  swipedFlip: boolean;
  prevVx: number;
  prevVy: number;
  wiggleEnergy: number;
  slipX: number;
  slipY: number;
  lastMs: number;
  shiftKey: boolean;
  rightClick: boolean;
}

function makeEmptyHand(id: number): TrackedHand {
  return {
    id,
    active: false,
    source: 'pointer',
    handedness: 'Right',
    x: 0.5,
    y: 0.5,
    rawX: 0.5,
    rawY: 0.5,
    vx: 0,
    vy: 0,
    speed: 0,
    pressure: 0,
    depthScale: 0.5,
    palmFacing: 1,
    flipCue: 0,
    openness: 0.92,
    pinchStrength: 0,
    scritchEnergy: 0,
    fingerCurls: [0.08, 0.08, 0.08, 0.1, 0.12],
    fingerSpread: 0.58,
    wristAngle: -0.08,
    gripAmount: 0,
    slipX: 0,
    slipY: 0,
    gesture: 'open',
    landmarks: [],
    fingertips: [0, 1, 2, 3, 4].map(() => ({ x: 0.5, y: 0.5, vx: 0, vy: 0, pressure: 0 })),
    lastSeenMs: 0,
  };
}

export interface ZoneClassifier {
  (x: number, y: number): CatZone;
}

/**
 * Pure Touch & Trackpad Controller (<2ms latency) with natural biomechanics:
 *  - Ergonomic mobile touchLift so your real thumb rests on the virtual palm while
 *    you clearly see the photorealistic fingers pressing into fur & grabbing paws/tail!
 *  - Fur-friction fingertip slip-lag & spring release
 *  - Crisp single-finger swipe UP/DOWN (or two-finger trackpad swipe) to flip the cat
 *  - Paw grabbing, tail grabbing, rump bongo-pat, nose boop, and chin scritch
 */
export class TouchAndTrackpadController {
  private slots = new Map<number, PointerSlot>();
  private hoverSlot: PointerSlot | null = null;
  private lastFlipMs = 0;
  private lastTouchType: 'touch' | 'mouse' = 'mouse';

  // Smooth mobile touch retract state so the hand glides away gracefully on finger lift instead of popping!
  private retractHand: TrackedHand | null = null;
  private retractTimer = 0;

  private flipHandTimer = 0;
  /** Live interactive vertical drag-to-roll preview [-0.46 .. +0.46] */
  private liveRollPreview = 0;
  private wheelAccumY = 0;
  private wheelLastMs = 0;
  private queuedEvents: TriggerEvent[] = [];

  get rollPreview(): number {
    return this.liveRollPreview;
  }

  get isTouchMode(): boolean {
    return this.lastTouchType === 'touch';
  }

  /** Offset touch contact subtly (~10px) above thumb pad on phones so virtual fingertips stay visible while hitting the exact spot you touch! */
  private applyTouchLift(x: number, y: number, pointerType: string): { x: number; y: number } {
    if (pointerType !== 'touch') return { x, y };
    const lift = 0.012 * clamp((y - 0.12) / 0.35, 0.15, 1.0);
    return { x, y: clamp(y - lift, 0.04, 0.96) };
  }

  private getOrCreateSlot(pointerId: number, pointerType: string, x: number, y: number, now: number): PointerSlot {
    let slot = this.slots.get(pointerId);
    if (!slot) {
      slot = {
        pointerId,
        pointerType,
        filter: new OneEuro2D(5.5, 0.25, 5.0),
        hand: makeEmptyHand(pointerId),
        pressed: false,
        over: true,
        startX: x,
        startY: y,
        startMs: now,
        startZone: 'none',
        moved: false,
        swipedFlip: false,
        prevVx: 0,
        prevVy: 0,
        wiggleEnergy: 0,
        slipX: 0,
        slipY: 0,
        lastMs: now,
        shiftKey: false,
        rightClick: false,
      };
      slot.filter.reset(x, y);
      this.slots.set(pointerId, slot);
    }
    return slot;
  }

  onPointerDown(
    pointerId: number,
    pointerType: string,
    rawX: number,
    rawY: number,
    pose: CatPose,
    classifyZone: ZoneClassifier,
    opts?: { rightClick?: boolean; shiftKey?: boolean },
  ): void {
    const now = performance.now();
    this.lastTouchType = pointerType === 'touch' ? 'touch' : 'mouse';
    this.retractTimer = 0;
    this.retractHand = null;
    if (!this.slots.has(pointerId) && this.slots.size >= 2) return;

    const { x, y } = this.applyTouchLift(rawX, rawY, pointerType);
    const slot = this.getOrCreateSlot(pointerId, pointerType, x, y, now);
    slot.pointerType = pointerType;
    slot.pressed = true;
    slot.over = true;
    slot.startX = rawX;
    slot.startY = rawY;
    slot.startMs = now;
    slot.startZone = classifyZone(x, y);
    slot.moved = false;
    slot.swipedFlip = false;
    slot.shiftKey = Boolean(opts?.shiftKey);
    slot.rightClick = Boolean(opts?.rightClick);
    slot.filter.reset(x, y);
    // Preserve previous gripAmount if re-grabbing smoothly
    if (this.hoverSlot && pointerType === 'mouse') {
      slot.hand.wristAngle = this.hoverSlot.hand.wristAngle;
    }
    this.updateSlotKinematics(slot, x, y, now);

    if (pose === 'back' && slot.startZone === 'rump') {
      this.queuedEvents.push({
        type: 'rump_pat',
        x,
        y,
        intensity: 0.88,
        timestamp: now,
      });
    } else if (slot.startZone === 'nose') {
      this.queuedEvents.push({
        type: 'nose_boop',
        x,
        y,
        intensity: 1.0,
        timestamp: now,
      });
    }
  }

  onPointerMove(
    pointerId: number,
    pointerType: string,
    rawX: number,
    rawY: number,
    pressed: boolean,
    pose: CatPose,
    opts?: { rightClick?: boolean; shiftKey?: boolean },
  ): void {
    const now = performance.now();
    this.lastTouchType = pointerType === 'touch' ? 'touch' : 'mouse';
    const { x, y } = this.applyTouchLift(rawX, rawY, pointerType);

    if (pressed) {
      const slot = this.slots.get(pointerId);
      if (!slot) return;
      slot.shiftKey = Boolean(opts?.shiftKey);
      slot.rightClick = Boolean(opts?.rightClick);
      this.updateSlotKinematics(slot, x, y, now);

      const dx = rawX - slot.startX;
      const dy = rawY - slot.startY;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.025) slot.moved = true;

      // Do NOT trigger a flip swipe when intentionally holding/pulling a paw or the tail!
      const isLimbHold = slot.startZone === 'tail' || slot.startZone === 'paws' || slot.hand.gripAmount > 0.35;
      const elapsed = now - slot.startMs;
      const canFlip = !slot.swipedFlip && !isLimbHold && now - this.lastFlipMs > 680;
      const verticalDominant = Math.abs(dy) > Math.abs(dx) * 1.38;

      // Live interactive drag-to-roll preview: cat physically leans/rolls with your finger immediately!
      if (canFlip && verticalDominant && Math.abs(dy) > 0.022) {
        const pull = (Math.abs(dy) - 0.022) * 2.35;
        this.liveRollPreview = clamp(pull, 0, 0.44);
      } else if (!verticalDominant) {
        this.liveRollPreview *= 0.75;
      }

      const enoughTravel = Math.abs(dy) > (pointerType === 'touch' ? 0.14 : 0.165);
      const fastEnough = (elapsed < 440 && Math.abs(slot.hand.vy) > 0.54) || Math.abs(dy) > 0.24;

      if (canFlip && verticalDominant && enoughTravel && fastEnough) {
        slot.swipedFlip = true;
        this.liveRollPreview = 0;
        this.lastFlipMs = now;
        this.flipHandTimer = 0.58;
        slot.hand.pressure = 0;
        this.queuedEvents.push({
          type: pose === 'back' ? 'flip_to_belly' : 'flip_to_back',
          x,
          y,
          intensity: clamp(Math.abs(slot.hand.vy) * 0.75, 0.9, 1.4),
          timestamp: now,
        });
      }
    } else if (pointerType === 'mouse') {
      if (!this.hoverSlot) {
        this.hoverSlot = {
          pointerId: -1,
          pointerType: 'mouse',
          filter: new OneEuro2D(6.0, 0.22, 5.0),
          hand: makeEmptyHand(-1),
          pressed: false,
          over: true,
          startX: x,
          startY: y,
          startMs: now,
          startZone: 'none',
          moved: false,
          swipedFlip: false,
          prevVx: 0,
          prevVy: 0,
          wiggleEnergy: 0,
          slipX: 0,
          slipY: 0,
          lastMs: now,
          shiftKey: false,
          rightClick: false,
        };
        this.hoverSlot.filter.reset(x, y);
      }
      this.hoverSlot.over = true;
      this.hoverSlot.pressed = false;
      this.updateSlotKinematics(this.hoverSlot, x, y, now);
    }
  }

  onPointerUp(pointerId: number, pointerType: string, rawX: number, rawY: number, pose?: CatPose): void {
    const { x, y } = this.applyTouchLift(rawX, rawY, pointerType);
    const slot = this.slots.get(pointerId);
    if (slot) {
      // If user dragged cat >34% onto its side slowly and released, complete the flip; if partial tug, flop back playfully!
      if (!slot.swipedFlip && this.liveRollPreview > 0.08 && pose) {
        if (this.liveRollPreview >= 0.34 && performance.now() - this.lastFlipMs > 680) {
          this.lastFlipMs = performance.now();
          this.flipHandTimer = 0.55;
          this.queuedEvents.push({
            type: pose === 'back' ? 'flip_to_belly' : 'flip_to_back',
            x,
            y,
            intensity: 0.95,
            timestamp: this.lastFlipMs,
          });
        } else {
          this.queuedEvents.push({
            type: 'flip_cancel',
            x,
            y,
            intensity: this.liveRollPreview,
            timestamp: performance.now(),
          });
        }
      }
      this.liveRollPreview = 0;

      if (pointerType === 'mouse') {
        if (!this.hoverSlot) {
          this.hoverSlot = {
            ...slot,
            pointerId: -1,
            hand: { ...slot.hand, id: -1 },
          };
        }
        this.hoverSlot.filter.reset(x, y);
        this.hoverSlot.hand.x = x;
        this.hoverSlot.hand.y = y;
        this.hoverSlot.hand.gripAmount = slot.hand.gripAmount;
        this.hoverSlot.hand.wristAngle = slot.hand.wristAngle;
        this.hoverSlot.pressed = false;
        this.hoverSlot.over = true;
      } else if (this.slots.size === 1) {
        // Mobile touch release: glide the hand gracefully downward off-screen over 0.28s!
        this.retractHand = {
          ...slot.hand,
          pressure: 0,
          vx: 0,
          vy: 0,
          speed: 0,
        };
        this.retractTimer = 0.28;
      }
      this.slots.delete(pointerId);
    }
  }

  onPointerLeave(): void {
    if (this.hoverSlot) {
      this.hoverSlot.over = false;
      this.hoverSlot.hand.active = false;
    }
  }

  onTrackpadWheel(deltaY: number, pose: CatPose): void {
    const now = performance.now();
    if (now - this.wheelLastMs > 200) this.wheelAccumY = 0;
    this.wheelLastMs = now;
    this.wheelAccumY += deltaY;

    if (Math.abs(this.wheelAccumY) > 78 && now - this.lastFlipMs > 780) {
      this.lastFlipMs = now;
      this.wheelAccumY = 0;
      this.flipHandTimer = 0.58;
      this.queuedEvents.push({
        type: pose === 'back' ? 'flip_to_belly' : 'flip_to_back',
        x: 0.5,
        y: 0.5,
        intensity: 1.0,
        timestamp: now,
      });
    }
  }

  triggerFlipVisual(): void {
    this.flipHandTimer = 0.58;
  }

  private updateSlotKinematics(slot: PointerSlot, x: number, y: number, now: number): void {
    const dt = clamp((now - slot.lastMs) / 1000, 0.002, 0.08);
    slot.lastMs = now;

    const f = slot.filter.filter(x, y, dt, 0.003, 0.015);
    const speed = Math.hypot(f.vx, f.vy);

    const reversed = f.vx * slot.prevVx + f.vy * slot.prevVy < -0.018;
    slot.prevVx = f.vx;
    slot.prevVy = f.vy;
    slot.wiggleEnergy = clamp(
      slot.wiggleEnergy * Math.exp(-dt * 4.2) + (reversed && slot.pressed ? 0.36 : 0),
      0,
      1,
    );

    const pressure =
      slot.pressed && !slot.swipedFlip
        ? clamp(0.76 + Math.min(speed * 0.16, 0.24), 0.74, 1.0)
        : 0;

    // Physical fur-friction fingertip slip lag: fingertips drag softly behind palm velocity & spring back!
    const targetSlipX = slot.pressed ? clamp(-f.vx * 0.042, -0.052, 0.052) * pressure : 0;
    const targetSlipY = slot.pressed ? clamp(-f.vy * 0.042, -0.052, 0.052) * pressure : 0;
    const slipAlpha = 1 - Math.exp(-dt * 18);
    slot.slipX += (targetSlipX - slot.slipX) * slipAlpha;
    slot.slipY += (targetSlipY - slot.slipY) * slipAlpha;

    let gesture: HandGesture = 'open';
    if (slot.shiftKey || slot.rightClick || slot.hand.gripAmount > 0.45) {
      gesture = 'pinch';
    } else if (slot.wiggleEnergy > 0.45 && slot.pressed) {
      gesture = 'scritch';
    }

    const h = slot.hand;
    h.active = true;
    h.x = f.x;
    h.y = f.y;
    h.rawX = f.rawX;
    h.rawY = f.rawY;
    h.vx = f.vx;
    h.vy = f.vy;
    h.speed = speed;
    h.pressure = pressure;
    h.depthScale = slot.pressed ? 0.85 : 0.3;
    h.scritchEnergy = slot.wiggleEnergy;
    h.slipX = slot.slipX;
    h.slipY = slot.slipY;

    // Natural biomechanics: wrist pivots around an ergonomic right-side elbow/shoulder!
    // Reaching left toward head angles hand slightly left (-0.28 rad); reaching right toward tail angles right (+0.18 rad)
    const shoulderBias = (f.x - 0.56) * 0.52;
    const motionLean = clamp(f.vx * 0.14 - f.vy * 0.06, -0.24, 0.24) * (slot.pressed ? 1 : 0.35);
    // When gripping tail on right, angle hand slightly across the tail shaft!
    const gripBias = h.gripAmount * (f.x > 0.65 ? 0.22 : -0.06);
    const targetAng = clamp(shoulderBias + motionLean + gripBias, -0.58, 0.52);
    h.wristAngle += (targetAng - h.wristAngle) * (1 - Math.exp(-dt * 15));

    // Lively individual 5-finger articulation & alternating scritch waves!
    const baseCurl = slot.pressed ? 0.32 + slot.wiggleEnergy * 0.36 : 0.06;
    const w1 = Math.sin(now * 0.032) * slot.wiggleEnergy * 0.22;
    const w2 = Math.sin(now * 0.032 + 1.6) * slot.wiggleEnergy * 0.22;
    const w3 = Math.sin(now * 0.032 + 3.1) * slot.wiggleEnergy * 0.22;
    h.fingerCurls = [
      clamp(baseCurl * 0.65, 0, 1),
      clamp(baseCurl + w1, 0, 1),
      clamp(baseCurl + w2, 0, 1),
      clamp(baseCurl + w3, 0, 1),
      clamp(baseCurl * 1.08 - w1 * 0.6, 0, 1),
    ];
    h.fingerSpread = slot.pressed ? 0.40 - h.gripAmount * 0.28 : 0.58;
    h.gesture = gesture;

    const offsets = [
      [-0.042, 0.016],
      [-0.02, -0.024],
      [0.0, -0.032],
      [0.02, -0.024],
      [0.038, -0.008],
    ];
    const tips: FingertipState[] = offsets.map(([ox, oy]) => ({
      x: f.x + ox,
      y: f.y + oy,
      vx: f.vx,
      vy: f.vy,
      pressure,
    }));
    h.fingertips = tips;
    h.lastSeenMs = now;
  }

  consumeEvents(): TriggerEvent[] {
    if (this.queuedEvents.length === 0) return [];
    const out = this.queuedEvents;
    this.queuedEvents = [];
    return out;
  }

  getActiveHands(nowMs: number, dt: number): TrackedHand[] {
    if (this.flipHandTimer > 0) {
      this.flipHandTimer = Math.max(0, this.flipHandTimer - dt);
    }

    const out: TrackedHand[] = [];
    const flipArc = this.flipHandTimer > 0 ? Math.sin((this.flipHandTimer / 0.58) * Math.PI) : 0;
    const palmFacing = 1 - flipArc * 1.85;

    for (const slot of this.slots.values()) {
      if (nowMs - slot.lastMs > 36) {
        slot.hand.vx *= 0.72;
        slot.hand.vy *= 0.72;
        slot.hand.speed = Math.hypot(slot.hand.vx, slot.hand.vy);
        slot.slipX *= 0.82;
        slot.slipY *= 0.82;
        slot.hand.slipX = slot.slipX;
        slot.hand.slipY = slot.slipY;
      }
      slot.hand.palmFacing = palmFacing;
      out.push(slot.hand);
    }

    if (out.length === 0 && this.retractTimer > 0 && this.retractHand) {
      this.retractTimer = Math.max(0, this.retractTimer - dt);
      const t = 1 - this.retractTimer / 0.28; // 0 -> 1
      const rh = this.retractHand;
      rh.y += dt * (0.85 + t * 1.4);
      rh.x += dt * 0.25;
      rh.gripAmount *= Math.exp(-dt * 16);
      rh.pressure = 0;
      rh.palmFacing = palmFacing;
      if (this.retractTimer > 0.01) {
        out.push(rh);
      } else {
        this.retractHand = null;
      }
    }

    if (out.length === 0 && this.hoverSlot && this.hoverSlot.over) {
      const hs = this.hoverSlot;
      if (nowMs - hs.lastMs > 36) {
        hs.hand.vx *= 0.72;
        hs.hand.vy *= 0.72;
        hs.hand.speed = Math.hypot(hs.hand.vx, hs.hand.vy);
      }
      hs.hand.gripAmount *= Math.exp(-dt * 12);
      hs.hand.slipX *= Math.exp(-dt * 14);
      hs.hand.slipY *= Math.exp(-dt * 14);
      hs.hand.palmFacing = palmFacing;
      out.push(hs.hand);
    }

    return out;
  }
}
