import { PALETTE, clamp, computeBeatPhase, easeOutCubicBezier, lerp, projectIsoPoint } from "./primitives";
import { getSelfLoopGateState, renderSelfLoopGateScene, renderThesisEntropyVsOrderScene } from "./scenes";
import { renderAgentDaoStructureScene, renderArgusJevTreeScene, renderSkillsRoutingDagScene } from "./scenes-ideas";
import {
  ALL_STAGE_SCENES,
  CANONICAL_STATIC_KEYFRAME_SECONDS,
  DEFAULT_SCENE_ORDER,
  LAYER_TO_SCENE_MAP,
  SCENE_META_MAP,
  SCENE_TRANSITION_SECONDS,
  STAGE_BPM,
  type CameraPose,
  type GateStatusCode,
  type Point2D,
  type PointerOffset,
  type SceneTelemetrySnapshot,
  type StackLayerId,
  type StageFocalAlign,
  type StageRenderContext,
  type StageSceneId,
  type WorldStageController,
  type WorldStageOptions,
} from "./types";

export {
  ALL_STAGE_SCENES,
  CANONICAL_STATIC_KEYFRAME_SECONDS,
  DEFAULT_SCENE_ORDER,
  LAYER_TO_SCENE_MAP,
  SCENE_META_MAP,
  SCENE_TRANSITION_SECONDS,
  STAGE_BPM,
  projectIsoPoint,
};

export type {
  CameraPose,
  GateStatusCode,
  Point2D,
  PointerOffset,
  SceneTelemetrySnapshot,
  StackLayerId,
  StageFocalAlign,
  StageSceneId,
  WorldStageController,
  WorldStageOptions,
};

const LAYER_ALIAS_MAP: Readonly<Record<string, StageSceneId>> = {
  "self-loop": "self-loop-gate",
  "self-loop-gate": "self-loop-gate",
  "01": "self-loop-gate",
  "1": "self-loop-gate",
  l1: "self-loop-gate",
  "skills-system": "skills-routing-dag",
  skills: "skills-routing-dag",
  "skills-system-guide": "skills-routing-dag",
  "best-practice-for-skills-system": "skills-routing-dag",
  "skills-routing-dag": "skills-routing-dag",
  "02": "skills-routing-dag",
  "2": "skills-routing-dag",
  l2: "skills-routing-dag",
  argus: "argus-jev-tree",
  "argus-jev-tree": "argus-jev-tree",
  "03": "argus-jev-tree",
  "3": "argus-jev-tree",
  l3: "argus-jev-tree",
  "agent-dao": "agent-dao-structure",
  "agent-dao-public": "agent-dao-structure",
  "agent-dao-structure": "agent-dao-structure",
  "04": "agent-dao-structure",
  "4": "agent-dao-structure",
  l4: "agent-dao-structure",
  thesis: "thesis-entropy-vs-order",
  "thesis-entropy-vs-order": "thesis-entropy-vs-order",
  "chaos-to-order": "thesis-entropy-vs-order",
};

