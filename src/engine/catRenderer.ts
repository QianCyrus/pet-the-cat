import type { CatCoatConfig, CatPose, CatStateSnapshot, TrackedHand } from '../types';
import { analyseCatPhoto, type AnalysedCoatData } from './furAnalyser';
import { FurPhysicsGrid } from './furPhysics';
import { GuardHairPass } from './guardHairPass';
import { PhotorealisticHandRenderer } from './handRenderer';

const FULLSCREEN_VERT = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

/**
 * V2 Photorealistic Photo-Driven Fur, Hair-Lock Parting, Nap-Reversal Velvet Optics
 * & BareSkin Loose-Hide Wave Fragment Shader!
 */
const CAT_PHOTO_V2_FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexBack;
uniform sampler2D uTexBelly;
uniform sampler2D uTexBellyBliss;
uniform sampler2D uTexBellyTrap;
uniform sampler2D uFibreBack;
uniform sampler2D uFibreBelly;
uniform sampler2D uFurState;   // 84x52 physical fur grid: R=height(0.25=rest), G=partX, B=partY, A=press
uniform sampler2D uSkinState;  // 84x52 BareSkin loose-hide grid: R=slideX, G=slideY, B=foldLight, A=sleek

uniform float uHasBlissTex;
uniform float uHasTrapTex;
uniform float uHasFibreBack;
uniform float uHasFibreBelly;

uniform vec2 uResolution;
uniform float uAspect;
uniform vec2 uBackTexAspect;
uniform float uPhotoMode; // 0 = studio_photo, 1 = real_photo
uniform float uTime;
uniform float uDarkTheme;

uniform float uFlip;
uniform float uBliss;
uniform float uPurr;
uniform float uBellyTrap;
uniform float uKnead;
uniform float uChinEcstasy;
uniform float uRumpLift;
uniform float uNoseSquish;
uniform float uHeadTilt;
uniform float uHeadLift;
uniform float uEarFlat;
uniform vec2 uEarTwitch;
uniform vec2 uTailStretch;
uniform vec4 uPawFront; // (dx0, dy0, dx1, dy1) for front paws
uniform vec4 uPawHind;  // (dx2, dy2, dx3, dy3) for hind paws
uniform float uBreathPhase;
uniform float uBlinkPulse;
uniform vec2 uGazePhoto; // hand/gaze target in photo UV space
uniform float uSizeScale;
uniform float uChonkScale;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 rotAround(vec2 p, vec2 c, float ang) {
  vec2 d = p - c;
  float cs = cos(ang), sn = sin(ang);
  return c + vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y);
}

vec2 mapStageToPhoto(vec2 st, float texAspect, float photoMode, float isBellySide) {
  float sc = max(0.72, uSizeScale);
  float sy = sc * (1.0 + (uChonkScale - 1.0) * 0.45);
  // Generous cozy close-up zoom on mobile portrait screens so the cat feels big & huggable!
  float mobileZoom = mix(1.16, 1.0, smoothstep(0.55, 1.12, uAspect));
  float centerU = mix(0.53, 0.50, smoothstep(0.55, 1.12, uAspect));
  vec2 c = vec2((st.x - 0.5) / (sc * mobileZoom), (st.y - 0.5) / (sy * mobileZoom));

  if (photoMode < 0.5) {
    c.y *= (texAspect / uAspect);
    return c + vec2(centerU, 0.5);
  } else {
    vec2 focus = isBellySide > 0.5 ? vec2(0.45, 0.48) : vec2(0.62, 0.44);
    if (uAspect >= texAspect) {
      c.y *= (texAspect / uAspect);
    } else {
      c.x *= (uAspect / texAspect);
    }
    return c + focus;
  }
}

vec3 sampleStudioExtended(sampler2D tex, vec2 uv) {
  // Wide invisible vertical feather inside pure empty linen margins [0..0.16] & [0.84..1.0] (cat lives in [0.24..0.76])
  float fy = smoothstep(-0.01, 0.16, uv.y) * smoothstep(1.01, 0.84, uv.y);
  float fx = smoothstep(-0.01, 0.05, uv.x) * smoothstep(1.01, 0.95, uv.x);
  float feather = fx * fy;

  vec3 imgCol = texture(tex, clamp(uv, vec2(0.003), vec2(0.997))).rgb;
  if (feather > 0.996) return imgCol;

  // 6-point quadratic edge-matched linen lighting (100% seamless infinite cloth on tall iPhone screens!)
  vec3 tL = texture(tex, vec2(0.06, 0.04)).rgb;
  vec3 tM = texture(tex, vec2(0.50, 0.04)).rgb;
  vec3 tR = texture(tex, vec2(0.94, 0.04)).rgb;
  vec3 bL = texture(tex, vec2(0.06, 0.96)).rgb;
  vec3 bM = texture(tex, vec2(0.50, 0.96)).rgb;
  vec3 bR = texture(tex, vec2(0.94, 0.96)).rgb;

  vec2 g = clamp(uv, vec2(0.0), vec2(1.0));
  float ix = g.x;
  vec3 topRow = (1.0 - ix) * (1.0 - ix) * tL + 2.0 * (1.0 - ix) * ix * tM + ix * ix * tR;
  vec3 botRow = (1.0 - ix) * (1.0 - ix) * bL + 2.0 * (1.0 - ix) * ix * bM + ix * ix * bR;
  vec3 baseLinen = mix(topRow, botRow, g.y);

  // Subtle isotropic woven linen texture matching studio cloth
  float wx = sin(uv.x * 780.0) * 0.5 + 0.5;
  float wy = sin(uv.y * 780.0) * 0.5 + 0.5;
  float micro = (vnoise(uv * 118.0) - 0.5) * 0.018 + (wx * 0.5 + wy * 0.5 - 0.5) * 0.0065;
  float macro = (vnoise(uv * vec2(5.5, 4.5)) - 0.5) * 0.022;
  return mix(baseLinen + vec3(micro + macro), imgCol, feather);
}

vec2 warpAnatomicalBack(vec2 uv) {
  vec2 p = uv;
  // Breathing + subtle purr micro-vibration
  float breath = sin(uBreathPhase) * (0.015 + 0.010 * uBliss) + sin(uTime * 165.0) * uPurr * 0.0010;
  vec2 dTorso = p - vec2(0.51, 0.52);
  p -= dTorso * breath * exp(-dot(dTorso / vec2(0.24, 0.20), dTorso / vec2(0.24, 0.20)));

  // Rump bongo-pat elevator butt + subtle rump pull when tail is tugged!
  vec2 dRump = p - vec2(0.61, 0.50);
  float wRump = exp(-dot(dRump / vec2(0.16, 0.18), dRump / vec2(0.16, 0.18)));
  p.y += (uRumpLift * 0.055 - uTailStretch.y * 0.12) * wRump;
  p.x -= uTailStretch.x * 0.16 * wRump;
  p -= dRump * (uRumpLift * 0.08 * wRump);

  // Grab-able tucked front white loaf paw at (0.325, 0.605)!
  float wLoafPaw = exp(-dot((p - vec2(0.325, 0.605)) / vec2(0.075, 0.085), (p - vec2(0.325, 0.605)) / vec2(0.075, 0.085)));
  p -= uPawFront.xy * wLoafPaw;

  // Head tilt & ear twitches
  vec2 headC = vec2(0.25, 0.48);
  float wHead = exp(-dot((p - headC) / vec2(0.14, 0.18), (p - headC) / vec2(0.14, 0.18)));
  p = mix(p, rotAround(p, headC, -uHeadTilt * 0.16), wHead);
  p.x -= uHeadLift * 0.011 * wHead;

  float wEarL = exp(-dot((p - vec2(0.265, 0.365)) / vec2(0.06, 0.07), (p - vec2(0.265, 0.365)) / vec2(0.06, 0.07)));
  float wEarR = exp(-dot((p - vec2(0.275, 0.575)) / vec2(0.06, 0.07), (p - vec2(0.275, 0.575)) / vec2(0.06, 0.07)));
  p += vec2(-(uEarFlat * 0.022 + uEarTwitch.x * 0.022), uEarFlat * 0.015) * wEarL;
  p += vec2(-(uEarFlat * 0.022 + uEarTwitch.y * 0.022), -uEarFlat * 0.015) * wEarR;

  // Tail swish + elastic pinch-pull stretch!
  float tailT = smoothstep(0.69, 0.93, p.x);
  float wTail = tailT * exp(-pow((p.y - 0.51) / 0.19, 2.0));
  float swish = sin(uTime * mix(1.65, 0.92, uBliss) - tailT * 2.1) * (0.026 + 0.032 * uRumpLift);
  p.x -= uTailStretch.x * 0.55 * wTail;
  p.y -= (swish + uTailStretch.y * 0.58 - uRumpLift * 0.04) * wTail;
  return p;
}

