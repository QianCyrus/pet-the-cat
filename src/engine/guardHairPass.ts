import type { GuardHairSeed } from './furAnalyser';
import type { FurPhysicsGrid } from './furPhysics';

const GUARD_VERT = `#version 300 es
precision highp float;

// Per-vertex attributes: (stageX, stageY, r, g, b, alpha, tAlongHair)
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec4 aColor;
layout(location = 2) in float aSide; // -1..+1 across hair width for silky anti-aliasing

out vec4 vColor;
out float vSide;

void main() {
  vColor = aColor;
  vSide = aSide;
  gl_Position = vec4(aPos.x * 2.0 - 1.0, 1.0 - aPos.y * 2.0, 0.0, 1.0);
}
`;

const GUARD_FRAG = `#version 300 es
precision highp float;

in vec4 vColor;
in float vSide;
out vec4 fragColor;

void main() {
  // Smooth sub-pixel Gaussian cross-section so each individual cat hair looks silky, never jagged!
  float edge = 1.0 - abs(vSide);
  float aa = smoothstep(0.0, 0.55, edge);
  float a = vColor.a * aa;
  if (a < 0.01) discard;
  fragColor = vec4(vColor.rgb, a);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(`GuardHair shader error: ${gl.getShaderInfoLog(s)}`);
  }
  return s;
}

const MAX_ACTIVE_HAIRS = 1800;
// Each hair = 2 triangles = 6 vertices; each vertex = 7 floats (x, y, r, g, b, a, side)
const FLOATS_PER_VERT = 7;
const VERTS_PER_HAIR = 6;

export interface PhotoToStageFn {
  (u: number, v: number): { x: number; y: number };
}

/**
 * Renders thousands of individual real-photo-colored tapered cat guard hairs in WebGL2!
 * Hairs lie flush when flat, physically lift & splay away from fingertips when brushed
 * against the grain or ruffled on the belly, and softly curl over pressed fingertips.
 */
export class GuardHairPass {
  private prog: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private vbo: WebGLBuffer;
  private underBuf = new Float32Array(MAX_ACTIVE_HAIRS * VERTS_PER_HAIR * FLOATS_PER_VERT);
  private overBuf = new Float32Array(700 * VERTS_PER_HAIR * FLOATS_PER_VERT);
  private underVertCount = 0;
  private overVertCount = 0;

  constructor(private gl: WebGL2RenderingContext) {
    const p = gl.createProgram()!;
    const vs = compile(gl, gl.VERTEX_SHADER, GUARD_VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, GUARD_FRAG);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(`GuardHair link error: ${gl.getProgramInfoLog(p)}`);
    }
    this.prog = p;

    this.vao = gl.createVertexArray()!;
    this.vbo = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.underBuf.byteLength, gl.STREAM_DRAW);

    const stride = FLOATS_PER_VERT * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 8);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 24);
    gl.bindVertexArray(null);
  }

  /**
   * Builds dynamic lifted hair-strand geometry for the current frame.
   * Splits strands into `underHand` (main 3D standing-up fur tufts) and `overFingertips`
   * (soft tufts curling over the edges of pressing fingers so the hand sinks into fur!).
   */
  prepare(
    hairs: GuardHairSeed[],
    grid: FurPhysicsGrid,
    photoToStage: PhotoToStageFn,
    stageAspect: number,
    timeSec: number,
    flipRollPeak: number,
    darkTheme: boolean,
  ): void {
    let uOff = 0;
    let oOff = 0;
    const uMax = this.underBuf.length - VERTS_PER_HAIR * FLOATS_PER_VERT;
    const oMax = this.overBuf.length - VERTS_PER_HAIR * FLOATS_PER_VERT;

    // Hide individual strands cleanly during rapid mid-flip blur
    if (flipRollPeak > 0.55 || hairs.length === 0) {
      this.underVertCount = 0;
      this.overVertCount = 0;
      return;
    }
    const flipVis = 1 - Math.min(1, flipRollPeak * 1.9);
    const nightMul = darkTheme ? 0.72 : 1.0;

    for (let i = 0; i < hairs.length; i++) {
      const h = hairs[i];
      const f = grid.sampleAt(h.u, h.v);
      const lift = Math.max(0, f.height);
      const partMag = Math.hypot(f.partX, f.partY);
      const activity = lift * 1.15 + partMag * 0.42;
      if (activity < 0.055) continue;

      // Root anchored at real photo position + loose skin elastic slide
      const rootU = h.u + f.skinX;
      const rootV = h.v + f.skinY;
      const root = photoToStage(rootU, rootV);
      if (root.x < -0.05 || root.x > 1.05 || root.y < -0.05 || root.y > 1.05) continue;

      // Strand stands up & flips opposite to natural grain + splays sideways around fingertips!
      const flutter = Math.sin(timeSec * 9.0 + h.phase) * 0.08 * lift;
      const dirX = -h.gx * (0.45 + 0.95 * lift) + f.partX * 1.15 - h.gy * flutter;
      const dirY = -h.gy * (0.45 + 0.95 * lift) + f.partY * 1.15 + h.gx * flutter;
      const dLen = Math.hypot(dirX, dirY) + 1e-4;
      const nx = dirX / dLen;
      const ny = dirY / dLen;

      // Ultra-fine wispy lifted cat hair strand (delicate hairline, never thick synthetic dashes!)
      const lenStage = h.length * (0.28 + 0.68 * lift + 0.22 * partMag);
      const tipX = root.x + (nx * lenStage) / Math.max(stageAspect * 0.66, 0.58);
      const tipY = root.y + ny * lenStage;

      // Razor-fine cat hair width (0.0011 -> wispy tapered tip!)
      const perpX = (-ny * 0.00115) / Math.max(stageAspect * 0.72, 0.62);
      const perpY = nx * 0.00115;
      const tipW = 0.16;

      // Soft photographic hair lighting matching real cat coat
      const tipLight = 1.06 + 0.18 * lift;
      const rr = Math.min(1, h.r * 0.92 * nightMul);
      const rg = Math.min(1, h.g * 0.90 * nightMul);
      const rb = Math.min(1, h.b * 0.88 * nightMul);

      const tr = Math.min(1, (h.r * 0.55 + h.ur * 0.45) * tipLight * nightMul);
      const tg = Math.min(1, (h.g * 0.55 + h.ug * 0.45) * tipLight * nightMul);
      const tb = Math.min(1, (h.b * 0.55 + h.ub * 0.45) * tipLight * nightMul);

      // Subtle organic translucency so lifted hairs blend seamlessly into the 3-layer photographic fur!
      const alpha = Math.min(0.46, (0.08 + lift * 0.42 + partMag * 0.14) * h.pile) * flipVis;

      const emitQuad = (buf: Float32Array, offset: number, aScale: number): number => {
        const ra = alpha * 0.55 * aScale;
        const ta = alpha * 0.88 * aScale;
        const x0L = root.x - perpX;
        const y0L = root.y - perpY;
        const x0R = root.x + perpX;
        const y0R = root.y + perpY;
        const x1L = tipX - perpX * tipW;
        const y1L = tipY - perpY * tipW;
        const x1R = tipX + perpX * tipW;
        const y1R = tipY + perpY * tipW;

        let o = offset;
        // Tri 1: rootL, rootR, tipL
        buf[o++] = x0L; buf[o++] = y0L; buf[o++] = rr; buf[o++] = rg; buf[o++] = rb; buf[o++] = ra; buf[o++] = -1;
        buf[o++] = x0R; buf[o++] = y0R; buf[o++] = rr; buf[o++] = rg; buf[o++] = rb; buf[o++] = ra; buf[o++] = 1;
        buf[o++] = x1L; buf[o++] = y1L; buf[o++] = tr; buf[o++] = tg; buf[o++] = tb; buf[o++] = ta; buf[o++] = -1;
        // Tri 2: tipL, rootR, tipR
        buf[o++] = x1L; buf[o++] = y1L; buf[o++] = tr; buf[o++] = tg; buf[o++] = tb; buf[o++] = ta; buf[o++] = -1;
        buf[o++] = x0R; buf[o++] = y0R; buf[o++] = rr; buf[o++] = rg; buf[o++] = rb; buf[o++] = ra; buf[o++] = 1;
        buf[o++] = x1R; buf[o++] = y1R; buf[o++] = tr; buf[o++] = tg; buf[o++] = tb; buf[o++] = ta; buf[o++] = 1;
        return o;
      };

      if (uOff <= uMax) {
        uOff = emitQuad(this.underBuf, uOff, 1.0);
      }

      // Strands curling around actively pressing fingertip rims also veil the finger edges!
      if (f.press > 0.22 && f.press < 0.82 && lift > 0.10 && oOff <= oMax) {
        oOff = emitQuad(this.overBuf, oOff, 0.72);
      }
    }

    this.underVertCount = uOff / FLOATS_PER_VERT;
    this.overVertCount = oOff / FLOATS_PER_VERT;
  }

  drawUnderHand(): void {
    this.drawBuffer(this.underBuf, this.underVertCount);
  }

  drawOverFingertips(): void {
    this.drawBuffer(this.overBuf, this.overVertCount);
  }

  private drawBuffer(buf: Float32Array, vertCount: number): void {
    if (vertCount <= 0) return;
    const gl = this.gl;
    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, vertCount * FLOATS_PER_VERT), gl.STREAM_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLES, 0, vertCount);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }
}
