export type CatPose = 'back' | 'belly';

export type CatZone =
  | 'none'
  | 'head'
  | 'ears'
  | 'chin'
  | 'nose'
  | 'back'
  | 'rump'
  | 'belly'
  | 'belly_sensitive'
  | 'tail'
  | 'paws';

export type HandGesture = 'open' | 'scritch' | 'pinch' | 'point' | 'fist';

export type TriggerEventType =
  | 'flip_to_belly'
  | 'flip_to_back'
  | 'flip_cancel'
  | 'chin_scritch'
  | 'rump_pat'
  | 'bongo_combo'
  | 'belly_trap'
  | 'belly_calm'
  | 'nose_boop'
  | 'paw_grab'
  | 'paw_yank'
  | 'tail_pull'
  | 'tail_flick'
  | 'tail_release'
  | 'wake_trill'
  | 'bliss_chirp';

export interface TriggerEvent {
  type: TriggerEventType;
  x: number;
  y: number;
  intensity: number;
  timestamp: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface FingertipState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  pressure: number;
}

export interface TrackedHand {
  id: number;
  active: boolean;
  source: 'webcam' | 'pointer';
  handedness: 'Left' | 'Right';
  /** Filtered + lead-predicted contact center in [0,1] stage coords */
  x: number;
  y: number;
  /** Raw filtered position without lead prediction */
  rawX: number;
  rawY: number;
  /** Velocity in stage units / sec */
  vx: number;
  vy: number;
  speed: number;
  /** Natural petting pressure [0, 1] */
  pressure: number;
  /** Approximate hand scale / proximity to camera [0, 1] */
  depthScale: number;
  /** Signed Z of palm normal [-1, 1]; sign flip indicates wrist/palm flip */
  palmFacing: number;
  /** Flip readiness visual cue [0, 1] */
  flipCue: number;
  /** Finger openness [0, 1] */
  openness: number;
  /** Pinch closeness [0, 1] */
  pinchStrength: number;
  /** Fingertip rapid oscillation energy [0, 1] */
  scritchEnergy: number;
  /** Per-finger curl amount [0=extended .. 1=curled] for [thumb, index, middle, ring, pinky] */
  fingerCurls: [number, number, number, number, number];
  /** Finger fan spread [0=together .. 1=spread wide] */
  fingerSpread: number;
  /** Wrist roll/yaw angle in screen plane (radians, 0 = pointing upright) */
  wristAngle: number;
  /** Smooth 0..1 transition into cupped gripping hand (when holding paw or tail!) */
  gripAmount: number;
  /** Slip lag vector (dx, dy) from fur friction bending fingertips gently opposite motion */
  slipX: number;
  slipY: number;
  /** Classified hand pose */
  gesture: HandGesture;
  /** All 21 landmarks mapped to stage space (empty for pointer mode) */
  landmarks: Point3D[];
  /** 5 fingertips (thumb, index, middle, ring, pinky) in stage space */
  fingertips: FingertipState[];
  /** Timestamp of last update (ms) */
  lastSeenMs: number;
}

export type CatCoatId =
  | 'demo'
  | 'real'
  | 'mugi'
  | 'kuro'
  | 'hana'
  | 'hachi'
  | 'saba'
  | 'ragdoll'
  | 'shiro'
  | 'siam';

export interface CatCoatConfig {
  id: CatCoatId;
  name: string;
  labelEn: string;
  swatchCss: string;
  swatchImg?: string;
  /** 'studio_photo' uses paired overhead studio photos; 'real_photo' uses original phone photos; 'procedural' uses WebGL2 SDF fur */
  renderMode: 'studio_photo' | 'real_photo' | 'procedural';
  /** Primary fur color (RGB 0..1) */
  primary: [number, number, number];
  /** Secondary / stripe / patch color */
  secondary: [number, number, number];
  /** Soft belly / undercoat / accent color */
  belly: [number, number, number];
  /** Accent patch (e.g. calico orange / ragdoll mask) */
  accent: [number, number, number];
  /** Nose & inner ear & toe-bean tint */
  pink: [number, number, number];
  /** Eye iris color */
  eyeColor: [number, number, number];
  /** Pattern mode: 0=tabby, 1=solid, 2=calico, 3=tuxedo, 4=pointed(siamese/ragdoll) */
  patternType: number;
  /** Fur fluffiness / length [0..1] */
  fluff: number;
  /** Specular silkiness [0..1] */
  sheen: number;
}

export interface LatencyMetrics {
  inferenceMs: number;
  cameraFps: number;
  renderFps: number;
  leadMs: number;
  pipelineLatencyMs: number;
  delegate: 'GPU' | 'CPU' | 'OFF';
  trackingActive: boolean;
}

export interface CatStateSnapshot {
  pose: CatPose;
  /** 0 = back, 1 = belly (smoothly animated with spring physics) */
  flipProgress: number;
  /** Flip angular velocity */
  flipVelocity: number;
  /** Overall bliss / purr satisfaction [0, 1] */
  bliss: number;
  /** Current arousal / purr loudness [0, 1] */
  purrLevel: number;
  /** Belly tickle tension [0, 1]; >= 1 triggers belly trap! */
  tickleTension: number;
  /** Active playful bunny-kick / hug trap timer (seconds remaining) */
  bellyTrapTime: number;
  /** Kneading ("air biscuits" / 踩奶) intensity [0, 1] */
  kneadAmount: number;
  /** Chin scritch ecstasy [0, 1] */
  chinEcstasy: number;
  /** Elevator-butt lift from rump pats [0, 1] */
  rumpLift: number;
  /** Nose boop squish impulse [0, 1] */
  noseSquish: number;
  /** Head tilt (-1..1) and pitch (-1..1) */
  headTilt: number;
  headLift: number;
  /** Eye openness (0 = blissful closed, 1 = wide open) & blink */
  eyeOpen: number;
  /** Pupil dilation (0.28 normal .. 0.85 excited bunny-kick) */
  pupilDilation: number;
  /** Gaze target in stage coords */
  gazeX: number;
  gazeY: number;
  /** Ear flatten/airplane amount (0 = perked, 1 = flat airplane) */
  earFlat: number;
  /** Ear twitch left/right */
  earTwitchL: number;
  earTwitchR: number;
  /** Tail tip offset from rest (for stretch & swish) */
  tailStretchX: number;
  tailStretchY: number;
  tailGrabbed: boolean;
  /** Individual elastic offsets [dx0,dy0, dx1,dy1, dx2,dy2, dx3,dy3] for the 4 cat paws (in photo UV space) */
  pawOffsets: [number, number, number, number, number, number, number, number];
  /** Currently held paw index (-1 = none, 0=FL, 1=FR, 2=HL, 3=HR) */
  grabbedPawIndex: number;
  /** Breathing phase */
  breathPhase: number;
  /** Active zone currently being touched */
  activeZone: CatZone;
  /** Current contact pressure */
  contactPressure: number;
  /** Current contact speed */
  contactSpeed: number;
  /** Bongo-pat combo count (0..6) for progressive elevator-butt & happy trills */
  bongoCombo: number;
  /** Instantaneous slow-blink eyelid pulse [0..1] for living eye blinks even before full bliss */
  blinkPulse: number;
  /** Body size & chonkiness */
  sizeScale: number;
  chonkScale: number;
  /** Last triggered action label for UI toast */
  lastTriggerLabel: string;
  lastTriggerAge: number;
}