vec2 warpAnatomicalBelly(vec2 uv) {
  vec2 p = uv;
  float breath = sin(uBreathPhase) * (0.019 + 0.011 * uBliss) + sin(uTime * 165.0) * uPurr * 0.0012;
  vec2 dBelly = p - vec2(0.49, 0.52);
  p -= dBelly * breath * exp(-dot(dBelly / vec2(0.23, 0.22), dBelly / vec2(0.23, 0.22)));

  vec2 headC = vec2(0.235, 0.49);
  float wHead = exp(-dot((p - headC) / vec2(0.145, 0.185), (p - headC) / vec2(0.145, 0.185)));
  p = mix(p, rotAround(p, headC, -uHeadTilt * 0.20), wHead);
  p.x -= (uChinEcstasy * 0.015 + uHeadLift * 0.012) * wHead;

  // Living Real-Photo Eye Gaze Tracking: subtly shift iris/pupils toward your hand!
  if (uBellyTrap < 0.05) {
    vec2 eye1 = vec2(0.232, 0.458);
    vec2 eye2 = vec2(0.206, 0.542);
    float wE1 = smoothstep(0.022, 0.005, length(p - eye1));
    float wE2 = smoothstep(0.022, 0.005, length(p - eye2));
    float wIris = max(wE1, wE2);
    if (wIris > 0.005) {
      vec2 gazeDir = clamp((uGazePhoto - vec2(0.23, 0.50)) * 0.022, vec2(-0.0046), vec2(0.0046));
      p -= gazeDir * wIris;
    }
  }

  // Boopable pink nose squish
  vec2 dNose = p - vec2(0.246, 0.524);
  p += dNose * (uNoseSquish * 0.24 * exp(-dot(dNose / 0.048, dNose / 0.048)));

  // Kneading ("踩奶") & Bunny-Kick ("抱手踹脚") limb warps!
  float trapAmt = smoothstep(0.0, 0.35, uBellyTrap);
  float kneadL = sin(uTime * 4.5) * uKnead * 0.019;
  float kneadR = sin(uTime * 4.5 + 3.14159) * uKnead * 0.019;
  float kickL = sin(uTime * 22.0) * trapAmt * 0.045;
  float kickR = sin(uTime * 22.0 + 3.14159) * trapAmt * 0.045;

  float wFL = exp(-dot((p - vec2(0.386, 0.442)) / vec2(0.088, 0.105), (p - vec2(0.386, 0.442)) / vec2(0.088, 0.105)));
  float wFR = exp(-dot((p - vec2(0.376, 0.618)) / vec2(0.088, 0.105), (p - vec2(0.376, 0.618)) / vec2(0.088, 0.105)));
  p += (vec2(kneadL * 0.6 - trapAmt * 0.020,  kneadL - trapAmt * 0.036) - uPawFront.xy) * wFL;
  p += (vec2(kneadR * 0.6 - trapAmt * 0.020, -kneadR + trapAmt * 0.036) - uPawFront.zw) * wFR;

  float wHL = exp(-dot((p - vec2(0.668, 0.388)) / vec2(0.098, 0.115), (p - vec2(0.668, 0.388)) / vec2(0.098, 0.115)));
  float wHR = exp(-dot((p - vec2(0.678, 0.686)) / vec2(0.098, 0.115), (p - vec2(0.678, 0.686)) / vec2(0.098, 0.115)));
  p += (vec2(kickL, -abs(kickL) * 0.55) - uPawHind.xy) * wHL;
  p += (vec2(kickR,  abs(kickR) * 0.55) - uPawHind.zw) * wHR;

  // Subtle hip follow-through when pulling tail or hind feet!
  vec2 dHip = p - vec2(0.63, 0.52);
  float wHip = exp(-dot(dHip / vec2(0.15, 0.18), dHip / vec2(0.15, 0.18)));
  p -= (uTailStretch * 0.16 + (uPawHind.xy + uPawHind.zw) * 0.18) * wHip;

  float tailT = smoothstep(0.71, 0.94, p.x);
  float wTail = tailT * exp(-pow((p.y - 0.52) / 0.20, 2.0));
  float swish = sin(uTime * (trapAmt > 0.1 ? 6.4 : 1.15) - tailT * 2.0) * (0.026 + 0.034 * trapAmt);
  p.x -= uTailStretch.x * 0.52 * wTail;
  p.y -= (swish + uTailStretch.y * 0.55) * wTail;
  return p;
}

vec2 warpRealPhoto(vec2 uv, float isBelly) {
  vec2 p = uv;
  if (isBelly > 0.5) {
    float breath = sin(uBreathPhase) * (0.021 + 0.011 * uBliss) + sin(uTime * 165.0) * uPurr * 0.0013;
    vec2 dB = p - vec2(0.38, 0.63);
    p -= dB * breath * exp(-dot(dB / vec2(0.16, 0.22), dB / vec2(0.16, 0.22)));
    vec2 hC = vec2(0.52, 0.40);
    float wH = exp(-dot((p - hC) / vec2(0.14, 0.17), (p - hC) / vec2(0.14, 0.17)));
    p = mix(p, rotAround(p, hC, uHeadTilt * 0.18), wH);
    vec2 dN = p - vec2(0.515, 0.370);
    p += dN * (uNoseSquish * 0.25 * exp(-dot(dN / 0.055, dN / 0.055)));
    float trapAmt = smoothstep(0.0, 0.35, uBellyTrap);
    float k1 = sin(uTime * 4.6) * uKnead * 0.022 + sin(uTime * 22.0) * trapAmt * 0.048;
    float k2 = sin(uTime * 4.6 + 3.14) * uKnead * 0.022 + sin(uTime * 22.0 + 3.14) * trapAmt * 0.048;
    p += vec2(k1, k1 * 0.45) * exp(-dot((p - vec2(0.28, 0.28)) / vec2(0.10, 0.09), (p - vec2(0.28, 0.28)) / vec2(0.10, 0.09)));
    p += vec2(k2, -k2 * 0.45) * exp(-dot((p - vec2(0.25, 0.42)) / vec2(0.10, 0.09), (p - vec2(0.25, 0.42)) / vec2(0.10, 0.09)));
  } else {
    float breath = sin(uBreathPhase) * 0.015;
    vec2 hC = vec2(0.65, 0.35);
    float wH = exp(-dot((p - hC) / vec2(0.28, 0.28), (p - hC) / vec2(0.28, 0.28)));
    p -= (p - hC) * breath * wH;
    p = mix(p, rotAround(p, hC, uHeadTilt * 0.15), wH);
    vec2 dN = p - vec2(0.595, 0.375);
    p += dN * (uNoseSquish * 0.26 * exp(-dot(dN / 0.072, dN / 0.072)));
  }
  return p;
}

/**
 * Evaluates true photorealistic fur optics for a given photo side:
 *  - Shifts INDIVIDUAL real photographic hair locks along their extracted lock vector!
 *  - Separates parting crevices between fingertips, exposing warm fluffy undercoat roots!
 *  - Applies real cat-coat nap-reversal velvet shading (sleek glossy with-grain vs bright fluffy ruffled against-grain)!
 *  - Applies BareSkin elastic hide-rolling wave & ridge lighting!
 */