export function mapLayerToScene(layerId: string): StageSceneId {
  const normalized = layerId
    .trim()
    .toLowerCase()
    .replace(/^#/, "")
    .replace(/^(?:agentic-stack-|stack-tab-)/, "");
  return LAYER_ALIAS_MAP[normalized] ?? "self-loop-gate";
}

function cameraAtTime(sceneId: StageSceneId, seconds: number): CameraPose {
  const base = SCENE_META_MAP[sceneId].camera;
  const microBreath = sceneId === "thesis-entropy-vs-order" ? 0 : Math.sin(seconds * 0.42);
  const microTilt = Math.cos(seconds * 0.34);
  return {
    worldX: base.worldX,
    worldY: base.worldY,
    zoom: base.zoom,
    pitchDeg: Number((base.pitchDeg + microTilt * 0.35).toFixed(4)),
    yawDeg: Number((base.yawDeg + microBreath * 0.55).toFixed(4)),
  };
}

function interpolateCamera(from: CameraPose, to: CameraPose, t: number): CameraPose {
  return {
    worldX: lerp(from.worldX, to.worldX, t),
    worldY: lerp(from.worldY, to.worldY, t),
    zoom: lerp(from.zoom, to.zoom, t),
    pitchDeg: lerp(from.pitchDeg, to.pitchDeg, t),
    yawDeg: lerp(from.yawDeg, to.yawDeg, t),
  };
}

export function getSceneTelemetryAtTime(sceneId: StageSceneId, seconds: number): SceneTelemetrySnapshot {
  const meta = SCENE_META_MAP[sceneId];
  const beatPhase = computeBeatPhase(seconds, STAGE_BPM);
  const gateStatus: GateStatusCode =
    sceneId === "self-loop-gate" ? getSelfLoopGateState(seconds).gateStatus : meta.defaultGateStatus;
  return {
    sceneId: meta.sceneId,
    index: meta.index,
    code: meta.code,
    labelEn: meta.labelEn,
    labelZh: meta.labelZh,
    axiomEn: meta.axiomEn,
    axiomZh: meta.axiomZh,
    camera: cameraAtTime(sceneId, seconds),
    bpm: STAGE_BPM,
    beatPhase: Number(beatPhase.toFixed(6)),
    activeTracks: meta.activeTracks,
    gateStatus,
  };
}

function dispatchSceneRenderer(sceneId: StageSceneId, rc: StageRenderContext): void {
  switch (sceneId) {
    case "self-loop-gate":
      renderSelfLoopGateScene(rc);
      return;
    case "skills-routing-dag":
      renderSkillsRoutingDagScene(rc);
      return;
    case "argus-jev-tree":
      renderArgusJevTreeScene(rc);
      return;
    case "agent-dao-structure":
      renderAgentDaoStructureScene(rc);
      return;
    case "thesis-entropy-vs-order":
      renderThesisEntropyVsOrderScene(rc);
      return;
  }
}

export function renderSceneFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sceneId: StageSceneId,
  seconds: number,
  focalAlign: StageFocalAlign = sceneId === "thesis-entropy-vs-order" ? "split" : "center",
  pointerOffset: PointerOffset = { x: 0, y: 0 },
): SceneTelemetrySnapshot {
  const snapshot = getSceneTelemetryAtTime(sceneId, seconds);
  dispatchSceneRenderer(sceneId, {
    ctx,
    width,
    height,
    camera: snapshot.camera,
    focalAlign,
    seconds,
    beatPhase: snapshot.beatPhase,
    pointer: { x: clamp(pointerOffset.x, -1, 1), y: clamp(pointerOffset.y, -1, 1) },
    alpha: 1,
    clearBackdrop: true,
  });
  return snapshot;
}

function detectReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getDevicePixelRatio(): number {
  return typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
}

function resolveCanvasLogicalSize(canvas: HTMLCanvasElement): { width: number; height: number } {
  const rect = typeof canvas.getBoundingClientRect === "function" ? canvas.getBoundingClientRect() : null;
  const width = rect && rect.width > 0 ? rect.width : canvas.clientWidth || canvas.width || 1280;
  const height = rect && rect.height > 0 ? rect.height : canvas.clientHeight || canvas.height || 720;
  return { width: Math.max(1, width), height: Math.max(1, height) };
}

