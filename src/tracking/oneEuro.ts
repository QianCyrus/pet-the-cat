/**
 * Adaptive One-Euro Filter (Casiez et al., CHI 2012)
 * Gives zero jitter when holding still and near-zero lag during fast petting strokes,
 * plus bounded velocity-based lead prediction to compensate camera-to-photon latency.
 */
export class OneEuroFilter {
  private xPrev = 0;
  private dxPrev = 0;
  private initialized = false;

  constructor(
    public minCutoff = 1.8,
    public beta = 0.085,
    public dCutoff = 2.2,
  ) {}

  reset(value?: number): void {
    if (value !== undefined) {
      this.xPrev = value;
      this.dxPrev = 0;
      this.initialized = true;
    } else {
      this.initialized = false;
      this.dxPrev = 0;
    }
  }

  private alpha(cutoff: number, dt: number): number {
    const tau = 1.0 / (2.0 * Math.PI * Math.max(cutoff, 1e-4));
    return 1.0 / (1.0 + tau / Math.max(dt, 1e-4));
  }

  filter(x: number, dt: number): { value: number; velocity: number } {
    if (!this.initialized) {
      this.xPrev = x;
      this.dxPrev = 0;
      this.initialized = true;
      return { value: x, velocity: 0 };
    }

    const safeDt = Math.max(0.002, Math.min(dt, 0.12));
    const dx = (x - this.xPrev) / safeDt;
    const ad = this.alpha(this.dCutoff, safeDt);
    const dxHat = ad * dx + (1 - ad) * this.dxPrev;

    const cutoff = this.minCutoff + this.beta * Math.abs(dxHat);
    const ax = this.alpha(cutoff, safeDt);
    const xHat = ax * x + (1 - ax) * this.xPrev;

    this.xPrev = xHat;
    this.dxPrev = dxHat;
    return { value: xHat, velocity: dxHat };
  }

  get value(): number {
    return this.xPrev;
  }

  get velocity(): number {
    return this.dxPrev;
  }
}

export class OneEuro2D {
  readonly fx: OneEuroFilter;
  readonly fy: OneEuroFilter;

  constructor(minCutoff = 1.8, beta = 0.085, dCutoff = 2.2) {
    this.fx = new OneEuroFilter(minCutoff, beta, dCutoff);
    this.fy = new OneEuroFilter(minCutoff, beta, dCutoff);
  }

  reset(x?: number, y?: number): void {
    this.fx.reset(x);
    this.fy.reset(y);
  }

  filter(
    x: number,
    y: number,
    dt: number,
    leadSec = 0,
    maxLead = 0.055,
  ): { x: number; y: number; rawX: number; rawY: number; vx: number; vy: number } {
    const rx = this.fx.filter(x, dt);
    const ry = this.fy.filter(y, dt);

    let predX = rx.value;
    let predY = ry.value;
    if (leadSec > 0) {
      const lx = Math.max(-maxLead, Math.min(maxLead, rx.velocity * leadSec));
      const ly = Math.max(-maxLead, Math.min(maxLead, ry.velocity * leadSec));
      predX = Math.max(-0.08, Math.min(1.08, rx.value + lx));
      predY = Math.max(-0.08, Math.min(1.08, ry.value + ly));
    }

    return {
      x: predX,
      y: predY,
      rawX: rx.value,
      rawY: ry.value,
      vx: rx.velocity,
      vy: ry.velocity,
    };
  }
}