vec3 shadeRealFur(
  sampler2D tex,
  sampler2D fibreTex,
  float hasFibre,
  vec2 uvBase,
  float isStudio,
  float isBelly,
  out float outPile
) {
  vec2 uvClamp = clamp(uvBase, vec2(0.002), vec2(0.998));

  // Sample real image-extracted Hair-Lock & Fibre Map!
  vec4 fibre = hasFibre > 0.5 ? texture(fibreTex, uvClamp) : vec4(0.5, 0.5, 0.5, 0.8);
  float crest = fibre.r * 2.0 - 1.0;        // +1 bright lock ridge, -1 deep furrow between hairs
  vec2 lockVec = fibre.gb * 2.0 - 1.0;      // real tuft travel & splay vector
  float pile = fibre.a;                     // 0 on beige linen cloth, 0.4..1.0 on real cat fur!
  outPile = pile;

  // Sample 84x52 physical fur-pile & loose-skin wave simulation!
  vec4 fur = texture(uFurState, uvClamp);
  vec4 skin = texture(uSkinState, uvClamp);

  float lift = max(0.0, (fur.r - 0.25) / 0.75);  // underdamped spring-lifted pile [0..1]
  float sleek = max(0.0, (0.25 - fur.r) / 0.25); // with-grain sleek combed alignment [0..1]
  vec2 partVec = fur.gb * 2.0 - 1.0;             // per-fingertip lateral parting splay
  float press = fur.a;                           // plush fingertip depression

  vec2 skinSlide = (skin.rg - 0.5) / 16.0;
  float skinFoldLight = (skin.b - 0.5) / 1.6;

  // 1. TRUE 3-LAYER REAL-PHOTO SHELL PARALLAX FUR PARTING (zero Liquify blur, zero fake lines!)
  // Layer 0: Deep roots & warm fluffy undercoat exposed inside parted gaps
  // Layer 1: Mid-shaft hair clumps parting sideways around each fingertip
  // Layer 2: Lifted photographic hair-lock crests shifting over shadowed roots beneath!
  float bellyFluff = isBelly > 0.5 ? 1.38 : 1.08;
  vec2 lockOffset = lockVec * vec2(0.025, 0.042) * lift * pile * bellyFluff;
  vec2 partOffset = partVec * vec2(0.017, 0.028) * (0.28 + 0.72 * lift) * pile * bellyFluff;
  vec2 baseUv = uvBase - skinSlide * pile;

  vec2 rootUv = baseUv - partOffset * 0.20;
  vec2 midUv  = baseUv - partOffset * 0.62 + lockOffset * 0.52;
  vec2 tipUv  = baseUv - partOffset * 1.05 + lockOffset * 1.05;

  vec3 rootCol = isStudio > 0.5
    ? sampleStudioExtended(tex, rootUv)
    : texture(tex, clamp(rootUv, vec2(0.002), vec2(0.998))).rgb;

  vec3 midCol = isStudio > 0.5
    ? sampleStudioExtended(tex, midUv)
    : texture(tex, clamp(midUv, vec2(0.002), vec2(0.998))).rgb;

  vec3 tipCol = isStudio > 0.5
    ? sampleStudioExtended(tex, tipUv)
    : texture(tex, clamp(tipUv, vec2(0.002), vec2(0.998))).rgb;

  // Sample photographic hair-lock crests at mid & tip layers so ONLY real hair locks lift over roots!
  float midCrest = hasFibre > 0.5 ? (texture(fibreTex, clamp(midUv, vec2(0.002), vec2(0.998))).r * 2.0 - 1.0) : crest;
  float tipCrest = hasFibre > 0.5 ? (texture(fibreTex, clamp(tipUv, vec2(0.002), vec2(0.998))).r * 2.0 - 1.0) : crest;

  // Blend pixel-locked blissful/playful expressions + autonomous living slow-blinks!
  if (isStudio > 0.5 && isBelly > 0.5) {
    if (uHasBlissTex > 0.5) {
      float blissBlend = smoothstep(0.42, 0.84, uBliss) * (1.0 - smoothstep(0.0, 0.28, uBellyTrap));
      blissBlend = max(blissBlend, uChinEcstasy * 0.92);
      // Local eye-region mask for autonomous natural slow blinks even when resting!
      float eyeSocket1 = smoothstep(0.048, 0.018, length(uvBase - vec2(0.232, 0.458)));
      float eyeSocket2 = smoothstep(0.048, 0.018, length(uvBase - vec2(0.206, 0.542)));
      float localBlink = uBlinkPulse * max(eyeSocket1, eyeSocket2) * (1.0 - smoothstep(0.0, 0.25, uBellyTrap));
      float totalClosed = max(blissBlend, localBlink);
      if (totalClosed > 0.01) {
        vec3 bCol = sampleStudioExtended(uTexBellyBliss, midUv);
        rootCol = mix(rootCol, bCol, totalClosed);
        midCol = mix(midCol, bCol, totalClosed);
        tipCol = mix(tipCol, bCol, totalClosed);
      }
    }
    if (uHasTrapTex > 0.5 && uBellyTrap > 0.02) {
      float tAmt = smoothstep(0.0, 0.30, uBellyTrap);
      vec3 tCol = sampleStudioExtended(uTexBellyTrap, midUv);
      rootCol = mix(rootCol, tCol, tAmt);
      midCol = mix(midCol, tCol, tAmt);
      tipCol = mix(tipCol, tCol, tAmt);
    }
  }

  if (pile < 0.01) return midCol;

  float activity = clamp(lift * 1.15 + length(partVec) * 0.52, 0.0, 1.0) * pile;

  // Deep parted furrow shadow + warm plush undercoat base
  // On bright white belly fur (luma > 0.62), subsurface light scatters warm cream-champagne & rosy skin warmth (never cool ash-grey!)
  float valley = smoothstep(0.18, -0.78, crest);
  float baseLuma = dot(rootCol, vec3(0.299, 0.587, 0.114));
  float whiteFurMask = smoothstep(0.62, 0.88, baseLuma);
  vec3 undercoat = min(vec3(1.0), rootCol * 1.12 + vec3(0.04, 0.032, 0.024));
  vec3 bellySkinWarmth = mix(undercoat, vec3(0.97, 0.88, 0.84), isBelly * whiteFurMask * smoothstep(0.22, 0.85, lift) * 0.42);
  vec3 valleyShade = mix(
    vec3(1.0 - activity * (0.15 + 0.26 * valley)),
    vec3(1.0) - activity * (0.09 + 0.21 * valley) * vec3(0.62, 0.84, 1.06),
    whiteFurMask
  );
  vec3 deepBase = mix(rootCol, bellySkinWarmth, activity * 0.44) * valleyShade;

  // Composite Layer 1 (mid locks) over deep roots using photographic strand mask
  float midCover = mix(1.0, smoothstep(-0.48, 0.32, midCrest), activity * 0.88);
  vec3 col = mix(deepBase, midCol * (1.0 + activity * 0.05), midCover);

  // Composite Layer 2 (sunlit lifted hair tips!) over Layer 1 — real 3D fluffy separation!
  float tipCover = smoothstep(-0.08, 0.68, tipCrest) * activity * 0.84;
  vec3 sunlitTip = tipCol * (1.06 + 0.14 * lift) + vec3(0.045, 0.040, 0.032) * lift;
  col = mix(col, sunlitTip, tipCover);

  // 2. TRUE CAT-FUR NAP-REVERSAL VELVET OPTICS (顺毛丝滑光泽 vs 逆毛蓬松提亮!)
  float againstNapBright = lift * pile * (0.065 + 0.085 * max(tipCrest, 0.0));
  col += (col * 0.45 + vec3(0.09, 0.082, 0.072)) * againstNapBright;

  // With-grain sleek petting flattens hairs into a rich, smooth satin sheen!
  float withNapSleek = sleek * pile;
  col *= (1.0 - withNapSleek * 0.06 * (1.0 - max(crest, 0.0) * 0.85));
  col += vec3(0.075, 0.068, 0.058) * withNapSleek * smoothstep(0.08, 0.85, crest);

  // 3. BARESKIN LOOSE-HIDE ROLLING RIDGE LIGHTING!
  col *= (1.0 + skinFoldLight * pile * 0.72);

  // 4. PLUSH FUR CUSHION INDENTATION & SOFT PILLOW BULGE AROUND FINGERS!
  // Sample spatial pressure gradient so fur directly under fingers depresses & shades deeper,
  // while the surrounding 5mm fur rim puffs UP and catches top-left daylight!
  float pR = texture(uFurState, clamp(uvClamp + vec2(0.012, 0.0), 0.0, 1.0)).a;
  float pL = texture(uFurState, clamp(uvClamp - vec2(0.012, 0.0), 0.0, 1.0)).a;
  float pD = texture(uFurState, clamp(uvClamp + vec2(0.0, 0.018), 0.0, 1.0)).a;
  float pU = texture(uFurState, clamp(uvClamp - vec2(0.0, 0.018), 0.0, 1.0)).a;
  vec2 pGrad = vec2(pR - pL, pD - pU);
  // Top-left light hits the puffed-up fur cushion slope facing (-0.6, -0.8)!
  float cushionSlope = max(-0.22, dot(pGrad, vec2(0.62, 0.78)));
  float cushionRing = clamp((0.25 * (pR + pL + pD + pU) - press * 0.85) * 2.4, 0.0, 1.0);
  vec3 pressTint = mix(vec3(0.16), vec3(0.08, 0.12, 0.16), whiteFurMask);
  col *= (vec3(1.0) - press * pile * pressTint + vec3(cushionSlope * pile * 0.34));
  col += (col * 0.35 + vec3(0.06, 0.055, 0.048)) * cushionRing * pile * 0.45;

  return col;
}

