import type { TrackedHand } from '../types';

const GRID_N = 28;

/**
 * V3 Photorealistic Multi-Pose Articulated Human Hand + Full-Sleeve Forearm Reach + Fur Immersion:
 *  - Seamless 3-frame real photographic hand morph:
 *      1) `uTexPet`   (relaxed hovering open hand)
 *      2) `uTexPress` (3D downward-arched pressing/scritching fingers sinking into plush fur!)
 *      3) `uTexGrip`  (gently closed cupped grip holding paws & wrapping around the tail!)
 *    plus `uTexFlip`  (palm-up scooping hand during belly flip!)
 *  - `sleeveReach`: lower wrist/forearm dynamically connects smoothly off the bottom-right screen edge
 *    so there is NEVER a floating severed ghost wrist!
 *  - Biomechanical fur-friction fingertip slip-lag (`uSlip`) + cat-contour edge wrapping
 *  - 3D Step-Down Dual Cast Shadow (tight warm contact crease on the rounded 3D cat body vs
 *    wider soft drop shadow stepping down onto the lower flat linen blanket!)
 *  - Micro-fur rim tuft immersion along the outer 4px cushion of pressed fingertips!
 */
const HAND_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aUv; // [0..1] in hand sprite space

uniform vec2 uCenter;         // contact point in stage coords [0..1]
uniform vec2 uSize;           // hand quad (width, height) in stage coords
uniform float uAngle;         // wrist yaw in radians
uniform float uRollCos;       // 3D palm-flip foreshortening
uniform float uIsPalmUp;      // 1 = palm-up flip pose
uniform float uPressure;      // 0 = hovering, 1 = pressing into fur
uniform float uGrip;          // 0 = petting/pressing, 1 = closed cupped paw/tail grip!
uniform float uSpread;        // finger spread
uniform float uFingerCurl[5]; // per-finger flex/scritch curl
uniform vec2 uSlip;           // fur-friction fingertip lag in stage space
uniform float uContourWrap;   // 0..1 how close fingertips are to cat's rounded upper edge
uniform float uShadowPass;    // 1 = cast shadow pass
uniform float uAspect;

out vec2 vUv;
out vec2 vStagePos;
out float vFlexShade;
out float vIsFingerPad;

float fingerWeight(vec2 p, vec2 base, vec2 tip, float width) {
  vec2 ba = tip - base;
  float len2 = max(dot(ba, ba), 1e-4);
  float t = clamp(dot(p - base, ba) / len2, 0.0, 1.15);
  float d = length(p - (base + ba * t));
  return exp(-(d * d) / (width * width)) * smoothstep(0.02, 0.28, t);
}

