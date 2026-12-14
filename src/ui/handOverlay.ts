import type { CatStateSnapshot, TrackedHand, TriggerEvent } from '../types';

interface SubtleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'heart' | 'ring' | 'spark';
  color: string;
  rotation: number;
}

/**
 * Refined, ultra-clean tactile micro-feedback overlay (no wireframe stick-figure hands,
 * no cluttered arcade text spam — lets the photorealistic WebGL hand & real parting fur shine!).
 */
export class HandAndFeedbackOverlay {
  private ctx: CanvasRenderingContext2D;
  private particles: SubtleParticle[] = [];
  private purrWaveTimer = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
  }

  resize(widthCss: number, heightCss: number, dpr = Math.min(window.devicePixelRatio || 1, 2)): void {
    const w = Math.max(2, Math.round(widthCss * dpr));
    const h = Math.max(2, Math.round(heightCss * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  emitTrigger(ev: TriggerEvent): void {
    switch (ev.type) {
      case 'rump_pat': {
        this.particles.push({
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 0.36,
          size: 0.068,
          kind: 'ring',
          color: 'rgba(222, 138, 82, 0.72)',
          rotation: 0,
        });
        break;
      }
      case 'nose_boop': {
        this.particles.push({
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 0.42,
          size: 0.052,
          kind: 'ring',
          color: 'rgba(242, 132, 130, 0.75)',
          rotation: 0,
        });
        this.spawnBurst(ev.x, ev.y - 0.02, 3, 'heart', 'rgba(242, 132, 130, 0.85)');
        break;
      }
      case 'chin_scritch':
      case 'bliss_chirp': {
        this.spawnBurst(ev.x, ev.y - 0.03, 3, 'heart', 'rgba(242, 140, 134, 0.82)');
        break;
      }
      case 'belly_trap': {
        this.spawnBurst(ev.x, ev.y, 6, 'spark', 'rgba(232, 114, 78, 0.82)');
        break;
      }
      default:
        break;
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    kind: 'heart' | 'spark',
    color: string,
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 0.06 + Math.random() * 0.09;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.05,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.3,
        size: kind === 'heart' ? 6 + Math.random() * 4 : 3.5 + Math.random() * 3,
        kind,
        color,
        rotation: (Math.random() - 0.5) * 0.5,
      });
    }
  }

  render(
    dt: number,
    hands: TrackedHand[],
    state: CatStateSnapshot,
    darkTheme: boolean,
  ): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, w, h);

    // Subtle delicate heart floating upward only during deep blissful purring
    this.purrWaveTimer += dt;
    if (
      state.activeZone !== 'none' &&
      state.contactPressure > 0.25 &&
      state.purrLevel > 0.72 &&
      state.bellyTrapTime <= 0 &&
      this.purrWaveTimer > 0.72
    ) {
      this.purrWaveTimer = 0;
      const lead = hands.find((x) => x.active);
      if (lead) {
        this.particles.push({
          x: lead.x + (Math.random() - 0.5) * 0.08,
          y: lead.y - 0.05,
          vx: (Math.random() - 0.5) * 0.02,
          vy: -0.075 - Math.random() * 0.03,
          life: 0,
          maxLife: 1.0,
          size: 6.5 + state.purrLevel * 3.5,
          kind: 'heart',
          color: 'rgba(240, 144, 134, 0.75)',
          rotation: (Math.random() - 0.5) * 0.35,
        });
      }
    }

    // Subtle webcam Palm-Flip readiness progress arc (appears ONLY while actively twisting wrist!)
    for (const hand of hands) {
      if (hand.active && hand.source === 'webcam' && hand.flipCue > 0.38) {
        const cx = hand.x * w;
        const cy = hand.y * h;
        ctx.save();
        ctx.strokeStyle = darkTheme ? 'rgba(255, 212, 165, 0.72)' : 'rgba(176, 98, 48, 0.58)';
        ctx.lineWidth = 2.4 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, 48 * dpr, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * hand.flipCue);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Render subtle particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      const alpha = 1 - t * t;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-dt * 2.4);
      p.vy *= Math.exp(-dt * 1.8);

      const px = p.x * w;
      const py = p.y * h;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'ring') {
        const rad = p.size * Math.min(w, h) * (0.35 + t * 1.1);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = (2.4 * (1 - t) + 0.6) * dpr;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'spark') {
        const s = p.size * dpr * (1 - t * 0.5);
        ctx.translate(px, py);
        ctx.rotate(p.rotation + t * 2.0);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.35, -s * 0.35);
        ctx.lineTo(s, 0); ctx.lineTo(s * 0.35, s * 0.35);
        ctx.lineTo(0, s); ctx.lineTo(-s * 0.35, s * 0.35);
        ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.35, -s * 0.35);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'heart') {
        const s = p.size * dpr * (0.75 + 0.4 * Math.sin(t * Math.PI));
        ctx.translate(px, py);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.35);
        ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.55, -s * 1.1, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.55, -s * 1.1, s, -s * 0.35, 0, s * 0.35);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