void main() {
  vec2 st = vec2(vUv.x, 1.0 - vUv.y);

  // 3D-Feel Flip Roll transform!
  float flipC = clamp(uFlip, 0.0, 1.0);
  float rollPeak = sin(flipC * 3.14159265);
  float bellyMix = smoothstep(0.42, 0.58, flipC);

  vec2 stRoll = st;
  float squashY = mix(1.0, max(0.32, abs(cos(flipC * 3.14159265))), 0.62);
  stRoll.y = 0.5 + (stRoll.y - 0.5) / squashY + rollPeak * 0.032;

  vec2 uvBackRaw = mapStageToPhoto(stRoll, uBackTexAspect.x, uPhotoMode, 0.0);
  vec2 uvBellyRaw = mapStageToPhoto(stRoll, uBackTexAspect.y, uPhotoMode, 1.0);

  vec2 uvBack = uPhotoMode < 0.5 ? warpAnatomicalBack(uvBackRaw) : warpRealPhoto(uvBackRaw, 0.0);
  vec2 uvBelly = uPhotoMode < 0.5 ? warpAnatomicalBelly(uvBellyRaw) : warpRealPhoto(uvBellyRaw, 1.0);

  float isStudio = uPhotoMode < 0.5 ? 1.0 : 0.0;
  float pileBack = 0.0;
  float pileBelly = 0.0;

  vec3 col = vec3(0.0);
  float catPile = 0.0;
  if (bellyMix < 0.005) {
    col = shadeRealFur(uTexBack, uFibreBack, uHasFibreBack, uvBack, isStudio, 0.0, pileBack);
    catPile = pileBack;
  } else if (bellyMix > 0.995) {
    col = shadeRealFur(uTexBelly, uFibreBelly, uHasFibreBelly, uvBelly, isStudio, 1.0, pileBelly);
    catPile = pileBelly;
  } else {
    vec3 cB = shadeRealFur(uTexBack, uFibreBack, uHasFibreBack, uvBack, isStudio, 0.0, pileBack);
    vec3 cF = shadeRealFur(uTexBelly, uFibreBelly, uHasFibreBelly, uvBelly, isStudio, 1.0, pileBelly);
    col = mix(cB, cF, bellyMix);
    catPile = mix(pileBack, pileBelly, bellyMix);
  }

  // Rolling turn shadow during Back <-> Belly flip
  col *= (1.0 - rollPeak * 0.16 * catPile);

  // Gentle rosy cheek warmth at peak bliss / chin scritch
  float blushAmt = clamp((uBliss - 0.52) * 0.75 + uChinEcstasy * 0.75, 0.0, 0.75);
  if (blushAmt > 0.02) {
    vec2 bCenter = uPhotoMode < 0.5
      ? vec2(0.265, 0.50)
      : (bellyMix > 0.5 ? vec2(0.49, 0.42) : vec2(0.62, 0.45));
    vec2 bUv = mix(uvBack, uvBelly, bellyMix);
    float bMask = smoothstep(0.095, 0.02, length((bUv - bCenter) * vec2(1.1, 0.9)));
    float showBlush = uPhotoMode < 0.5 ? bellyMix : 1.0;
    col = mix(col, col * vec3(1.06, 0.88, 0.88) + vec3(0.06, 0.01, 0.015), bMask * blushAmt * showBlush * 0.48);
  }

  // Cozy night-mode moonlight grading
  if (uDarkTheme > 0.01) {
    vec3 nightCloth = col * vec3(0.46, 0.51, 0.63) + vec3(0.015, 0.022, 0.042);
    vec3 nightCat = col * vec3(0.78, 0.76, 0.80);
    col = mix(col, mix(nightCloth, nightCat, catPile * 0.78), uDarkTheme);
  }

  float vig = smoothstep(1.24, 0.30, length((st - vec2(0.5)) * vec2(1.05, 1.0)));
  col *= mix(0.90, 1.01, vig);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/**
 * Bonus procedural multi-breed fur cat shader (for switchable extra coats)
 * powered directly by our V2 FurPhysicsGrid!
 */
const CAT_PROC_FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uFurState;
uniform sampler2D uSkinState;
uniform vec2 uResolution;
uniform float uAspect;
uniform float uTime;
uniform float uDarkTheme;

uniform vec3 uColorPrimary;
uniform vec3 uColorSecondary;
uniform vec3 uColorBelly;
uniform vec3 uColorAccent;
uniform vec3 uColorPink;
uniform vec3 uEyeColor;
uniform float uPatternType;
uniform float uFluff;
uniform float uSheen;

uniform float uFlip;
uniform float uBliss;
uniform float uPurr;
uniform float uBellyTrap;
uniform float uKnead;
uniform float uChinEcstasy;
uniform float uRumpLift;
uniform float uNoseSquish;
uniform float uHeadTilt;
uniform float uHeadLift;
uniform float uEyeOpen;
uniform float uPupilDilation;
uniform vec2 uGaze;
uniform float uEarFlat;
uniform vec2 uEarTwitch;
uniform vec2 uTailStretch;
uniform vec4 uPawFront; // (dx0, dy0, dx1, dy1) for front paws
uniform vec4 uPawHind;  // (dx2, dy2, dx3, dy3) for hind paws
uniform float uBreathPhase;
uniform float uBlinkPulse;
uniform vec2 uGazePhoto; // hand/gaze target in photo UV space
uniform float uSizeScale;
uniform float uChonkScale;
uniform vec2 uHandPos;
uniform float uHandActive;

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5; mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = m * p * 2.02 + vec2(13.7, 29.1); a *= 0.5; }
  return v;
}
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float sdSegment(vec2 p, vec2 a, vec2 b, out float t) { vec2 pa = p - a, ba = b - a; t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0); return length(pa - ba * t); }
float sdCapsule(vec2 p, vec2 a, vec2 b, float r1, float r2) { float t; return sdSegment(p, a, b, t) - mix(r1, r2, t); }
float sdEllipseApprox(vec2 p, vec2 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-5); }
vec2 rot2(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float sdCatEar(vec2 p, float w, float h, float r) {
  p.x = abs(p.x); vec2 a = vec2(w, 0.0), b = vec2(0.0, h); float t; float d = sdSegment(p, a, b, t);
  float inside = ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) <= 0.0 && p.y >= 0.0) ? -1.0 : 1.0;
  if (p.y < 0.0) d = min(d, length(vec2(max(p.x - w, 0.0), p.y)));
  return inside * d - r;
}
float furStrands(vec2 p, vec2 dir, float scale, float fluff) {
  vec2 t = normalize(dir + vec2(1e-5, 0.0)), n = vec2(-t.y, t.x);
  vec2 fp = vec2(dot(p, t) * (scale * 0.22), dot(p, n) * (scale * 2.15));
  float s = vnoise(fp) * 0.52 + vnoise(fp * 2.15 + vec2(7.3, 19.4)) * 0.33 + vnoise(fp * 4.4 + vec2(31.2, 5.8)) * 0.15;
  float cl = vnoise(vec2(dot(p, t) * (scale * 0.14), dot(p, n) * (scale * 0.65)));
  return mix(s, s * 0.65 + cl * 0.35, fluff * 0.65);
}

struct CatAnatomy { float dTotal, dTorso, dHead, dEars, dInnerEar, dTail, dPaws, dToeBeans, tailT; vec2 tailTan, headLocal, torsoLocal; vec2 pawCenters[4]; };

