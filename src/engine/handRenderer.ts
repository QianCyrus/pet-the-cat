import type { TrackedHand } from '../types';

const GRID_X = 24;
const GRID_Y = 36; // Higher vertical resolution for 2:3 full cashmere-sleeve forearm!

/**
 * V5 Photorealistic 2:3 Full-Arm & Cozy Cashmere-Sleeve Hand Renderer:
 *  - True 2:3 (`576x864`) proportions: top 2/3 is pure real-photographed hand & wrist;
 *    bottom 1/3 is a soft, 3D-lit milk-tea cashmere ribbed knit sweater sleeve!
 *  - Two-bone kink-free Wrist Hinge kinematics: wrist pivots naturally around an anatomical
 *    hinge at `v = 0.56` with constant perpendicular sleeve thickness (ZERO rubber noodle stretch!)
 *  - 3D Arm Elevation Shadow: tight warm contact AO under pressing fingertips, smoothly stepping
 *    down onto the lower cloth AND drifting wider/softer along the rising sweater forearm!
 *  - Micro-fur rim tuft overlap + warm coat-color bounce + subtle 26Hz purr tremor resonance!
 */
const HAND_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aUv; // [0..1] in 2:3 tall sprite space

uniform vec2 uCenter;         // contact point in stage coords [0..1]
uniform vec2 uSize;           // 2:3 quad (width, height) in stage coords
uniform float uAngle;         // hand/wrist yaw in radians
uniform float uForearmAngle;  // damped forearm yaw toward elbow/shoulder
uniform float uRollCos;       // 3D palm-flip foreshortening
uniform float uIsPalmUp;      // 1 = palm-up flip pose
uniform float uPressure;      // 0 = hovering, 1 = pressing into fur
uniform float uGrip;          // 0 = petting, 1 = closed cupped paw/tail grip
uniform float uSpread;        // finger fan spread
uniform float uFingerCurl[5]; // per-finger flex/scritch curl
uniform vec2 uSlip;           // fur-friction fingertip lag
uniform float uContourWrap;   // cat upper-edge contour wrap
uniform float uShadowPass;    // 1 = cast shadow pass
uniform float uAspect;

out vec2 vUv;
out vec2 vStagePos;
out float vFlexShade;
out float vIsFingerPad;
out float vArmElevation;

