import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ALL_STAGE_SCENES,
  CANONICAL_STATIC_KEYFRAME_SECONDS,
  LAYER_TO_SCENE_MAP,
  SCENE_META_MAP,
  createWorldStage,
  getSceneTelemetryAtTime,
  mapLayerToScene,
  projectIsoPoint,
  renderSceneFrame,
  type StageSceneId,
} from "../src/lib/x32-stage/engine";

interface RecordedCanvas {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  drawCalls: string[];
  texts: string[];
  colors: string[];
}

function createMockCanvas(width = 1280, height = 720): RecordedCanvas {
  const drawCalls: string[] = [];
  const texts: string[] = [];
  const colors: string[] = [];

  let fillStyleValue: string | CanvasGradient | CanvasPattern = "#07080a";
  let strokeStyleValue: string | CanvasGradient | CanvasPattern = "#f3f4f6";
  let globalAlphaValue = 1;
  let lineWidthValue = 1;
  let fontValue = "10px monospace";
  let textAlignValue: CanvasTextAlign = "left";
  let textBaselineValue: CanvasTextBaseline = "alphabetic";

  const makeGradient = () => {
    const grad = {
      addColorStop(offset: number, color: string) {
        colors.push(color);
        drawCalls.push(`stop:${offset.toFixed(2)}:${color}`);
      },
    };
    return grad as unknown as CanvasGradient;
  };

  const ctx = {
    get fillStyle() {
      return fillStyleValue;
    },
    set fillStyle(val: string | CanvasGradient | CanvasPattern) {
      fillStyleValue = val;
      if (typeof val === "string") colors.push(val);
    },
    get strokeStyle() {
      return strokeStyleValue;
    },
    set strokeStyle(val: string | CanvasGradient | CanvasPattern) {
      strokeStyleValue = val;
      if (typeof val === "string") colors.push(val);
    },
    get globalAlpha() {
      return globalAlphaValue;
    },
    set globalAlpha(val: number) {
      globalAlphaValue = val;
    },
    get lineWidth() {
      return lineWidthValue;
    },
    set lineWidth(val: number) {
      lineWidthValue = val;
    },
    get font() {
      return fontValue;
    },
    set font(val: string) {
      fontValue = val;
    },
    get textAlign() {
      return textAlignValue;
    },
    set textAlign(val: CanvasTextAlign) {
      textAlignValue = val;
    },
    get textBaseline() {
      return textBaselineValue;
    },
    set textBaseline(val: CanvasTextBaseline) {
      textBaselineValue = val;
    },
    save: () => drawCalls.push("save"),
    restore: () => drawCalls.push("restore"),
    setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) =>
      drawCalls.push(`setTransform:${a},${b},${c},${d},${e},${f}`),
    setLineDash: (segments: number[]) => drawCalls.push(`dash:${segments.join(",")}`),
    beginPath: () => drawCalls.push("beginPath"),
    closePath: () => drawCalls.push("closePath"),
    moveTo: (x: number, y: number) => drawCalls.push(`moveTo:${x.toFixed(2)},${y.toFixed(2)}`),
    lineTo: (x: number, y: number) => drawCalls.push(`lineTo:${x.toFixed(2)},${y.toFixed(2)}`),
    arc: (x: number, y: number, r: number) => drawCalls.push(`arc:${x.toFixed(2)},${y.toFixed(2)},${r.toFixed(2)}`),
    fillRect: (x: number, y: number, w: number, h: number) =>
      drawCalls.push(`fillRect:${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)}`),
    strokeRect: (x: number, y: number, w: number, h: number) =>
      drawCalls.push(`strokeRect:${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)}`),
    fill: () => drawCalls.push("fill"),
    stroke: () => drawCalls.push("stroke"),
    fillText: (text: string, x: number, y: number) => {
      texts.push(text);
      drawCalls.push(`fillText:${text}@${x.toFixed(1)},${y.toFixed(1)}`);
    },
    createRadialGradient: () => makeGradient(),
    createLinearGradient: () => makeGradient(),
  } as unknown as CanvasRenderingContext2D;

  const canvas = {
    width,
    height,
    clientWidth: width,
    clientHeight: height,
    getBoundingClientRect: () => ({
      width,
      height,
      top: 0,
      left: 0,
      right: width,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
    getContext: (kind: string) => (kind === "2d" ? ctx : null),
  } as unknown as HTMLCanvasElement;

  return { canvas, ctx, drawCalls, texts, colors };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("x32-stage deterministic architectural depth engine", () => {
  it("maps all StackLayerId variants and aliases to 4 distinct bespoke scenes", () => {
    expect(LAYER_TO_SCENE_MAP["self-loop"]).toBe("self-loop-gate");
    expect(LAYER_TO_SCENE_MAP["skills-system"]).toBe("skills-routing-dag");
    expect(LAYER_TO_SCENE_MAP.skills).toBe("skills-routing-dag");
    expect(LAYER_TO_SCENE_MAP.argus).toBe("argus-jev-tree");
    expect(LAYER_TO_SCENE_MAP["agent-dao"]).toBe("agent-dao-structure");

    const cases: Array<[string, StageSceneId]> = [
      ["self-loop", "self-loop-gate"],
      ["01", "self-loop-gate"],
      ["#agentic-stack-self-loop", "self-loop-gate"],
      ["skills-system", "skills-routing-dag"],
      ["skills", "skills-routing-dag"],
      ["skills-system-guide", "skills-routing-dag"],
      ["02", "skills-routing-dag"],
      ["#stack-tab-skills-system", "skills-routing-dag"],
      ["argus", "argus-jev-tree"],
      ["03", "argus-jev-tree"],
      ["#agentic-stack-argus", "argus-jev-tree"],
      ["agent-dao", "agent-dao-structure"],
      ["agent-dao-public", "agent-dao-structure"],
      ["04", "agent-dao-structure"],
      ["#agentic-stack-agent-dao", "agent-dao-structure"],
    ];

    for (const [input, expected] of cases) {
      expect(mapLayerToScene(input), input).toBe(expected);
    }

    const uniqueLayerScenes = new Set([
      mapLayerToScene("self-loop"),
      mapLayerToScene("skills-system"),
      mapLayerToScene("argus"),
      mapLayerToScene("agent-dao"),
    ]);
    expect(uniqueLayerScenes.size).toBe(4);
  });

  it("produces deeply identical telemetry and draw commands across repeated renders for all 5 scenes", () => {
    const renderedSignatureByScene = new Map<StageSceneId, string>();

    for (const sceneId of ALL_STAGE_SCENES) {
      const snapA = getSceneTelemetryAtTime(sceneId, CANONICAL_STATIC_KEYFRAME_SECONDS);
      const snapB = getSceneTelemetryAtTime(sceneId, CANONICAL_STATIC_KEYFRAME_SECONDS);
      expect(snapA).toEqual(snapB);
      expect(snapA.bpm).toBe(72);
      expect(snapA.beatPhase).toBeGreaterThanOrEqual(0);
      expect(snapA.beatPhase).toBeLessThan(1);

      const first = createMockCanvas(1280, 720);
      const second = createMockCanvas(1280, 720);
      const outA = renderSceneFrame(first.ctx, 1280, 720, sceneId, CANONICAL_STATIC_KEYFRAME_SECONDS);
      const outB = renderSceneFrame(second.ctx, 1280, 720, sceneId, CANONICAL_STATIC_KEYFRAME_SECONDS);

      expect(outA).toEqual(outB);
      expect(first.drawCalls.length).toBeGreaterThan(80);
      expect(first.drawCalls).toEqual(second.drawCalls);
      expect(first.texts.length).toBeGreaterThan(2);

      renderedSignatureByScene.set(sceneId, first.texts.join("|"));
    }

    expect(new Set(renderedSignatureByScene.values()).size).toBe(5);
  });

  it("projects 3-plane depth ordering, focal alignment right/center/split, and z-parallax cleanly", () => {
    const heroCamera = SCENE_META_MAP["self-loop-gate"].camera;
    const originRight = projectIsoPoint(heroCamera.worldX, heroCamera.worldY, 0, heroCamera, 1000, 600, "right");
    expect(originRight.x).toBeGreaterThanOrEqual(640);
    expect(originRight.x).toBeLessThanOrEqual(700);

    const originCenter = projectIsoPoint(heroCamera.worldX, heroCamera.worldY, 0, heroCamera, 1000, 600, "center");
    expect(originCenter.x).toBeCloseTo(500, 2);

    const lowZ = projectIsoPoint(0, 0, 0, heroCamera, 1000, 600, "center");
    const highZ = projectIsoPoint(0, 0, 1.2, heroCamera, 1000, 600, "center");
    expect(highZ.y).toBeLessThan(lowZ.y);
    expect(highZ.scale).toBeGreaterThan(lowZ.scale);

    const z0NoShift = projectIsoPoint(0, 0, 0, heroCamera, 1000, 600, "center", { x: 0, y: 0 });
    const z0Shifted = projectIsoPoint(0, 0, 0, heroCamera, 1000, 600, "center", { x: 1, y: 0 });
    const z2NoShift = projectIsoPoint(0, 0, 1.2, heroCamera, 1000, 600, "center", { x: 0, y: 0 });
    const z2Shifted = projectIsoPoint(0, 0, 1.2, heroCamera, 1000, 600, "center", { x: 1, y: 0 });
    expect(z2Shifted.x - z2NoShift.x).toBeGreaterThan((z0Shifted.x - z0NoShift.x) * 3.5);

    const splitCamera = SCENE_META_MAP["thesis-entropy-vs-order"].camera;
    const leftPanePt = projectIsoPoint(-2.2, 0, 0.5, splitCamera, 1200, 640, "split");
    const rightPanePt = projectIsoPoint(2.2, 0, 0.5, splitCamera, 1200, 640, "split");
    expect(leftPanePt.x).toBeLessThan(600);
    expect(rightPanePt.x).toBeGreaterThan(600);
  });

  it("freezes at canonical static keyframe under reducedMotion and still supports scene switching", () => {
    const rafSpy = vi.fn(() => 1);
    vi.stubGlobal("requestAnimationFrame", rafSpy);

    const mock = createMockCanvas(1280, 720);
    const changes: StageSceneId[] = [];
    const controller = createWorldStage(mock.canvas, {
      initialScene: "self-loop-gate",
      focalAlign: "right",
      reducedMotion: true,
      onSceneChange: (snap) => changes.push(snap.sceneId),
    });

    expect(controller.isPaused()).toBe(true);
    expect(rafSpy).not.toHaveBeenCalled();

    const initial = controller.getSnapshot();
    const expectedCanonical = getSceneTelemetryAtTime("self-loop-gate", CANONICAL_STATIC_KEYFRAME_SECONDS);
    expect(initial).toEqual(expectedCanonical);

    controller.setPaused(false);
    expect(controller.isPaused()).toBe(true);
    expect(rafSpy).not.toHaveBeenCalled();

    const switched = controller.setLayerScene("argus");
    expect(switched.sceneId).toBe("argus-jev-tree");
    expect(changes).toEqual(["argus-jev-tree"]);

    const manualA = controller.renderAtTime(CANONICAL_STATIC_KEYFRAME_SECONDS);
    const manualB = controller.renderAtTime(CANONICAL_STATIC_KEYFRAME_SECONDS);
    expect(manualA).toEqual(manualB);

    controller.destroy();
  });

  it("honors setPaused, IntersectionObserver offscreen pause, ResizeObserver, and cleans up on destroy", () => {
    const scheduled = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    const cancelSpy = vi.fn((id: number) => {
      scheduled.delete(id);
    });
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      const id = nextId++;
      scheduled.set(id, cb);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", cancelSpy);

    let intersectionCallback: IntersectionObserverCallback | null = null;
    const intersectionDisconnect = vi.fn();
    class FakeIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        intersectionCallback = cb;
      }
      observe() {}
      disconnect() {
        intersectionDisconnect();
      }
    }

    const resizeDisconnect = vi.fn();
    class FakeResizeObserver {
      observe() {}
      disconnect() {
        resizeDisconnect();
      }
    }

    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);

    const mock = createMockCanvas(1024, 600);
    const controller = createWorldStage(mock.canvas, {
      initialScene: "self-loop-gate",
      reducedMotion: false,
      autoCycleMs: 0,
    });

    expect(controller.isPaused()).toBe(false);
    expect(scheduled.size).toBe(1);

    const firstCb = Array.from(scheduled.values())[0]!;
    scheduled.clear();
    firstCb(1000);
    const secondCb = Array.from(scheduled.values())[0]!;
    scheduled.clear();
    secondCb(1050);

    const advancedSnap = controller.getSnapshot();
    expect(advancedSnap.beatPhase).not.toBe(getSceneTelemetryAtTime("self-loop-gate", CANONICAL_STATIC_KEYFRAME_SECONDS).beatPhase);

    intersectionCallback!([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
    expect(scheduled.size).toBe(0);

    intersectionCallback!([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    expect(scheduled.size).toBe(1);

    controller.setPaused(true);
    expect(controller.isPaused()).toBe(true);
    expect(scheduled.size).toBe(0);

    const pausedSnap = controller.getSnapshot();
    controller.setPointerOffset(0.5, -0.25);
    expect(controller.getSnapshot()).toEqual(pausedSnap);

    const nextSnap = controller.nextScene();
    expect(nextSnap.sceneId).toBe("skills-routing-dag");

    controller.destroy();
    expect(intersectionDisconnect).toHaveBeenCalledTimes(1);
    expect(resizeDisconnect).toHaveBeenCalledTimes(1);
    expect(controller.isPaused()).toBe(true);
    expect(scheduled.size).toBe(0);
  });

  it("enforces zero banned neon hexes, zero HUD tokens, and zero Math.random across all stage modules", () => {
    const bannedHexes = ["00f0ff", "ff4d00", "00ff9d", "ff2e4c", "6366f1"].map((hex) => `#${hex}`);
    const bannedRgbPattern = /rgba?\(\s*(?:0[\s,]+240[\s,]+255|255[\s,]+77[\s,]+0)/i;
    const bannedHudPattern = /hud-frame|telemetry-grid|OPC-DECK|SYS\.ONLINE|COFFEE\s+MODE/i;
    const stageFiles = [
      "src/lib/x32-stage/types.ts",
      "src/lib/x32-stage/primitives.ts",
      "src/lib/x32-stage/scenes.ts",
      "src/lib/x32-stage/scenes-ideas.ts",
      "src/lib/x32-stage/engine.ts",
    ];

    for (const relPath of stageFiles) {
      const source = readFileSync(resolve(process.cwd(), relPath), "utf8");
      const lower = source.toLowerCase();
      for (const hex of bannedHexes) {
        expect(lower, `${relPath} contains banned hex ${hex}`).not.toContain(hex);
      }
      expect(source, relPath).not.toMatch(bannedRgbPattern);
      expect(source, relPath).not.toMatch(bannedHudPattern);
      expect(source, relPath).not.toContain("Math.random");
    }

    for (const sceneId of ALL_STAGE_SCENES) {
      const mock = createMockCanvas(1280, 720);
      renderSceneFrame(mock.ctx, 1280, 720, sceneId, CANONICAL_STATIC_KEYFRAME_SECONDS);
      for (const color of mock.colors) {
        const lower = color.toLowerCase();
        for (const hex of bannedHexes) {
          expect(lower, `${sceneId} emitted banned color ${hex}`).not.toContain(hex);
        }
        expect(color, `${sceneId} emitted banned rgba`).not.toMatch(bannedRgbPattern);
      }
    }
  });
});