CatAnatomy evalCat(vec2 pRaw, float flipC, float rollPeak, float fitScale) {
  CatAnatomy a;
  float breath = sin(uBreathPhase) * (0.012 + 0.008 * uBliss);
  vec2 p = pRaw / fitScale;
  p.y += rollPeak * 0.032;
  p.y /= (1.0 - 0.14 * rollPeak);
  p.x /= (1.0 + 0.06 * rollPeak);

  float chonk = uChonkScale;
  vec2 tp = p - vec2(0.03, 0.0);
  a.torsoLocal = tp;
  float dChest = sdEllipseApprox(tp - vec2(-0.07, 0.0), vec2(0.24 * (1.0 + breath * 0.7), (0.168 + 0.016 * flipC) * chonk * (1.0 + breath * 1.15)));
  float rumpScale = 1.0 + uRumpLift * 0.14 * (1.0 - flipC);
  float dRump = sdEllipseApprox(tp - vec2(0.145, -uRumpLift * 0.042 * (1.0 - flipC)), vec2(0.20 * rumpScale, (0.175 + 0.014 * flipC) * chonk * rumpScale));
  a.dTorso = smin(dChest, dRump, 0.14);

  vec2 headCenter = vec2(-0.345 + uHeadLift * 0.012, -0.004 + uHeadTilt * 0.026);
  vec2 hp = rot2(p - headCenter, uHeadTilt * 0.36);
  a.headLocal = hp;
  a.dHead = smin(sdEllipseApprox(hp, vec2(0.148, 0.156)), min(length(hp - vec2(0.012, -0.072)) - 0.098, length(hp - vec2(0.012, 0.072)) - 0.098), 0.055);
  a.dHead = smin(a.dHead, sdEllipseApprox(hp - vec2(mix(-0.078, 0.042, flipC), 0.0), vec2(0.076, 0.070)), 0.045);

  float earSplay = mix(0.24, 0.44, flipC) + uEarFlat * 0.42;
  float earScale = 1.0 - uEarFlat * 0.12;
  float earX = mix(0.012, -0.048, flipC) + uEarFlat * 0.022;
  vec2 eL = rot2(hp - vec2(earX, -0.104), -(1.72 - earSplay - uEarTwitch.x * 0.24));
  vec2 eR = rot2(hp - vec2(earX,  0.104),  (1.72 - earSplay - uEarTwitch.y * 0.24));
  a.dEars = min(sdCatEar(vec2(eL.x, -eL.y), 0.058 * earScale, 0.122 * earScale, 0.018), sdCatEar(vec2(eR.x, eR.y), 0.058 * earScale, 0.122 * earScale, 0.018));
  a.dInnerEar = min(sdCatEar(vec2(eL.x, -eL.y - 0.016), 0.032 * earScale, 0.078 * earScale, 0.010), sdCatEar(vec2(eR.x, eR.y - 0.016), 0.032 * earScale, 0.078 * earScale, 0.010));

  float swish = sin(uTime * (uBellyTrap > 0.05 ? 6.2 : 1.2)) * (uBellyTrap > 0.05 ? 0.12 : 0.068 + 0.045 * uRumpLift);
  vec2 t0 = vec2(0.32, -uRumpLift * 0.035 * (1.0 - flipC));
  vec2 t1 = t0 + vec2(0.16 + uTailStretch.x * 0.55, swish * 0.65 + uTailStretch.y * 0.55);
  vec2 t2 = t1 + vec2(0.18 + uTailStretch.x * 0.75, swish * 0.95 + uTailStretch.y * 0.75);
  float ts0, ts1;
  float dt0 = sdSegment(p, t0, t1, ts0) - mix(0.050, 0.042, ts0);
  float dt1 = sdSegment(p, t1, t2, ts1) - mix(0.042, 0.031, ts1);
  a.dTail = smin(dt0, dt1, 0.03);
  a.tailT = dt0 < dt1 ? ts0 * 0.5 : 0.5 + ts1 * 0.5;
  a.tailTan = normalize(dt0 < dt1 ? (t1 - t0) : (t2 - t1));

  float pawVis = smoothstep(0.18, 0.85, flipC);
  float trapAmt = smoothstep(0.0, 0.45, uBellyTrap) * pawVis;
  float kneadL = sin(uTime * 4.4) * 0.5 + 0.5, kneadR = sin(uTime * 4.4 + 3.14159) * 0.5 + 0.5;
  float kickL = sin(uTime * 21.0) * trapAmt, kickR = sin(uTime * 21.0 + 3.14159) * trapAmt;
  vec2 flTip = mix(vec2(-0.15, -0.105 * chonk), vec2(-0.115 - kneadL * 0.032 * uKnead, -0.185 * chonk + kneadL * 0.036 * uKnead), pawVis);
  vec2 frTip = mix(vec2(-0.15,  0.105 * chonk), vec2(-0.115 - kneadR * 0.032 * uKnead,  0.185 * chonk - kneadR * 0.036 * uKnead), pawVis);
  vec2 hlTip = mix(vec2(0.18, -0.115 * chonk), vec2(0.255 - kickL * 0.068, -0.205 * chonk + abs(kickL) * 0.042), pawVis);
  vec2 hrTip = mix(vec2(0.18,  0.115 * chonk), vec2(0.255 - kickR * 0.068,  0.205 * chonk - abs(kickR) * 0.042), pawVis);
  a.pawCenters[0] = flTip; a.pawCenters[1] = frTip; a.pawCenters[2] = hlTip; a.pawCenters[3] = hrTip;
  float pawR = mix(0.036, 0.056, pawVis);
  a.dPaws = min(min(sdCapsule(p, vec2(-0.16, -0.145 * chonk), flTip, 0.052, pawR), sdCapsule(p, vec2(-0.16, 0.145 * chonk), frTip, 0.052, pawR)),
                min(sdCapsule(p, vec2(0.21, -0.155 * chonk), hlTip, 0.062, pawR * 1.06), sdCapsule(p, vec2(0.21, 0.155 * chonk), hrTip, 0.062, pawR * 1.06)));
  float dBeans = 1e5;
  if (pawVis > 0.15) {
    for (int i = 0; i < 4; i++) {
      vec2 q = p - a.pawCenters[i];
      float mainPad = sdEllipseApprox(q - vec2(0.008, 0.0), vec2(0.019, 0.022));
      float b1 = length(q - vec2(-0.018, -0.022)) - 0.0095, b2 = length(q - vec2(-0.025, -0.007)) - 0.010;
      float b3 = length(q - vec2(-0.025,  0.007)) - 0.010, b4 = length(q - vec2(-0.018,  0.022)) - 0.0095;
      dBeans = min(dBeans, min(mainPad, min(min(b1, b2), min(b3, b4))));
    }
  }
  a.dToeBeans = dBeans;
  a.dTotal = smin(smin(smin(a.dTorso, a.dHead, 0.065), a.dEars, 0.022), smin(a.dTail, a.dPaws, 0.036), 0.032);
  return a;
}

vec3 evalCoatColor(vec2 p, CatAnatomy a, float flipC) {
  float bellyZone = smoothstep(0.24, 0.82, flipC) * smoothstep(0.21 * uChonkScale, 0.03, abs(p.y)) * smoothstep(-0.28, -0.10, p.x) * smoothstep(0.32, 0.14, p.x);
  vec3 col = uColorPrimary;
  int pat = int(uPatternType + 0.5);
  if (pat == 0) {
    float warp = (fbm(p * 6.5) - 0.5) * 0.075;
    float stripes = smoothstep(0.18, 0.72, sin((p.x + warp * 1.45 - abs(p.y) * 0.35) * 36.0));
    col = mix(uColorPrimary, uColorSecondary, stripes * 0.78 * (1.0 - bellyZone * 0.72));
    col = mix(col, uColorBelly, bellyZone * 0.85);
  } else if (pat == 1) {
    col = mix(uColorPrimary + (fbm(p * 5.0) - 0.5) * 0.06, uColorBelly, bellyZone * 0.55);
  } else if (pat == 2) {
    col = mix(uColorPrimary, uColorAccent, smoothstep(0.50, 0.58, fbm(p * 3.8 + vec2(1.4, 2.8))) * (1.0 - bellyZone * 0.88));
    col = mix(col, uColorSecondary, smoothstep(0.54, 0.62, fbm(p * 4.1 + vec2(9.2, 4.7))) * (1.0 - bellyZone * 0.92));
    col = mix(col, uColorBelly, bellyZone * 0.92);
  } else if (pat == 3) {
    col = mix(uColorPrimary, uColorBelly, max(bellyZone * 0.95, smoothstep(0.02, -0.015, a.dPaws) * 0.9));
  } else {
    float darkPt = max(max(smoothstep(0.14, 0.04, length(a.headLocal)), smoothstep(0.045, -0.015, a.dEars)), smoothstep(0.05, -0.015, a.dTail - a.dTorso) * smoothstep(0.08, 0.55, a.tailT));
    col = mix(mix(uColorPrimary, uColorSecondary, darkPt), uColorBelly, bellyZone * 0.82);
  }
  return mix(col, mix(uColorPink, uColorBelly, 0.25), smoothstep(0.008, -0.012, a.dInnerEar) * mix(0.28, 0.92, flipC));
}