export function createWorldStage(canvas: HTMLCanvasElement, options: WorldStageOptions = {}): WorldStageController {
  const ctx = canvas.getContext("2d");
  const initialScene: StageSceneId = options.initialScene ?? "self-loop-gate";
  const sceneOrder: readonly StageSceneId[] =
    options.sceneOrder && options.sceneOrder.length > 0 ? options.sceneOrder : DEFAULT_SCENE_ORDER;
  const autoCycleMs = Math.max(0, options.autoCycleMs ?? 0);
  const focalAlign: StageFocalAlign =
    options.focalAlign ?? (initialScene === "thesis-entropy-vs-order" ? "split" : "center");
  const hasExplicitReducedMotion = typeof options.reducedMotion === "boolean";

  let reducedMotion = hasExplicitReducedMotion ? Boolean(options.reducedMotion) : detectReducedMotion();
  let activeScene: StageSceneId = initialScene;
  let prevScene: StageSceneId | null = null;
  let prevCamera: CameraPose | null = null;
  let transitionElapsed = SCENE_TRANSITION_SECONDS;
  let userPaused = reducedMotion;
  let isIntersecting = true;
  let destroyed = false;
  let currentSeconds = CANONICAL_STATIC_KEYFRAME_SECONDS;
  let autoCycleAccumulatorMs = 0;
  let rafId: number | null = null;
  let lastFrameTimestamp: number | null = null;
  let logicalWidth = 1280;
  let logicalHeight = 720;
  let currentDpr = getDevicePixelRatio();
  let lastNotifiedScene: StageSceneId = activeScene;
  let lastNotifiedGateStatus: GateStatusCode = getSceneTelemetryAtTime(activeScene, currentSeconds).gateStatus;
  const targetPointer: PointerOffset = { x: 0, y: 0 };
  const currentPointer: PointerOffset = { x: 0, y: 0 };

  function notifyIfChanged(snapshot: SceneTelemetrySnapshot): void {
    if (snapshot.sceneId === lastNotifiedScene && snapshot.gateStatus === lastNotifiedGateStatus) return;
    lastNotifiedScene = snapshot.sceneId;
    lastNotifiedGateStatus = snapshot.gateStatus;
    options.onSceneChange?.(snapshot);
  }

  function syncCanvasSize(): void {
    const size = resolveCanvasLogicalSize(canvas);
    const dpr = getDevicePixelRatio();
    logicalWidth = size.width;
    logicalHeight = size.height;
    currentDpr = dpr;
    const pixelW = Math.max(1, Math.round(logicalWidth * dpr));
    const pixelH = Math.max(1, Math.round(logicalHeight * dpr));
    if (canvas.width !== pixelW) canvas.width = pixelW;
    if (canvas.height !== pixelH) canvas.height = pixelH;
  }

  function paintFrame(seconds: number, pointer: PointerOffset, allowTransition: boolean): SceneTelemetrySnapshot {
    const snapshot = getSceneTelemetryAtTime(activeScene, seconds);
    if (!ctx) return snapshot;
    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);

    const transitioning =
      allowTransition && !reducedMotion && prevScene !== null && prevCamera !== null && transitionElapsed < SCENE_TRANSITION_SECONDS;

    if (transitioning && prevScene && prevCamera) {
      const u = easeOutCubicBezier(transitionElapsed / SCENE_TRANSITION_SECONDS);
      const blendedCamera = interpolateCamera(prevCamera, snapshot.camera, u);
      const beatPhase = computeBeatPhase(seconds, STAGE_BPM);
      ctx.fillStyle = PALETTE.ground;
      ctx.fillRect(0, 0, logicalWidth, logicalHeight);
      const shared = { ctx, width: logicalWidth, height: logicalHeight, camera: blendedCamera, focalAlign, seconds, beatPhase, pointer, clearBackdrop: false };
      dispatchSceneRenderer(prevScene, { ...shared, alpha: 1 - u });
      dispatchSceneRenderer(activeScene, { ...shared, alpha: u });
      return { ...snapshot, camera: blendedCamera };
    }

    if (transitionElapsed >= SCENE_TRANSITION_SECONDS) {
      prevScene = null;
      prevCamera = null;
    }
    return renderSceneFrame(ctx, logicalWidth, logicalHeight, activeScene, seconds, focalAlign, pointer);
  }

  function stopLoop(): void {
    if (rafId !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    rafId = null;
    lastFrameTimestamp = null;
  }

  const shouldAnimate = (): boolean =>
    !destroyed && !reducedMotion && !userPaused && isIntersecting && typeof requestAnimationFrame === "function";

  function nextOrderedScene(current: StageSceneId): StageSceneId {
    const idx = sceneOrder.indexOf(current);
    return sceneOrder[idx >= 0 ? (idx + 1) % sceneOrder.length : 0]!;
  }

  function advanceToScene(scene: StageSceneId, emitChange: boolean): SceneTelemetrySnapshot {
    if (destroyed || scene === activeScene) return getSceneTelemetryAtTime(activeScene, currentSeconds);
    const previousSnapshot = getSceneTelemetryAtTime(activeScene, currentSeconds);
    prevScene = activeScene;
    prevCamera = previousSnapshot.camera;
    activeScene = scene;
    autoCycleAccumulatorMs = 0;
    const instantSwitch = reducedMotion || userPaused;
    transitionElapsed = instantSwitch ? SCENE_TRANSITION_SECONDS : 0;
    const nextSnapshot = paintFrame(currentSeconds, instantSwitch ? targetPointer : currentPointer, !instantSwitch);
    if (emitChange) {
      notifyIfChanged(nextSnapshot);
    } else {
      lastNotifiedScene = nextSnapshot.sceneId;
      lastNotifiedGateStatus = nextSnapshot.gateStatus;
    }
    return nextSnapshot;
  }

  function stepFrame(timestamp: number): void {
    rafId = null;
    if (!shouldAnimate()) {
      lastFrameTimestamp = null;
      return;
    }
    if (lastFrameTimestamp === null) lastFrameTimestamp = timestamp;
    const deltaMs = clamp(timestamp - lastFrameTimestamp, 0, 100);
    lastFrameTimestamp = timestamp;
    const deltaSec = deltaMs / 1000;
    currentSeconds += deltaSec;

    if (transitionElapsed < SCENE_TRANSITION_SECONDS) {
      transitionElapsed = Math.min(SCENE_TRANSITION_SECONDS, transitionElapsed + deltaSec);
    }
    const damping = clamp(deltaSec * 7.5, 0, 1);
    currentPointer.x = lerp(currentPointer.x, targetPointer.x, damping);
    currentPointer.y = lerp(currentPointer.y, targetPointer.y, damping);

    if (autoCycleMs > 0) {
      autoCycleAccumulatorMs += deltaMs;
      if (autoCycleAccumulatorMs >= autoCycleMs) {
        autoCycleAccumulatorMs = 0;
        advanceToScene(nextOrderedScene(activeScene), true);
      }
    }

    notifyIfChanged(paintFrame(currentSeconds, currentPointer, true));
    if (shouldAnimate()) rafId = requestAnimationFrame(stepFrame);
  }

  function startLoop(): void {
    if (!shouldAnimate() || rafId !== null) return;
    lastFrameTimestamp = null;
    rafId = requestAnimationFrame(stepFrame);
  }

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => {
      if (destroyed) return;
      syncCanvasSize();
      paintFrame(currentSeconds, reducedMotion ? targetPointer : currentPointer, !reducedMotion);
    });
    resizeObserver.observe(canvas);
  }

  let intersectionObserver: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (destroyed) return;
        const entry = entries[entries.length - 1];
        if (!entry) return;
        isIntersecting = entry.isIntersecting;
        if (isIntersecting) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(canvas);
  }

  let mediaQuery: MediaQueryList | null = null;
  const handleMotionChange = (event: MediaQueryListEvent): void => {
    if (destroyed || hasExplicitReducedMotion) return;
    reducedMotion = event.matches;
    if (reducedMotion) {
      userPaused = true;
      currentSeconds = CANONICAL_STATIC_KEYFRAME_SECONDS;
      stopLoop();
      notifyIfChanged(paintFrame(currentSeconds, targetPointer, false));
    } else {
      userPaused = false;
      startLoop();
    }
  };
  if (!hasExplicitReducedMotion && typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (typeof mediaQuery.addEventListener === "function") mediaQuery.addEventListener("change", handleMotionChange);
  }

  syncCanvasSize();
  paintFrame(currentSeconds, targetPointer, false);
  startLoop();

  return {
    setScene: (scene) => advanceToScene(scene, true),
    setLayerScene: (layerId) => advanceToScene(mapLayerToScene(layerId), true),
    nextScene: () => advanceToScene(nextOrderedScene(activeScene), true),
    getSnapshot: () => getSceneTelemetryAtTime(activeScene, currentSeconds),
    setPaused(paused: boolean): void {
      if (destroyed) return;
      userPaused = reducedMotion ? true : paused;
      if (userPaused) stopLoop();
      else startLoop();
    },
    isPaused: () => destroyed || reducedMotion || userPaused,
    setPointerOffset(normX: number, normY: number): void {
      if (destroyed) return;
      targetPointer.x = clamp(normX, -1, 1);
      targetPointer.y = clamp(normY, -1, 1);
      if (reducedMotion || userPaused) {
        currentPointer.x = targetPointer.x;
        currentPointer.y = targetPointer.y;
        paintFrame(currentSeconds, currentPointer, false);
      }
    },
    renderAtTime(seconds: number): SceneTelemetrySnapshot {
      if (destroyed) return getSceneTelemetryAtTime(activeScene, currentSeconds);
      currentSeconds = seconds;
      currentPointer.x = targetPointer.x;
      currentPointer.y = targetPointer.y;
      const snapshot = paintFrame(seconds, currentPointer, false);
      notifyIfChanged(snapshot);
      return snapshot;
    },
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (mediaQuery && typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleMotionChange);
      }
    },
  };
}