void main() {
  vUv = aUv;
  // Smooth broad biomechanical finger flex, spread & contour-cupping (never pinches or folds fingertips!)
  float upperHand = smoothstep(0.58, 0.14, aUv.y);
  float avgCurl = (uFingerCurl[1] + uFingerCurl[2] + uFingerCurl[3]) * 0.333 + uContourWrap * 0.30;
  float flexCompress = avgCurl * 0.085 * (1.0 - uGrip) * upperHand;
  float spreadScale = 1.0 + (uSpread - 0.46) * 0.14 * (1.0 - uGrip) * upperHand;

  vec2 p = aUv;
  p.y = mix(p.y, 0.56 + (p.y - 0.56) * (1.0 - flexCompress), upperHand);
  p.x = 0.48 + (p.x - 0.48) * spreadScale;

  float shade = (avgCurl * 0.16 + uContourWrap * 0.16) * upperHand;
  float fingerPadMask = smoothstep(0.50, 0.16, aUv.y);

  // Pivot anchor:
  //  - When petting (uGrip=0): anchor around upper fingers/knuckles (0.44, 0.30) so fingertips touch the exact cursor!
  //  - When gripping paw/tail (uGrip=1): anchor right inside the cupped thumb-index grip loop (0.41, 0.39)!
  vec2 petAnchor = uIsPalmUp < 0.5 ? vec2(0.44, 0.30) : vec2(0.48, 0.36);
  vec2 gripAnchor = vec2(0.41, 0.39);
  vec2 anchor = mix(petAnchor, gripAnchor, uGrip);

  vec2 local = p - anchor;
  local.x *= uRollCos;

  // Subtle physical press settling (hand moves closer to cat surface & settles slightly downward)
  float depthScale = mix(1.05, 0.96, uPressure);
  local *= depthScale;

  vec2 stageOff = local * uSize;
  vec2 physOff = vec2(stageOff.x * uAspect, stageOff.y);
  float c = cos(uAngle), s = sin(uAngle);
  vec2 rotOff = vec2(c * physOff.x - s * physOff.y, s * physOff.x + c * physOff.y);
  vec2 finalStage = uCenter + vec2(rotOff.x / uAspect, rotOff.y);

  // Biomechanical fur-friction slip lag on distal fingers!
  finalStage += uSlip * fingerPadMask * (1.0 - uGrip * 0.6);

  // === FULL-SLEEVE FOREARM REACH (sleeveReach — connects wrist seamlessly off bottom screen edge!) ===
  float armT = smoothstep(0.74, 1.0, aUv.y);
  if (armT > 0.001) {
    // Natural right-arm elbow/shoulder exit point off the bottom edge of the screen
    float exitCenterX = clamp(uCenter.x + 0.18, 0.32, 0.90);
    float wristSpanX = (aUv.x - 0.64) * uSize.x * 1.08;
    vec2 cuffTarget = vec2(exitCenterX + wristSpanX, max(finalStage.y, 1.05));
    // Smooth cubic reach so forearm never kinks!
    float reachBlend = armT * armT * (3.0 - 2.0 * armT);
    finalStage = mix(finalStage, cuffTarget, reachBlend);
  }

  // Note: In shadow pass, we compute 3D height-stepped offset in fragment/vertex!
  // Base tight contact offset in vertex; extra cloth step-down blur handled cleanly in fragment!
  if (uShadowPass > 0.5) {
    float hoverH = 1.0 - uPressure * 0.82;
    finalStage.x += (0.004 + 0.022 * hoverH) / uAspect;
    finalStage.y += 0.006 + 0.030 * hoverH;
  }

  vStagePos = finalStage;
  vFlexShade = clamp(shade, 0.0, 0.30);
  vIsFingerPad = fingerPadMask;

  gl_Position = vec4(finalStage.x * 2.0 - 1.0, 1.0 - finalStage.y * 2.0, 0.0, 1.0);
}
`;

const HAND_FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
in vec2 vStagePos;
in float vFlexShade;
in float vIsFingerPad;

uniform sampler2D uTexPet;
uniform sampler2D uTexPress;
uniform sampler2D uTexGrip;
uniform sampler2D uTexFlip;
uniform sampler2D uFibreMap;   // Cat's fibre & pile mask (A = catPile 0..1)
uniform sampler2D uCatTex;     // Underlying cat photo for real warm fur-bounce & micro-tuft immersion!

uniform float uHasPress;
uniform float uHasGrip;
uniform float uIsPalmUp;
uniform float uPressBlend;     // 0 = relaxed open (uTexPet), 1 = arched pressing into fur (uTexPress)
uniform float uGrip;           // 0 = petting, 1 = closed cupped grip (uTexGrip)
uniform float uPressure;
uniform float uShadowPass;
uniform float uAspect;
uniform float uTexAspect;
uniform float uSizeScale;
uniform float uChonkScale;
uniform float uMobileZoom;
uniform float uCenterU;

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 stageToCatUv(vec2 st) {
  float sc = max(0.72, uSizeScale) * uMobileZoom;
  float sy = max(0.72, uSizeScale) * (1.0 + (uChonkScale - 1.0) * 0.45) * uMobileZoom;
  return vec2((st.x - 0.5) / sc + uCenterU, ((st.y - 0.5) / sy) * (uTexAspect / uAspect) + 0.5);
}

vec4 sampleBlendedHand(vec2 uv) {
  if (uv.x < 0.06 || uv.x > 0.94 || uv.y < 0.06) return vec4(0.0);
  if (uIsPalmUp > 0.5) {
    return texture(uTexFlip, uv);
  }

  vec4 cPet = texture(uTexPet, uv);

  // Use uTexPress ONLY when actively scritching (uPressBlend) or passing through mid-grip,
  // keeping normal smooth petting strokes 100% razor-sharp single-exposure uTexPet!
  vec4 cBase = cPet;
  if (uPressBlend > 0.02 && uHasPress > 0.5) {
    vec4 cPress = texture(uTexPress, uv);
    cBase = mix(cPet, cPress, smoothstep(0.05, 0.95, uPressBlend));
  }

  if (uGrip > 0.01 && uHasGrip > 0.5) {
    vec4 cGrip = texture(uTexGrip, uv);
    float g = smoothstep(0.05, 0.95, uGrip);
    return mix(cBase, cGrip, g);
  }
  return cBase;
}

void main() {
  if (vUv.x < 0.06 || vUv.x > 0.94 || vUv.y < 0.06) discard;
  vec2 catUv = clamp(stageToCatUv(vStagePos), vec2(0.002), vec2(0.998));
  vec4 catFibre = texture(uFibreMap, catUv);
  float catPile = catFibre.a; // 0 = lower flat linen cloth, 0.4..1.0 = thick 3D plush cat fur!

  if (uShadowPass > 0.5) {
    // 3D height-aware shadow: tight warm contact occlusion on rounded 3D cat fur vs softer airy shadow on lower cloth!
    float blur = mix(0.024, 0.0055, uPressure * (0.30 + 0.70 * catPile));
    float a = 0.0;
    a += sampleBlendedHand(vUv).a * 0.24;
    a += sampleBlendedHand(vUv + vec2( blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2(-blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( 0.0,  blur)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( 0.0, -blur)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( blur,  blur) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur,  blur) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2( blur, -blur) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur, -blur) * 0.72).a * 0.08;

    float strengthOnCat = mix(0.18, 0.40, uPressure);
    float strengthOnCloth = mix(0.12, 0.20, uPressure);
    float shadowAlpha = a * mix(strengthOnCloth, strengthOnCat, catPile);
    if (shadowAlpha < 0.004) discard;

    vec3 shadowCol = mix(vec3(0.24, 0.18, 0.14), vec3(0.16, 0.10, 0.06), catPile);
    fragColor = vec4(shadowCol, shadowAlpha);
    return;
  }

  vec4 tex = sampleBlendedHand(vUv);
  if (tex.a < 0.015) discard;

  vec3 col = tex.rgb;
  float alpha = tex.a;

  // 1. Realistic knuckle/finger arch shading when pressing or curling over cat contour
  col *= (1.0 - vFlexShade * 0.55);

  // 2. TRUE FUR-TO-SKIN CONTACT IMMERSION!
  // Sample the actual cat fur color right underneath this finger pixel!
  vec3 furUnder = texture(uCatTex, catUv).rgb;
  float contactSink = uPressure * catPile * vIsFingerPad;

  // Warm subsurface fur-color bounce onto pressed fingertips (orange glow on orange fur, creamy glow on white belly!)
  float rimFactor = smoothstep(0.98, 0.35, alpha);
  col = mix(col, col * (0.62 + 0.48 * furUnder), contactSink * (0.18 + 0.32 * rimFactor));

  // Soft contact crevice shading right along the sunken finger rim
  col *= (1.0 - contactSink * rimFactor * 0.14);

  // 3. MICRO-FUR RIM TUFT OVERLAP (ONLY on the outer 3-5px fingertip cushion boundary — NEVER on back of hand!)
  if (contactSink > 0.18 && alpha < 0.92) {
    vec2 lockDir = normalize((catFibre.gb * 2.0 - 1.0) + vec2(1e-4));
    vec2 perp = vec2(-lockDir.y, lockDir.x);
    // Fine directional cat-hair wisps nibbling gently into the outer 4px rim of the sunken finger pad!
    vec2 furCoord = vec2(dot(vStagePos * vec2(uAspect, 1.0), lockDir) * 95.0, dot(vStagePos * vec2(uAspect, 1.0), perp) * 420.0);
    float wisps = vnoise(furCoord) * 0.65 + vnoise(furCoord * 2.1 + 7.3) * 0.35;
    float tuftMask = smoothstep(0.36, 0.82, wisps) * contactSink * smoothstep(0.92, 0.15, alpha);
    // Blend actual underlying cat fur color wisps softly onto the very rim of the buried fingertip!
    col = mix(col, furUnder * 1.04, tuftMask * 0.68);
    alpha *= (1.0 - tuftMask * 0.48);
  }

  fragColor = vec4(col, alpha);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(`Hand shader error: ${gl.getShaderInfoLog(s)}`);
  }
  return s;
}

export class PhotorealisticHandRenderer {
  private prog: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private indexCount: number;

  private texPet: WebGLTexture;
  private texPress: WebGLTexture;
  private texGrip: WebGLTexture;
  private texFlip: WebGLTexture;

  private petReady = false;
  private pressReady = false;
  private gripReady = false;
  private flipReady = false;

  private u: Record<string, WebGLUniformLocation | null> = {};

  constructor(private gl: WebGL2RenderingContext) {
    const p = gl.createProgram()!;
    const vs = compile(gl, gl.VERTEX_SHADER, HAND_VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, HAND_FRAG);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(`Hand link error: ${gl.getProgramInfoLog(p)}`);
    }
    this.prog = p;

    for (const name of [
      'uTexPet', 'uTexPress', 'uTexGrip', 'uTexFlip', 'uFibreMap', 'uCatTex',
      'uHasPress', 'uHasGrip', 'uCenter', 'uSize', 'uAngle', 'uRollCos',
      'uIsPalmUp', 'uPressure', 'uPressBlend', 'uGrip', 'uSpread', 'uFingerCurl',
      'uSlip', 'uContourWrap', 'uShadowPass', 'uAspect', 'uTexAspect',
      'uSizeScale', 'uChonkScale', 'uMobileZoom', 'uCenterU',
    ]) {
      this.u[name] = gl.getUniformLocation(p, name);
    }

    const verts: number[] = [];
    for (let j = 0; j <= GRID_N; j++) {
      for (let i = 0; i <= GRID_N; i++) {
        verts.push(i / GRID_N, j / GRID_N);
      }
    }
    const indices: number[] = [];
    const stride = GRID_N + 1;
    for (let j = 0; j < GRID_N; j++) {
      for (let i = 0; i < GRID_N; i++) {
        const a = j * stride + i;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        indices.push(a, b, c, c, b, d);
      }
    }
    this.indexCount = indices.length;

    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);

    const vbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const ibo = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    this.texPet = this.loadHandTexture('./hands/hand-pet.png', () => { this.petReady = true; });
    this.texPress = this.loadHandTexture('./hands/hand-press.png', () => { this.pressReady = true; });
    this.texGrip = this.loadHandTexture('./hands/hand-grip.png', () => { this.gripReady = true; });
    this.texFlip = this.loadHandTexture('./hands/hand-flip.png', () => { this.flipReady = true; });
  }

  private loadHandTexture(url: string, onReady: () => void): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      onReady();
    };
    img.src = url;
    return tex;
  }

  renderHands(
    hands: TrackedHand[],
    stageAspect: number,
    catTex: WebGLTexture,
    fibreTex: WebGLTexture,
    texAspect: number,
    sizeScale: number,
    chonkScale: number,
    mobileZoom: number,
    centerU: number,
    timeSec: number,
  ): void {
    if (!this.petReady) return;
    const gl = this.gl;

    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const bind = (slot: number, tex: WebGLTexture, loc: WebGLUniformLocation | null) => {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc, slot);
    };

    bind(0, this.texPet, this.u.uTexPet);
    bind(1, this.texPress, this.u.uTexPress);
    bind(2, this.texGrip, this.u.uTexGrip);
    bind(3, this.texFlip, this.u.uTexFlip);
    bind(4, fibreTex, this.u.uFibreMap);
    bind(5, catTex, this.u.uCatTex);

    gl.uniform1f(this.u.uHasPress, this.pressReady ? 1 : 0);
    gl.uniform1f(this.u.uHasGrip, this.gripReady ? 1 : 0);
    gl.uniform1f(this.u.uAspect, stageAspect);
    gl.uniform1f(this.u.uTexAspect, texAspect);
    gl.uniform1f(this.u.uSizeScale, sizeScale);
    gl.uniform1f(this.u.uChonkScale, chonkScale);
    gl.uniform1f(this.u.uMobileZoom, mobileZoom);
    gl.uniform1f(this.u.uCenterU, centerU);

    for (const hand of hands) {
      if (!hand.active) continue;

      const facing = hand.palmFacing;
      const isPalmUp = facing < 0 && this.flipReady;
      const rollCos = Math.max(0.24, Math.min(1.0, Math.abs(facing) * 1.12));

      const baseH = stageAspect < 1.0 ? 0.44 : 0.60;
      const handW = baseH / Math.max(stageAspect, 0.55);

      // Estimate cat upper-contour wrapping: when fingertips reach near upper side of cat (y < 0.44),
      // fingers naturally curve & wrap over the rounded back/belly contour!
      const contourWrap = hand.pressure * Math.max(0, Math.min(1, (0.48 - hand.y) * 4.5));

      // Arched scratching pose activates during scritching (wiggling fingers on chin/ears/belly)!
      // Smooth petting keeps the graceful open fingers of hand-pet with natural bone flex & contour wrap!
      const scritchPulse = 0.5 + 0.5 * Math.sin(timeSec * 22.0);
      const pressBlend =
        hand.scritchEnergy > 0.32
          ? Math.min(1, (hand.scritchEnergy - 0.32) * 1.6 * (0.45 + 0.55 * scritchPulse))
          : 0;

      gl.uniform2f(this.u.uCenter, hand.x, hand.y);
      gl.uniform2f(this.u.uSize, handW, baseH);
      gl.uniform1f(this.u.uAngle, hand.wristAngle);
      gl.uniform1f(this.u.uRollCos, rollCos);
      gl.uniform1f(this.u.uIsPalmUp, isPalmUp ? 1 : 0);
      gl.uniform1f(this.u.uPressure, hand.pressure);
      gl.uniform1f(this.u.uPressBlend, pressBlend);
      gl.uniform1f(this.u.uGrip, hand.gripAmount);
      gl.uniform1f(this.u.uSpread, hand.fingerSpread);
      gl.uniform1fv(this.u.uFingerCurl, hand.fingerCurls);
      gl.uniform2f(this.u.uSlip, hand.slipX, hand.slipY);
      gl.uniform1f(this.u.uContourWrap, contourWrap);

      // Pass 1: 3D Step-Down Dual Cast Shadow
      gl.uniform1f(this.u.uShadowPass, 1.0);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);

      // Pass 2: Photorealistic Articulated Hand + Micro-Fur Rim Immersion
      gl.uniform1f(this.u.uShadowPass, 0.0);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    }

    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }
}