void main() {
  vec2 st = vec2(vUv.x, 1.0 - vUv.y);
  float fitScale = min(1.0, uAspect / 1.38);
  vec2 p = (st - vec2(0.49, 0.52)) * vec2(uAspect, 1.0) / uSizeScale;
  float flipC = clamp(uFlip, 0.0, 1.0);
  float rollPeak = sin(flipC * 3.14159265);

  vec4 fur = texture(uFurState, st);
  vec4 skin = texture(uSkinState, st);
  float lift = max(0.0, (fur.r - 0.25) / 0.75);
  float sleek = max(0.0, (0.25 - fur.r) / 0.25);
  vec2 partVec = fur.gb * 2.0 - 1.0;
  float press = fur.a;
  vec2 skinSlide = (skin.rg - 0.5) / 16.0;

  CatAnatomy cat = evalCat(p - skinSlide * 0.5, flipC, rollPeak, fitScale);
  vec3 bg = mix(vec3(0.875, 0.812, 0.722), vec3(0.115, 0.145, 0.205), uDarkTheme) + (fbm(st * vec2(4.5, 3.2)) - 0.5) * 0.04;
  float shadow = smoothstep(0.095, -0.035, evalCat(p + vec2(-0.022, -0.030), flipC, rollPeak, fitScale).dTotal);
  bg *= (1.0 - shadow * 0.26);

  vec2 pCat = p / fitScale;
  vec2 hairDir = normalize(mix(vec2(1.0, pCat.y * 0.8), partVec + vec2(0.2, 0.0), clamp(length(partVec) * 1.3, 0.0, 0.9)));
  float strand = furStrands(pCat - partVec * 0.04, hairDir, 46.0, uFluff);
  float dFurry = cat.dTotal + (strand - 0.5) * (0.012 + 0.016 * uFluff);
  float bodyAlpha = smoothstep(0.004, -0.004, dFurry);
  if (bodyAlpha < 0.002) { fragColor = vec4(bg, 1.0); return; }

  vec3 coat = evalCoatColor(pCat, cat, flipC);
  float depthIn = clamp(-cat.dTotal / 0.16, 0.0, 1.0);
  float diff = 0.52 + 0.48 * depthIn;
  vec3 lit = coat * diff * (1.0 + (strand - 0.5) * (0.18 + 0.35 * lift));
  lit += (lit * 0.45 + vec3(0.10)) * lift * smoothstep(0.35, 0.85, strand);
  lit *= (1.0 - lift * smoothstep(0.45, 0.12, strand) * 0.28 - press * 0.15 + sleek * 0.06);

  // Toe beans + expressive face in belly view
  float pawVis = smoothstep(0.24, 0.84, flipC);
  lit = mix(lit, uColorPink * diff, smoothstep(0.003, -0.002, cat.dToeBeans) * pawVis * 0.92);
  float faceVis = smoothstep(0.34, 0.82, flipC);
  if (faceVis > 0.01) {
    vec2 hp = cat.headLocal;
    for (int side = -1; side <= 1; side += 2) {
      vec2 ep = rot2(hp - vec2(-0.024, float(side) * 0.056), -float(side) * 0.14);
      if (uEyeOpen > 0.22) {
        float dEye = sdEllipseApprox(ep, vec2(mix(0.005, 0.028, uEyeOpen), 0.030));
        float mEye = smoothstep(0.002, -0.003, dEye);
        if (mEye > 0.01) {
          vec3 eCol = mix(uEyeColor * 1.1, vec3(0.03), smoothstep(0.002, -0.002, sdEllipseApprox(ep, vec2(0.021, mix(0.006, 0.021, uPupilDilation)))));
          eCol = mix(eCol, vec3(1.0), smoothstep(0.006, 0.002, length(ep - vec2(-0.008, -0.008))));
          lit = mix(lit, eCol, mEye * faceVis);
        }
      } else {
        float dArc = abs(ep.x + ep.y * ep.y * 14.0 - 0.006) + max(0.0, abs(ep.y) - 0.028) * 1.6;
        lit = mix(lit, vec3(0.14, 0.10, 0.09), smoothstep(0.005, 0.0015, dArc) * faceVis * 0.88);
      }
    }
    vec2 np = hp - vec2(0.024, 0.0);
    lit = mix(lit, uColorPink, smoothstep(0.003, -0.002, sdEllipseApprox(np, vec2(0.015, 0.021))) * faceVis);
  }

  fragColor = vec4(clamp(mix(bg, lit, bodyAlpha), 0.0, 1.0), 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Unable to allocate WebGL2 shader');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh) || 'Unknown shader compile error';
    gl.deleteShader(sh);
    throw new Error(`Shader compile error:\n${info}`);
  }
  return sh;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Unable to allocate WebGL2 program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || 'Unknown link error';
    gl.deleteProgram(prog);
    throw new Error(`Program link error:\n${info}`);
  }
  return prog;
}

interface LoadedCoatAsset {
  tex: WebGLTexture;
  fibreTex: WebGLTexture;
  aspect: number;
  ready: boolean;
  fibreReady: boolean;
  analysed: AnalysedCoatData | null;
}

export class CatWebGLRenderer {
  private gl: WebGL2RenderingContext;
  private vao: WebGLVertexArrayObject;
  private photoProg: WebGLProgram;
  private procProg: WebGLProgram;

  private photoU: Record<string, WebGLUniformLocation | null> = {};
  private procU: Record<string, WebGLUniformLocation | null> = {};

  // Dynamic V2 physical fur & skin simulation grid + GPU textures
  private furGrid = new FurPhysicsGrid();
  private furStateTex: WebGLTexture;
  private skinStateTex: WebGLTexture;

  // V2 3D Lifted Guard Hair Pass + Photorealistic Articulated Hand Renderer
  private guardHairPass: GuardHairPass;
  private handRenderer: PhotorealisticHandRenderer;

  // Cat studio & real photo textures + extracted real Hair-Lock fibre maps
  private studioBack: LoadedCoatAsset;
  private studioBelly: LoadedCoatAsset;
  private studioBellyBliss: LoadedCoatAsset;
  private studioBellyTrap: LoadedCoatAsset;
  private realBelly: LoadedCoatAsset;
  private realFace: LoadedCoatAsset;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 is required for the fur simulation renderer.');
    this.gl = gl;

    this.vao = gl.createVertexArray()!;
    this.photoProg = createProgram(gl, FULLSCREEN_VERT, CAT_PHOTO_V2_FRAG);
    this.procProg = createProgram(gl, FULLSCREEN_VERT, CAT_PROC_FRAG);
    this.cacheUniforms();

    this.furStateTex = this.createGridTexture(this.furGrid.cols, this.furGrid.rows, this.furGrid.furTexData);
    this.skinStateTex = this.createGridTexture(this.furGrid.cols, this.furGrid.rows, this.furGrid.skinTexData);

    this.guardHairPass = new GuardHairPass(gl);
    this.handRenderer = new PhotorealisticHandRenderer(gl);