vec2 rotVec(vec2 v, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

void main() {
  vUv = aUv;

  // In 2:3 tall texture, fingers occupy y in [0.09 .. 0.39], wrist hinge sits at y = 0.56, sweater sleeve is [0.60 .. 1.0]
  float upperHand = smoothstep(0.39, 0.09, aUv.y);
  float avgCurl = (uFingerCurl[1] + uFingerCurl[2] + uFingerCurl[3]) * 0.333 + uContourWrap * 0.28;
  float flexCompress = avgCurl * 0.08 * (1.0 - uGrip) * upperHand;
  float spreadScale = 1.0 + (uSpread - 0.46) * 0.13 * (1.0 - uGrip) * upperHand;

  vec2 p = aUv;
  p.y = mix(p.y, 0.38 + (p.y - 0.38) * (1.0 - flexCompress), upperHand);
  p.x = 0.48 + (p.x - 0.48) * spreadScale;

  // Anchors mapped to 2:3 texture space (2/3 of 1:1 Y)
  vec2 petAnchor = uIsPalmUp < 0.5 ? vec2(0.44, 0.20) : vec2(0.48, 0.24);
  vec2 gripAnchor = vec2(0.41, 0.26);
  vec2 anchor = mix(petAnchor, gripAnchor, uGrip);

  float depthScale = mix(1.045, 0.965, uPressure);

  // Anatomical wrist hinge center in 2:3 UV space
  vec2 wristUv = uIsPalmUp < 0.5 ? vec2(0.58, 0.56) : vec2(0.51, 0.56);

  // Transform hand portion (above wrist) around contact anchor by uAngle
  vec2 handLocal = (p - anchor) * vec2(uRollCos, 1.0) * depthScale;
  vec2 handPhys = vec2(handLocal.x * uSize.x * uAspect, handLocal.y * uSize.y);
  vec2 handRot = rotVec(handPhys, uAngle);
  vec2 posHand = uCenter + vec2(handRot.x / uAspect, handRot.y);

  // Transform wrist hinge point to stage physical coords so forearm pivots around it with ZERO kink & ZERO width pinch!
  vec2 wristLocal = (wristUv - anchor) * vec2(uRollCos, 1.0) * depthScale;
  vec2 wristPhys = rotVec(vec2(wristLocal.x * uSize.x * uAspect, wristLocal.y * uSize.y), uAngle);

  // Below wrist hinge (aUv.y > 0.52), smoothly bend bone orientation from uAngle -> uForearmAngle!
  float armT = smoothstep(0.50, 0.72, aUv.y);
  float sleeveEndT = smoothstep(0.62, 1.0, aUv.y);

  vec2 fromWristUv = (p - wristUv) * depthScale;
  // If reaching very high up on a tall portrait phone screen, gently lengthen ONLY along the longitudinal sleeve axis
  // (ribbed knit stretches naturally along its ribs without thinning across!)
  float estBottomY = uCenter.y + (wristPhys.y + 0.44 * uSize.y * cos(uForearmAngle));
  float extraReach = max(0.0, 1.04 - estBottomY);
  fromWristUv.y += sleeveEndT * extraReach / max(uSize.y, 0.2);

  vec2 armDeltaPhys = rotVec(vec2(fromWristUv.x * uSize.x * uAspect, fromWristUv.y * uSize.y), uForearmAngle);
  vec2 posArm = uCenter + vec2((wristPhys.x + armDeltaPhys.x) / uAspect, wristPhys.y + armDeltaPhys.y);

  vec2 finalStage = mix(posHand, posArm, armT);

  // Biomechanical fur-friction slip lag on distal fingers
  float fingerPadMask = smoothstep(0.34, 0.10, aUv.y);
  finalStage += uSlip * fingerPadMask * (1.0 - uGrip * 0.6);

  // Forearm rises gently in 3D from wrist (0) toward elbow (1), casting a progressively further & softer 3D shadow!
  float armElev = smoothstep(0.48, 1.0, aUv.y);
  if (uShadowPass > 0.5) {
    float hoverH = (1.0 - uPressure * 0.84) + armElev * 0.85;
    finalStage.x += (0.004 + 0.020 * hoverH) / uAspect;
    finalStage.y += 0.006 + 0.028 * hoverH;
  }

  vStagePos = finalStage;
  vFlexShade = clamp((avgCurl * 0.15 + uContourWrap * 0.15) * upperHand, 0.0, 0.28);
  vIsFingerPad = fingerPadMask;
  vArmElevation = armElev;

  gl_Position = vec4(finalStage.x * 2.0 - 1.0, 1.0 - finalStage.y * 2.0, 0.0, 1.0);
}
`;

const HAND_FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
in vec2 vStagePos;
in float vFlexShade;
in float vIsFingerPad;
in float vArmElevation;

uniform sampler2D uTexPet;
uniform sampler2D uTexPress;
uniform sampler2D uTexGrip;
uniform sampler2D uTexFlip;
uniform sampler2D uFibreMap;
uniform sampler2D uCatTex;

uniform float uHasPress;
uniform float uHasGrip;
uniform float uIsPalmUp;
uniform float uPressBlend;
uniform float uGrip;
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

vec4 blendStraight(vec4 a, vec4 b, float t) {
  float outA = mix(a.a, b.a, t);
  if (outA < 1e-4) return vec4(0.0);
  vec3 pm = mix(a.rgb * a.a, b.rgb * b.a, t);
  return vec4(pm / outA, outA);
}

vec4 sampleHandLod0(sampler2D tex, vec2 uv) {
  if (uv.y < 0.004 || uv.y > 0.999 || uv.x < 0.004 || uv.x > 0.996) return vec4(0.0);
  return textureLod(tex, uv, 0.0);
}

vec4 sampleBlendedHand(vec2 uv) {
  float borderMask = smoothstep(0.005, 0.03, uv.x) * smoothstep(0.995, 0.97, uv.x) * smoothstep(0.005, 0.03, uv.y);
  if (uIsPalmUp > 0.5) {
    return sampleHandLod0(uTexFlip, uv) * borderMask;
  }

  // Bidirectional fingertip UV correspondence (pet y_min=0.094, press y_min=0.163, grip y_min=0.186, knuckle pivot=0.37)
  // Aligns fingertips 1-to-1 across EVERY intermediate blend value + premultiplied-safe RGB mixing (zero grey ghosting!)
  float fingerZone = smoothstep(0.38, 0.08, uv.y);
  float p = (uHasPress > 0.5) ? smoothstep(0.03, 0.97, uPressBlend) : 0.0;
  float g = (uHasGrip > 0.5) ? smoothstep(0.03, 0.97, uGrip) : 0.0;

  // Target fingertip span from pivot y=0.37: pet=0.276, press=0.207, grip=0.184
  float baseSpan = mix(0.276, 0.207, p);
  float targetSpan = mix(baseSpan, 0.184, g);

  vec2 uvPet = uv;
  uvPet.y = mix(uv.y, 0.37 + (uv.y - 0.37) * (0.276 / targetSpan), fingerZone);
  vec4 cBase = sampleHandLod0(uTexPet, uvPet);

  if (p > 0.01) {
    vec2 uvPress = uv;
    uvPress.y = mix(uv.y, 0.37 + (uv.y - 0.37) * (0.207 / targetSpan), fingerZone);
    vec4 cPress = sampleHandLod0(uTexPress, uvPress);
    cBase = blendStraight(cBase, cPress, p);
  }
  if (g > 0.01) {
    vec2 uvGrip = uv;
    uvGrip.y = mix(uv.y, 0.37 + (uv.y - 0.37) * (0.184 / targetSpan), fingerZone);
    vec4 cGrip = sampleHandLod0(uTexGrip, uvGrip);
    cBase = blendStraight(cBase, cGrip, g);
  }
  return cBase * borderMask;
}

void main() {
  vec2 catUv = clamp(stageToCatUv(vStagePos), vec2(0.002), vec2(0.998));
  vec4 catFibre = texture(uFibreMap, catUv);
  float catPile = catFibre.a;

  if (uShadowPass > 0.5) {
    // 3D Elevation + Cat-Dome Shadow: tight & crisp under fingertips on cat, progressively softer along rising sweater arm!
    float contactTightness = uPressure * (0.35 + 0.65 * catPile) * (1.0 - vArmElevation * 0.75);
    float blur = mix(0.026, 0.005, contactTightness);
    float a = 0.0;
    a += sampleBlendedHand(vUv).a * 0.24;
    a += sampleBlendedHand(vUv + vec2( blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv - vec2( blur,  0.0)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( 0.0,  blur * 0.67)).a * 0.11;
    a += sampleBlendedHand(vUv - vec2( 0.0,  blur * 0.67)).a * 0.11;
    a += sampleBlendedHand(vUv + vec2( blur,  blur * 0.67) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur,  blur * 0.67) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2( blur, -blur * 0.67) * 0.72).a * 0.08;
    a += sampleBlendedHand(vUv + vec2(-blur, -blur * 0.67) * 0.72).a * 0.08;

    float strengthOnCat = mix(0.18, 0.40, uPressure) * (1.0 - vArmElevation * 0.42);
    float strengthOnCloth = mix(0.11, 0.18, uPressure) * (1.0 - vArmElevation * 0.25);
    float shadowAlpha = a * mix(strengthOnCloth, strengthOnCat, catPile);
    if (shadowAlpha < 0.004) discard;

    vec3 shadowCol = mix(vec3(0.24, 0.18, 0.14), vec3(0.15, 0.09, 0.05), catPile);
    fragColor = vec4(shadowCol, shadowAlpha);
    return;
  }

  vec4 tex = sampleBlendedHand(vUv);
  if (tex.a < 0.015) discard;

  vec3 col = tex.rgb;
  float alpha = tex.a;

  col *= (1.0 - vFlexShade * 0.52);

  // Fur-to-skin optical contact immersion (subsurface fur bounce + outer fingertip cushion fur wisps)
  vec3 furUnder = texture(uCatTex, catUv).rgb;
  float contactSink = uPressure * catPile * vIsFingerPad;
  float rimFactor = smoothstep(0.98, 0.35, alpha);
  col = mix(col, col * (0.64 + 0.46 * furUnder), contactSink * (0.16 + 0.30 * rimFactor));
  col *= (1.0 - contactSink * rimFactor * 0.13);

  if (contactSink > 0.18 && alpha < 0.92) {
    vec2 lockDir = normalize((catFibre.gb * 2.0 - 1.0) + vec2(1e-4));
    vec2 perp = vec2(-lockDir.y, lockDir.x);
    vec2 furCoord = vec2(
      dot(vStagePos * vec2(uAspect, 1.0), lockDir) * 95.0,
      dot(vStagePos * vec2(uAspect, 1.0), perp) * 420.0
    );
    float wisps = vnoise(furCoord) * 0.65 + vnoise(furCoord * 2.1 + 7.3) * 0.35;
    float tuftMask = smoothstep(0.36, 0.82, wisps) * contactSink * smoothstep(0.92, 0.15, alpha);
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
      'uHasPress', 'uHasGrip', 'uCenter', 'uSize', 'uAngle', 'uForearmAngle', 'uRollCos',
      'uIsPalmUp', 'uPressure', 'uPressBlend', 'uGrip', 'uSpread', 'uFingerCurl',
      'uSlip', 'uContourWrap', 'uShadowPass', 'uAspect', 'uTexAspect',
      'uSizeScale', 'uChonkScale', 'uMobileZoom', 'uCenterU',
    ]) {
      this.u[name] = gl.getUniformLocation(p, name);
    }

    const verts: number[] = [];
    for (let j = 0; j <= GRID_Y; j++) {
      for (let i = 0; i <= GRID_X; i++) {
        verts.push(i / GRID_X, j / GRID_Y);
      }
    }
    const indices: number[] = [];
    const stride = GRID_X + 1;
    for (let j = 0; j < GRID_Y; j++) {
      for (let i = 0; i < GRID_X; i++) {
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
    purrLevel = 0,
    breathPhase = 0,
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

      // 2:3 tall hand+sleeve asset: hand width matches 1:1 baseH, height is 1.5x taller!
      const baseHandSpan = stageAspect < 1.0 ? 0.43 : 0.58;
      const handW = baseHandSpan / Math.max(stageAspect, 0.55);
      const handH = baseHandSpan * 1.5;

      // Damped natural forearm angle anchored gently toward user's right elbow/shoulder!
      const forearmAngle = hand.wristAngle * 0.36 + (hand.x - 0.58) * 0.22;

      const contourWrap = hand.pressure * Math.max(0, Math.min(1, (0.48 - hand.y) * 4.5));
      const scritchPulse = 0.5 + 0.5 * Math.sin(timeSec * 22.0);
      const pressBlend =
        hand.scritchEnergy > 0.32
          ? Math.min(1, (hand.scritchEnergy - 0.32) * 1.6 * (0.45 + 0.55 * scritchPulse))
          : 0;

      // Tactile 26Hz purr micro-tremor transferred into your resting hand when the cat is purring!
      const restingOnCat = hand.pressure > 0.35 && hand.speed < 0.32 ? 1.0 : 0.0;
      const breathEnv = 0.55 + 0.45 * Math.sin(breathPhase);
      const tremorAmp = restingOnCat * Math.max(0, purrLevel - 0.32) * breathEnv * 0.00095;
      const tremorX = Math.sin(timeSec * 164.0) * tremorAmp;
      const tremorY = Math.cos(timeSec * 164.0 * 1.03) * tremorAmp;

      gl.uniform2f(this.u.uCenter, hand.x + tremorX, hand.y + tremorY);
      gl.uniform2f(this.u.uSize, handW, handH);
      gl.uniform1f(this.u.uAngle, hand.wristAngle);
      gl.uniform1f(this.u.uForearmAngle, forearmAngle);
      gl.uniform1f(this.u.uRollCos, rollCos);
      gl.uniform1f(this.u.uIsPalmUp, isPalmUp ? 1 : 0);
      gl.uniform1f(this.u.uPressure, hand.pressure);
      gl.uniform1f(this.u.uPressBlend, pressBlend);
      gl.uniform1f(this.u.uGrip, hand.gripAmount);
      gl.uniform1f(this.u.uSpread, hand.fingerSpread);
      gl.uniform1fv(this.u.uFingerCurl, hand.fingerCurls);
      gl.uniform2f(this.u.uSlip, hand.slipX, hand.slipY);
      gl.uniform1f(this.u.uContourWrap, contourWrap);

      gl.uniform1f(this.u.uShadowPass, 1.0);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);

      gl.uniform1f(this.u.uShadowPass, 0.0);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    }

    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }
}
