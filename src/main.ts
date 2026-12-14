import './styles.css';
import { CatAudioEngine } from './audio/catAudio';
import { CatPhysics } from './engine/catPhysics';
import { CatWebGLRenderer } from './engine/catRenderer';
import { getCoatById } from './engine/coats';
import { GestureEngine } from './tracking/gestureEngine';
import { TouchAndTrackpadController } from './tracking/touchController';
import type { CatPose, TriggerEvent } from './types';
import { HandAndFeedbackOverlay } from './ui/handOverlay';

function haptic(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Unsupported on iOS Safari
    }
  }
}

function main(): void {
  const stage = document.getElementById('stage') as HTMLElement;
  const sceneCanvas = document.getElementById('scene') as HTMLCanvasElement;
  const overlayCanvas = document.getElementById('overlay') as HTMLCanvasElement;

  const soundBtn = document.getElementById('sound-btn') as HTMLButtonElement;
  const guideBtn = document.getElementById('guide-btn') as HTMLButtonElement;
  const guideSheet = document.getElementById('guide-sheet') as HTMLDivElement;
  const guideClose = document.getElementById('guide-close') as HTMLButtonElement;
  const triggerToast = document.getElementById('trigger-toast') as HTMLDivElement;
  const whisper = document.getElementById('whisper') as HTMLDivElement;

  const renderer = new CatWebGLRenderer(sceneCanvas);
  const overlay = new HandAndFeedbackOverlay(overlayCanvas);
  const physics = new CatPhysics();
  const controller = new TouchAndTrackpadController();
  const gestures = new GestureEngine();
  const audio = new CatAudioEngine();

  // Our hero orange-and-white demo cat, starting peacefully in Back View
  // so swiping UP delivers the magical belly-flip reveal!
  const demoCoat = getCoatById('demo');
  physics.pose = 'back';
  physics.flipProgress = 0.0;

  let userInteracted = false;
  let audioAutoAttempted = false;
  let toastTimer: number | null = null;
  let lastPoseForClear: CatPose = physics.pose;

  let stageWidth = window.innerWidth;
  let stageHeight = window.innerHeight;

  function showToast(msg: string, durationMs = 1700): void {
    triggerToast.textContent = msg;
    triggerToast.classList.add('show');
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      triggerToast.classList.remove('show');
      toastTimer = null;
    }, durationMs);
  }

  function dismissWhisper(): void {
    if (!userInteracted) {
      userInteracted = true;
      whisper.classList.add('hidden');
    }
  }

  async function unlockAudioOnFirstTouch(): Promise<void> {
    if (audioAutoAttempted && audio.isEnabled) return;
    audioAutoAttempted = true;
    try {
      const ok = await audio.enable();
      soundBtn.setAttribute('aria-checked', String(ok));
    } catch {
      // User can tap sound icon manually
    }
  }

  // Universal iOS Safari & WeChat in-app browser first-touch audio unlock
  for (const evtName of ['touchstart', 'touchend', 'click'] as const) {
    window.addEventListener(
      evtName,
      () => {
        void unlockAudioOnFirstTouch();
      },
      { once: true, passive: true },
    );
  }

  function handleTriggerFeedback(ev: TriggerEvent): void {
    overlay.emitTrigger(ev);
    audio.trigger(ev);

    if (ev.type === 'flip_to_belly') {
      haptic([16, 26, 20]);
      showToast('翻肚皮啦~');
    } else if (ev.type === 'flip_to_back') {
      haptic([16, 24, 16]);
      showToast('翻回趴趴啦~');
    } else if (ev.type === 'rump_pat') {
      haptic(14);
    } else if (ev.type === 'bongo_combo') {
      haptic([16, 22, 18]);
      showToast('拍爽啦！屁股翘上天 ↑');
    } else if (ev.type === 'nose_boop') {
      haptic([10, 22, 10]);
      showToast('Boop! 🐽');
    } else if (ev.type === 'belly_trap') {
      haptic([20, 32, 20, 32, 24]);
      showToast('抱手踹脚! 🐾');
    } else if (ev.type === 'paw_grab') {
      haptic(12);
      showToast(ev.intensity > 0.85 ? '抓住小后脚啦~ 拽久了会缩脚哦' : '握住小前爪啦 🐾');
    } else if (ev.type === 'paw_yank') {
      haptic([24, 30, 18]);
      showToast('喵！把后脚抽回去啦 🐾');
    } else if (ev.type === 'tail_pull') {
      haptic(12);
      showToast('抓住小尾巴啦~');
    } else if (ev.type === 'tail_flick') {
      haptic(10);
    } else if (ev.type === 'wake_trill') {
      showToast('Brrrp~');
    }
  }

  function toStageNorm(clientX: number, clientY: number): { x: number; y: number } {
    const rect = stage.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1))),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(rect.height, 1))),
    };
  }

  const classifyCurrentZone = (x: number, y: number) =>
    gestures.classifyZone(
      x,
      y,
      physics.pose,
      physics.sizeScale,
      physics.chonkScale,
      demoCoat.renderMode,
      stageWidth / Math.max(stageHeight, 1),
    );

  // === PURE TOUCHSCREEN + TRACKPAD EVENTS (120Hz coalesced, zero-lag) ===
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('.corner-tools, .guide-sheet')) return;
    dismissWhisper();
    void unlockAudioOnFirstTouch();

    if (e.pointerType === 'touch') {
      stage.dataset.touch = 'true';
    } else {
      stage.dataset.touch = 'false';
    }

    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event
    }

    const pt = toStageNorm(e.clientX, e.clientY);
    controller.onPointerDown(e.pointerId, e.pointerType, pt.x, pt.y, physics.pose, classifyCurrentZone, {
      rightClick: e.button === 2,
      shiftKey: e.shiftKey,
    });
  });

  stage.addEventListener('pointermove', (e) => {
    if ((e.target as HTMLElement).closest('.corner-tools, .guide-sheet')) return;
    const isTouch = e.pointerType === 'touch';
    stage.dataset.touch = isTouch ? 'true' : 'false';

    // Use 120Hz coalesced events when available for ultra-crisp fur strokes!
    const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
    const list = samples.length > 0 ? samples : [e];
    const pressed = e.buttons > 0 || isTouch;

    for (const ev of list) {
      const pt = toStageNorm(ev.clientX, ev.clientY);
      controller.onPointerMove(e.pointerId, e.pointerType, pt.x, pt.y, pressed, physics.pose, {
        rightClick: (ev.buttons & 2) !== 0,
        shiftKey: ev.shiftKey,
      });
    }
  });

  const endPointer = (e: PointerEvent) => {
    const pt = toStageNorm(e.clientX, e.clientY);
    controller.onPointerUp(e.pointerId, e.pointerType, pt.x, pt.y, physics.pose);
  };

  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('pointerleave', (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') {
      controller.onPointerLeave();
    }
  });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  // Prevent iOS Safari elastic bounce scrolling on touchmove
  stage.addEventListener(
    'touchmove',
    (e) => {
      if (!(e.target as HTMLElement).closest('.guide-sheet')) {
        e.preventDefault();
      }
    },
    { passive: false },
  );

  // MacBook trackpad two-finger swipe UP / DOWN instantly flips the cat over!
  stage.addEventListener(
    'wheel',
    (e) => {
      if (!guideSheet.hidden) return;
      e.preventDefault();
      dismissWhisper();
      void unlockAudioOnFirstTouch();
      controller.onTrackpadWheel(e.deltaY, physics.pose);
    },
    { passive: false },
  );

  // Keyboard shortcuts for desktop (Space / F = flip, M = mute)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'f' || e.key === 'F' || e.code === 'Space') {
      e.preventDefault();
      dismissWhisper();
      void unlockAudioOnFirstTouch();
      controller.triggerFlipVisual();
      const ev = physics.flip();
      handleTriggerFeedback(ev);
    } else if (e.key === 'm' || e.key === 'M') {
      void soundBtn.click();
    } else if (e.key === 'Escape' && !guideSheet.hidden) {
      guideSheet.hidden = true;
      guideBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Minimal Corner Controls
  soundBtn.addEventListener('click', async () => {
    audioAutoAttempted = true;
    const on = await audio.toggle();
    soundBtn.setAttribute('aria-checked', String(on));
    showToast(on ? '呼噜声已开启' : '已静音', 1200);
  });

  guideBtn.addEventListener('click', () => {
    const nextHidden = !guideSheet.hidden;
    guideSheet.hidden = nextHidden;
    guideBtn.setAttribute('aria-expanded', String(!nextHidden));
  });

  guideClose.addEventListener('click', () => {
    guideSheet.hidden = true;
    guideBtn.setAttribute('aria-expanded', 'false');
  });

  guideSheet.addEventListener('click', (e) => {
    if (e.target === guideSheet) {
      guideSheet.hidden = true;
      guideBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Fullscreen responsive resize
  const resizeAll = () => {
    const rect = stage.getBoundingClientRect();
    stageWidth = Math.max(100, rect.width);
    stageHeight = Math.max(100, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.resize(stageWidth, stageHeight, dpr);
    overlay.resize(stageWidth, stageHeight, dpr);
  };
  const ro = new ResizeObserver(resizeAll);
  ro.observe(stage);
  window.addEventListener('resize', resizeAll);
  resizeAll();

  // === MAIN 60–120Hz RENDER & PHYSICS LOOP ===
  let lastFrameMs = performance.now();

  // Gentle rhythmic purr haptic thrum on Android phones when resting hand on a deeply purring cat!
  let purrHapticAcc = 0;

  function tick(nowMs: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    const stageAspect = stageWidth / Math.max(stageHeight, 1);
    const hands = controller.getActiveHands(nowMs, dt);
    const directEvents = controller.consumeEvents();

    const { events: zoneEvents, primaryZone, hitPawIndex } = gestures.evaluate(
      hands,
      physics.pose,
      physics.sizeScale,
      physics.chonkScale,
      demoCoat.renderMode,
      stageAspect,
      nowMs,
    );

    const emittedEvents = physics.step(
      dt,
      hands,
      [...directEvents, ...zoneEvents],
      primaryZone,
      hitPawIndex,
      stageAspect,
      nowMs,
      controller.rollPreview,
    );
    for (const ev of emittedEvents) {
      handleTriggerFeedback(ev);
    }

    if (physics.pose !== lastPoseForClear) {
      lastPoseForClear = physics.pose;
      renderer.clearFurField();
    }

    const snap = physics.snapshot();
    const maxScritch = hands.reduce((acc, h) => Math.max(acc, h.scritchEnergy), 0);

    purrHapticAcc += dt;
    if (snap.contactPressure > 0.4 && snap.purrLevel > 0.65 && purrHapticAcc > 1.35) {
      purrHapticAcc = 0;
      haptic(8);
    }

    // Always render our photorealistic full-sleeve hand (on phones touchLift keeps fingertips visible above thumb!)
    audio.update(snap, maxScritch);
    renderer.render(dt, nowMs / 1000, snap, demoCoat, hands, false, true);
    overlay.render(dt, hands, snap, false);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

main();