    this.studioBack = this.loadCoatAsset('./cats/demo-back.jpg', 16 / 9, 'back', false, true);
    this.studioBelly = this.loadCoatAsset('./cats/demo-belly.jpg', 16 / 9, 'belly', false, true);
    this.studioBellyBliss = this.loadCoatAsset('./cats/demo-belly-bliss.jpg', 16 / 9, 'belly', false, false);
    this.studioBellyTrap = this.loadCoatAsset('./cats/demo-belly-trap.jpg', 16 / 9, 'belly', false, false);
    this.realBelly = this.loadCoatAsset('./cats/real-belly.jpg', 1170 / 731, 'belly', true, true);
    this.realFace = this.loadCoatAsset('./cats/real-face.jpg', 801 / 900, 'back', true, true);
  }

  private createGridTexture(w: number, h: number, initial: Uint8Array): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, initial);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  private loadCoatAsset(
    url: string,
    defaultAspect: number,
    pose: CatPose,
    isRealPhoto: boolean,
    analyseFibres: boolean,
  ): LoadedCoatAsset {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([225, 213, 195, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const fibreTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, fibreTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 200]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const rec: LoadedCoatAsset = {
      tex,
      fibreTex,
      aspect: defaultAspect,
      ready: false,
      fibreReady: false,
      analysed: null,
    };

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth < 16) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      rec.aspect = img.naturalWidth / Math.max(img.naturalHeight, 1);
      rec.ready = true;

      if (analyseFibres) {
        // Defer fibre extraction by 1 microtask so initial paint is instant!
        setTimeout(() => {
          const analysed = analyseCatPhoto(img, pose, isRealPhoto);
          gl.bindTexture(gl.TEXTURE_2D, fibreTex);
          gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA8,
            analysed.width,
            analysed.height,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            analysed.fibrePixels,
          );
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          rec.analysed = analysed;
          rec.fibreReady = true;
        }, 0);
      }
    };
    img.src = url;
    return rec;
  }

  private cacheUniforms(): void {
    const gl = this.gl;
    for (const name of [
      'uTexBack', 'uTexBelly', 'uTexBellyBliss', 'uTexBellyTrap',
      'uFibreBack', 'uFibreBelly', 'uFurState', 'uSkinState',
      'uHasBlissTex', 'uHasTrapTex', 'uHasFibreBack', 'uHasFibreBelly',
      'uResolution', 'uAspect', 'uBackTexAspect', 'uPhotoMode', 'uTime', 'uDarkTheme',
      'uFlip', 'uBliss', 'uPurr', 'uBellyTrap', 'uKnead', 'uChinEcstasy',
      'uRumpLift', 'uNoseSquish', 'uHeadTilt', 'uHeadLift', 'uEarFlat',
      'uEarTwitch', 'uTailStretch', 'uPawFront', 'uPawHind',
      'uBreathPhase', 'uBlinkPulse', 'uGazePhoto', 'uSizeScale', 'uChonkScale',
    ]) {
      this.photoU[name] = gl.getUniformLocation(this.photoProg, name);
    }

    for (const name of [
      'uFurState', 'uSkinState', 'uResolution', 'uAspect', 'uTime', 'uDarkTheme',
      'uColorPrimary', 'uColorSecondary', 'uColorBelly', 'uColorAccent',
      'uColorPink', 'uEyeColor', 'uPatternType', 'uFluff', 'uSheen',
      'uFlip', 'uBliss', 'uPurr', 'uBellyTrap', 'uKnead', 'uChinEcstasy',
      'uRumpLift', 'uNoseSquish', 'uHeadTilt', 'uHeadLift', 'uEyeOpen',
      'uPupilDilation', 'uGaze', 'uEarFlat', 'uEarTwitch', 'uTailStretch',
      'uBreathPhase', 'uSizeScale', 'uChonkScale', 'uHandPos', 'uHandActive',
    ]) {
      this.procU[name] = gl.getUniformLocation(this.procProg, name);
    }
  }

  clearFurField(): void {
    this.furGrid.clear();
  }

  resize(widthCss: number, heightCss: number, dpr = Math.min(window.devicePixelRatio || 1, 2)): void {
    const w = Math.max(2, Math.round(widthCss * dpr));
    const h = Math.max(2, Math.round(heightCss * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  private mobileZoomAndCenter(stageAspect: number): { zoom: number; centerU: number } {
    const t = Math.max(0, Math.min(1, (stageAspect - 0.55) / (1.12 - 0.55)));
    const sm = t * t * (3 - 2 * t);
    return {
      zoom: 1.16 + (1.0 - 1.16) * sm,
      centerU: 0.53 + (0.50 - 0.53) * sm,
    };
  }

  private stageToPhoto(
    x: number,
    y: number,
    stageAspect: number,
    texAspect: number,
    isRealPhoto: boolean,
    isBelly: boolean,
    sizeScale: number,
    chonkScale: number,
  ): { u: number; v: number } {
    const sc = Math.max(0.72, sizeScale);
    const sy = sc * (1 + (chonkScale - 1) * 0.45);
    const { zoom, centerU } = this.mobileZoomAndCenter(stageAspect);
    let cx = (x - 0.5) / (sc * zoom);
    let cy = (y - 0.5) / (sy * zoom);
    if (!isRealPhoto) {
      cy *= texAspect / stageAspect;
      return { u: cx + centerU, v: cy + 0.5 };
    } else {
      const fx = isBelly ? 0.45 : 0.62;
      const fy = isBelly ? 0.48 : 0.44;
      if (stageAspect >= texAspect) cy *= texAspect / stageAspect;
      else cx *= stageAspect / texAspect;
      return { u: cx + fx, v: cy + fy };
    }
  }

  private photoToStage(
    u: number,
    v: number,
    stageAspect: number,
    texAspect: number,
    isRealPhoto: boolean,
    isBelly: boolean,
    sizeScale: number,
    chonkScale: number,
  ): { x: number; y: number } {
    const sc = Math.max(0.72, sizeScale);
    const sy = sc * (1 + (chonkScale - 1) * 0.45);
    const { zoom, centerU } = this.mobileZoomAndCenter(stageAspect);
    if (!isRealPhoto) {
      return {
        x: (u - centerU) * (sc * zoom) + 0.5,
        y: (v - 0.5) * (stageAspect / texAspect) * (sy * zoom) + 0.5,
      };
    } else {
      const fx = isBelly ? 0.45 : 0.62;
      const fy = isBelly ? 0.48 : 0.44;
      if (stageAspect >= texAspect) {
        return {
          x: (u - fx) * (sc * zoom) + 0.5,
          y: (v - fy) * (stageAspect / texAspect) * (sy * zoom) + 0.5,
        };
      } else {
        return {
          x: (u - fx) * (texAspect / stageAspect) * (sc * zoom) + 0.5,
          y: (v - fy) * (sy * zoom) + 0.5,
        };
      }
    }
  }

  /**
   * Computes exact fingertip contact pads aligned with the photorealistic rendered hand!
   */
  private buildPhotoPads(
    hands: TrackedHand[],
    stageAspect: number,
    texAspect: number,
    isRealPhoto: boolean,
    isBelly: boolean,
    sizeScale: number,
    chonkScale: number,
    isProcedural: boolean,
    alignToVirtualHand: boolean,
  ) {
    const pads: Array<{
      u: number; v: number; vx: number; vy: number;
      radius: number; pressure: number; scritch: number; isPalm: boolean;
    }> = [];

    const mapPt = (sx: number, sy: number) =>
      isProcedural
        ? { u: sx, v: sy }
        : this.stageToPhoto(sx, sy, stageAspect, texAspect, isRealPhoto, isBelly, sizeScale, chonkScale);

    const sc = Math.max(0.72, sizeScale);
    const { zoom } = this.mobileZoomAndCenter(stageAspect);
    const velScaleY = isProcedural ? 1 : (texAspect / stageAspect) / (sc * zoom);
    const velScaleX = isProcedural ? 1 : 1 / (sc * zoom);

    // Exact normalized offsets of the 4 fingers + thumb relative to 2:3 hand-pet.png anchor (0.44, 0.20)
    const baseSpan = stageAspect < 1.0 ? 0.43 : 0.58;
    const handW = baseSpan / Math.max(stageAspect, 0.55);
    const handH = baseSpan * 1.5;
    const fingerLocalOffsets: [number, number][] = [
      [-0.14, 0.068],  // Thumb
      [-0.11, -0.068], // Index
      [-0.03, -0.102], // Middle
      [0.06, -0.088],  // Ring
      [0.17, -0.034],  // Pinky
    ];

    for (const h of hands) {
      if (!h.active || h.pressure < 0.05) continue;

      const c = Math.cos(h.wristAngle);
      const s = Math.sin(h.wristAngle);

      // Palm center pad (drives BareSkin loose-hide rolling wave!)
      const pPalm = mapPt(h.x, h.y);
      pads.push({
        u: pPalm.u,
        v: pPalm.v,
        vx: h.vx * velScaleX,
        vy: h.vy * velScaleY,
        radius: 0.072,
        pressure: h.pressure * 0.85,
        scritch: h.scritchEnergy,
        isPalm: true,
      });

      if (h.source === 'webcam') {
        // Real MediaPipe 5 fingertips!
        for (const tip of h.fingertips) {
          if (tip.pressure < 0.08) continue;
          const pt = mapPt(tip.x, tip.y);
          pads.push({
            u: pt.u,
            v: pt.v,
            vx: tip.vx * velScaleX,
            vy: tip.vy * velScaleY,
            radius: 0.032,
            pressure: tip.pressure,
            scritch: h.scritchEnergy,
            isPalm: false,
          });
        }
      } else if (!alignToVirtualHand) {
        // Mobile direct touchscreen: center tactile multi-pad fur parting DEAD-CENTER under the user's real finger!
        const touchOffsets: [number, number][] = [
          [0, 0],
          [-0.024, -0.012],
          [0.024, -0.012],
        ];
        for (let f = 0; f < touchOffsets.length; f++) {
          const sx = h.x + touchOffsets[f][0];
          const sy = h.y + touchOffsets[f][1];
          const pt = mapPt(sx, sy);
          pads.push({
            u: pt.u,
            v: pt.v,
            vx: h.vx * velScaleX,
            vy: h.vy * velScaleY,
            radius: f === 0 ? 0.036 : 0.026,
            pressure: h.pressure * (f === 0 ? 1.0 : 0.82),
            scritch: h.scritchEnergy,
            isPalm: false,
          });
        }
      } else {
        // Desktop virtual hand: align all 5 contact pads MILLIMETER-EXACT with rendered hand-pet.png fingertips!
        const spreadDelta = (h.fingerSpread - 0.45) * 0.065;
        for (let f = 0; f < 5; f++) {
          const tipActive = h.gesture === 'point' ? (f === 1 ? 1 : 0) : h.gesture === 'pinch' ? (f <= 1 ? 1 : 0.2) : 1;
          if (tipActive < 0.1) continue;
          let lx = fingerLocalOffsets[f][0] + (f - 2) * spreadDelta;
          let ly = fingerLocalOffsets[f][1] + h.fingerCurls[f] * 0.065;
          lx *= 0.95 * handW;
          ly *= 0.95 * handH;
          const rx = c * (lx * stageAspect) - s * ly;
          const ry = s * (lx * stageAspect) + c * ly;
          const sx = h.x + rx / stageAspect;
          const sy = h.y + ry;
          const pt = mapPt(sx, sy);
          pads.push({
            u: pt.u,
            v: pt.v,
            vx: h.vx * velScaleX,
            vy: h.vy * velScaleY,
            radius: 0.028,
            pressure: h.pressure * tipActive,
            scritch: h.scritchEnergy,
            isPalm: false,
          });
        }
      }
    }
    return pads;
  }

  render(
    dt: number,
    timeSec: number,
    state: CatStateSnapshot,
    coat: CatCoatConfig,
    hands: TrackedHand[],
    darkTheme: boolean,
    showPointerHand = true,
  ): void {
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const stageAspect = w / Math.max(h, 1);

    const isBelly = state.flipProgress > 0.5;
    const isReal = coat.renderMode === 'real_photo';
    const usePhoto =
      (coat.renderMode === 'studio_photo' && this.studioBack.ready) ||
      (coat.renderMode === 'real_photo' && this.realBelly.ready);

    const activeAsset = isReal
      ? isBelly ? this.realBelly : this.realFace
      : isBelly ? this.studioBelly : this.studioBack;
    const texAspect = activeAsset.aspect;

    // === STAGE 1: STEP PHYSICAL FUR-PILE, PARTING & BARESKIN LOOSE-HIDE GRID ===
    const pads = this.buildPhotoPads(
      hands,
      stageAspect,
      texAspect,
      isReal,
      isBelly,
      state.sizeScale,
      state.chonkScale,
      !usePhoto,
      showPointerHand,
    );
    this.furGrid.step(dt, isBelly ? 'belly' : 'back', isReal, pads, 0.75 + coat.fluff * 0.65);

    // Upload updated 84x52 fur & skin state textures (~16 KB, <0.05ms!)
    gl.bindTexture(gl.TEXTURE_2D, this.furStateTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.furGrid.cols, this.furGrid.rows, gl.RGBA, gl.UNSIGNED_BYTE, this.furGrid.furTexData);
    gl.bindTexture(gl.TEXTURE_2D, this.skinStateTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.furGrid.cols, this.furGrid.rows, gl.RGBA, gl.UNSIGNED_BYTE, this.furGrid.skinTexData);

    // === STAGE 2: RENDER CAT SURFACE WITH REAL PHOTO HAIR-LOCK PARTING & NAP OPTICS ===
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.bindVertexArray(this.vao);

    if (usePhoto) {
      const backA = isReal ? this.realFace : this.studioBack;
      const bellyA = isReal ? this.realBelly : this.studioBelly;

      gl.useProgram(this.photoProg);
      const bindTex = (slot: number, tex: WebGLTexture, uniform: WebGLUniformLocation | null) => {
        gl.activeTexture(gl.TEXTURE0 + slot);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(uniform, slot);
      };

      bindTex(0, backA.tex, this.photoU.uTexBack);
      bindTex(1, bellyA.tex, this.photoU.uTexBelly);
      bindTex(2, this.studioBellyBliss.tex, this.photoU.uTexBellyBliss);
      bindTex(3, this.studioBellyTrap.tex, this.photoU.uTexBellyTrap);
      bindTex(4, backA.fibreTex, this.photoU.uFibreBack);
      bindTex(5, bellyA.fibreTex, this.photoU.uFibreBelly);
      bindTex(6, this.furStateTex, this.photoU.uFurState);
      bindTex(7, this.skinStateTex, this.photoU.uSkinState);

      gl.uniform1f(this.photoU.uHasBlissTex, !isReal && this.studioBellyBliss.ready ? 1 : 0);
      gl.uniform1f(this.photoU.uHasTrapTex, !isReal && this.studioBellyTrap.ready ? 1 : 0);
      gl.uniform1f(this.photoU.uHasFibreBack, backA.fibreReady ? 1 : 0);
      gl.uniform1f(this.photoU.uHasFibreBelly, bellyA.fibreReady ? 1 : 0);

      gl.uniform2f(this.photoU.uResolution, w, h);
      gl.uniform1f(this.photoU.uAspect, stageAspect);
      gl.uniform2f(this.photoU.uBackTexAspect, backA.aspect, bellyA.aspect);
      gl.uniform1f(this.photoU.uPhotoMode, isReal ? 1 : 0);
      gl.uniform1f(this.photoU.uTime, timeSec);
      gl.uniform1f(this.photoU.uDarkTheme, darkTheme ? 1 : 0);

      gl.uniform1f(this.photoU.uFlip, state.flipProgress);
      gl.uniform1f(this.photoU.uBliss, state.bliss);
      gl.uniform1f(this.photoU.uPurr, state.purrLevel);
      gl.uniform1f(this.photoU.uBellyTrap, state.bellyTrapTime);
      gl.uniform1f(this.photoU.uKnead, state.kneadAmount);
      gl.uniform1f(this.photoU.uChinEcstasy, state.chinEcstasy);
      gl.uniform1f(this.photoU.uRumpLift, state.rumpLift);
      gl.uniform1f(this.photoU.uNoseSquish, state.noseSquish);
      gl.uniform1f(this.photoU.uHeadTilt, state.headTilt);
      gl.uniform1f(this.photoU.uHeadLift, state.headLift);
      gl.uniform1f(this.photoU.uEarFlat, state.earFlat);
      gl.uniform2f(this.photoU.uEarTwitch, state.earTwitchL, state.earTwitchR);
      gl.uniform2f(this.photoU.uTailStretch, state.tailStretchX, state.tailStretchY);
      const po = state.pawOffsets;
      gl.uniform4f(this.photoU.uPawFront, po[0], po[1], po[2], po[3]);
      gl.uniform4f(this.photoU.uPawHind, po[4], po[5], po[6], po[7]);
      gl.uniform1f(this.photoU.uBreathPhase, state.breathPhase);
      gl.uniform1f(this.photoU.uBlinkPulse, state.blinkPulse);
      const gazeUv = this.stageToPhoto(
        state.gazeX,
        state.gazeY,
        stageAspect,
        bellyA.aspect,
        isReal,
        true,
        state.sizeScale,
        state.chonkScale,
      );
      gl.uniform2f(this.photoU.uGazePhoto, gazeUv.u, gazeUv.v);
      gl.uniform1f(this.photoU.uSizeScale, state.sizeScale);
      gl.uniform1f(this.photoU.uChonkScale, state.chonkScale);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      const leadHand = hands.find((x) => x.active);
      gl.useProgram(this.procProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.furStateTex);
      gl.uniform1i(this.procU.uFurState, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.skinStateTex);
      gl.uniform1i(this.procU.uSkinState, 1);

      gl.uniform2f(this.procU.uResolution, w, h);
      gl.uniform1f(this.procU.uAspect, stageAspect);
      gl.uniform1f(this.procU.uTime, timeSec);
      gl.uniform1f(this.procU.uDarkTheme, darkTheme ? 1 : 0);
      gl.uniform3fv(this.procU.uColorPrimary, coat.primary);
      gl.uniform3fv(this.procU.uColorSecondary, coat.secondary);
      gl.uniform3fv(this.procU.uColorBelly, coat.belly);
      gl.uniform3fv(this.procU.uColorAccent, coat.accent);
      gl.uniform3fv(this.procU.uColorPink, coat.pink);
      gl.uniform3fv(this.procU.uEyeColor, coat.eyeColor);
      gl.uniform1f(this.procU.uPatternType, coat.patternType);
      gl.uniform1f(this.procU.uFluff, coat.fluff);
      gl.uniform1f(this.procU.uSheen, coat.sheen);
      gl.uniform1f(this.procU.uFlip, state.flipProgress);
      gl.uniform1f(this.procU.uBliss, state.bliss);
      gl.uniform1f(this.procU.uPurr, state.purrLevel);
      gl.uniform1f(this.procU.uBellyTrap, state.bellyTrapTime);
      gl.uniform1f(this.procU.uKnead, state.kneadAmount);
      gl.uniform1f(this.procU.uChinEcstasy, state.chinEcstasy);
      gl.uniform1f(this.procU.uRumpLift, state.rumpLift);
      gl.uniform1f(this.procU.uNoseSquish, state.noseSquish);
      gl.uniform1f(this.procU.uHeadTilt, state.headTilt);
      gl.uniform1f(this.procU.uHeadLift, state.headLift);
      gl.uniform1f(this.procU.uEyeOpen, state.eyeOpen);
      gl.uniform1f(this.procU.uPupilDilation, state.pupilDilation);
      gl.uniform2f(this.procU.uGaze, state.gazeX, state.gazeY);
      gl.uniform1f(this.procU.uEarFlat, state.earFlat);
      gl.uniform2f(this.procU.uEarTwitch, state.earTwitchL, state.earTwitchR);
      gl.uniform2f(this.procU.uTailStretch, state.tailStretchX, state.tailStretchY);
      gl.uniform1f(this.procU.uBreathPhase, state.breathPhase);
      gl.uniform1f(this.procU.uSizeScale, state.sizeScale);
      gl.uniform1f(this.procU.uChonkScale, state.chonkScale);
      gl.uniform2f(this.procU.uHandPos, leadHand ? leadHand.x : 0.5, leadHand ? leadHand.y : 0.5);
      gl.uniform1f(this.procU.uHandActive, leadHand ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.bindVertexArray(null);

    // === STAGE 3A: INDIVIDUAL 3D-LIFTED REAL-COLORED GUARD HAIRS (UNDER HAND) ===
    const flipRollPeak = Math.sin(Math.max(0, Math.min(1, state.flipProgress)) * Math.PI);
    if (usePhoto && activeAsset.analysed) {
      this.guardHairPass.prepare(
        activeAsset.analysed.guardHairs,
        this.furGrid,
        (u, v) => this.photoToStage(u, v, stageAspect, texAspect, isReal, isBelly, state.sizeScale, state.chonkScale),
        stageAspect,
        timeSec,
        flipRollPeak,
        darkTheme,
      );
      this.guardHairPass.drawUnderHand();
    }

    // === STAGE 3B: PHOTOREALISTIC MULTI-POSE ARTICULATED HAND + 3D STEP-DOWN SHADOW + FUR IMMERSION ===
    const { zoom: mobileZoom, centerU } = this.mobileZoomAndCenter(stageAspect);
    if (showPointerHand) {
      this.handRenderer.renderHands(
        hands,
        stageAspect,
        activeAsset.tex,
        activeAsset.fibreTex,
        texAspect,
        state.sizeScale,
        state.chonkScale,
        mobileZoom,
        centerU,
        timeSec,
        state.purrLevel,
        state.breathPhase,
      );
    }
  }
}
