import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { StackCopy, StackLayer, StackLayerId } from "../lib/stack";
import {
  clearPendingLayerSelection,
  consumePendingLayerSelection,
  copyCommandToClipboard,
  parseLayerFromHash,
  STACK_EVENT,
  type PendingLayerRequest,
} from "../lib/stack-selection";
import {
  CANONICAL_STATIC_KEYFRAME_SECONDS,
  createWorldStage,
  getSceneTelemetryAtTime,
  type GateStatusCode,
  type SceneTelemetrySnapshot,
  type StageSceneId,
  type WorldStageController,
} from "../lib/x32-stage/engine";

type AgenticStackProps = { copy: StackCopy; layers: StackLayer[] };
type CopyFeedback = { id: StackLayerId; state: "copied" | "failed" };
type StageTelemetryState = { sceneId: StageSceneId; gateStatus: GateStatusCode };

const PANEL_ID = "stack-inspector-panel";

function selectNodeText(el: HTMLElement | null) {
  if (!el || typeof window === "undefined" || typeof document === "undefined") return;
  try {
    const selection = window.getSelection?.();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
  } catch {}
}

function gateBadgeTone(status: GateStatusCode): string {
  if (status === "REJECT_LOOPBACK") return "is-reject";
  if (status === "VERIFIED_MERGE" || status === "ROUTING_LOCKED") return "is-pass";
  return "is-accent";
}

export default function AgenticStack({ copy, layers }: AgenticStackProps) {
  const initialLayer = layers[0];
  const initialScene = initialLayer?.ideaMeta.sceneId ?? "self-loop-gate";
  const [activeId, setActiveId] = useState<StackLayerId>(initialLayer?.id ?? "self-loop");
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback | null>(null);
  const [stageTelemetry, setStageTelemetry] = useState<StageTelemetryState>(() => ({
    sceneId: initialScene,
    gateStatus: getSceneTelemetryAtTime(initialScene, CANONICAL_STATIC_KEYFRAME_SECONDS).gateStatus,
  }));
  const [stagePaused, setStagePaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const codeRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<WorldStageController | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const copySeqRef = useRef(0);
  const activeIdRef = useRef<StackLayerId>(activeId);
  const isMountedRef = useRef(true);
  const pendingFocusIdRef = useRef<StackLayerId | null>(null);

  activeIdRef.current = activeId;

  const activeIndex = Math.max(0, layers.findIndex((layer) => layer.id === activeId));
  const activeLayer = layers[activeIndex] ?? layers[0];
  const activeSceneId = activeLayer.ideaMeta.sceneId;

  useEffect(() => {
    isMountedRef.current = true;
    const validIds = layers.map((layer) => layer.id);

    const applySelection = (targetId: StackLayerId, shouldFocus: boolean) => {
      if (targetId !== activeIdRef.current) {
        copySeqRef.current += 1;
        setCopyFeedback(null);
      }
      if (shouldFocus) pendingFocusIdRef.current = targetId;
      activeIdRef.current = targetId;
      setActiveId((current) => {
        if (current === targetId && shouldFocus) {
          const idx = layers.findIndex((layer) => layer.id === targetId);
          if (idx >= 0) {
            tabRefs.current[idx]?.focus({ preventScroll: true });
            pendingFocusIdRef.current = null;
          }
        }
        return targetId;
      });
    };

    const initial = consumePendingLayerSelection(validIds);
    if (initial) applySelection(initial.id, initial.focus);

    const onSelectLayer = (event: Event) => {
      const detail = (event as CustomEvent<Partial<PendingLayerRequest>>).detail;
      if (detail?.id && validIds.includes(detail.id)) {
        clearPendingLayerSelection();
        applySelection(detail.id, detail.focus !== false);
      }
    };

    const onHashChange = () => {
      const fromHash = parseLayerFromHash(window.location.hash, validIds);
      if (fromHash) {
        clearPendingLayerSelection();
        applySelection(fromHash, true);
      }
    };

    window.addEventListener(STACK_EVENT, onSelectLayer);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      isMountedRef.current = false;
      window.removeEventListener(STACK_EVENT, onSelectLayer);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [layers]);

  useEffect(() => {
    if (pendingFocusIdRef.current !== activeId) return;
    const idx = layers.findIndex((layer) => layer.id === activeId);
    if (idx >= 0) tabRefs.current[idx]?.focus({ preventScroll: true });
    pendingFocusIdRef.current = null;
  }, [activeId, layers]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motionQuery =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const syncSnapshot = (snap: SceneTelemetrySnapshot) => {
      if (!isMountedRef.current) return;
      setStageTelemetry((prev) =>
        prev.sceneId === snap.sceneId && prev.gateStatus === snap.gateStatus
          ? prev
          : { sceneId: snap.sceneId, gateStatus: snap.gateStatus },
      );
    };

    const targetLayer = layers.find((layer) => layer.id === activeIdRef.current) ?? layers[0];
    const controller = createWorldStage(canvas, {
      initialScene: targetLayer?.ideaMeta.sceneId ?? "self-loop-gate",
      focalAlign: "center",
      autoCycleMs: 0,
      onSceneChange: syncSnapshot,
    });
    stageRef.current = controller;
    syncSnapshot(controller.getSnapshot());
    setReducedMotion(Boolean(motionQuery?.matches));
    setStagePaused(controller.isPaused());

    const handleMotionChange = () => {
      const isReduced = Boolean(motionQuery?.matches);
      setReducedMotion(isReduced);
      if (isReduced) syncSnapshot(controller.renderAtTime(CANONICAL_STATIC_KEYFRAME_SECONDS));
      setStagePaused(controller.isPaused());
    };
    motionQuery?.addEventListener?.("change", handleMotionChange);

    const statusPollId = window.setInterval(() => {
      if (!isMountedRef.current || controller.isPaused()) return;
      syncSnapshot(controller.getSnapshot());
    }, 320);

    return () => {
      window.clearInterval(statusPollId);
      motionQuery?.removeEventListener?.("change", handleMotionChange);
      controller.destroy();
      if (stageRef.current === controller) stageRef.current = null;
    };
  }, [layers]);

  useEffect(() => {
    const controller = stageRef.current;
    if (!controller) return;
    const snap = controller.setLayerScene(activeLayer.id);
    setStageTelemetry({ sceneId: snap.sceneId, gateStatus: snap.gateStatus });
  }, [activeLayer.id]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  function selectLayer(nextId: StackLayerId, focusTab = false) {
    if (nextId !== activeIdRef.current) {
      copySeqRef.current += 1;
      setCopyFeedback(null);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    }
    if (focusTab) pendingFocusIdRef.current = nextId;
    activeIdRef.current = nextId;
    setActiveId(nextId);
  }

  function activateIndex(nextIndex: number) {
    const next = layers[(nextIndex + layers.length) % layers.length];
    if (next) selectLayer(next.id, true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      activateIndex(index + 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      activateIndex(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      activateIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      activateIndex(layers.length - 1);
    }
  }

  function handleStageToggle() {
    const controller = stageRef.current;
    if (!controller || reducedMotion) return;
    controller.setPaused(!controller.isPaused());
    setStagePaused(controller.isPaused());
  }

  function handleStagePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const controller = stageRef.current;
    if (!controller || reducedMotion || controller.isPaused()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    controller.setPointerOffset(normX * 0.5, normY * 0.5);
  }

  async function handleCopy(command: string, id: StackLayerId) {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    const requestSeq = ++copySeqRef.current;
    const copied = await copyCommandToClipboard(command);
    if (!isMountedRef.current || requestSeq !== copySeqRef.current || activeIdRef.current !== id) return;
    if (!copied && codeRef.current?.dataset?.layerId === id) selectNodeText(codeRef.current);

    const state: CopyFeedback["state"] = copied ? "copied" : "failed";
    setCopyFeedback({ id, state });
    copyTimerRef.current = window.setTimeout(() => {
      setCopyFeedback((current) => (current?.id === id ? null : current));
      copyTimerRef.current = null;
    }, copied ? 1800 : 3200);
  }

  const activeCopyState = copyFeedback?.id === activeLayer.id ? copyFeedback.state : null;
  const copyButtonLabel =
    activeCopyState === "copied" ? copy.copiedLabel : activeCopyState === "failed" ? copy.copyFailedLabel : copy.copyLabel;
  const displayedGateStatus: GateStatusCode =
    stageTelemetry.sceneId === activeSceneId
      ? stageTelemetry.gateStatus
      : getSceneTelemetryAtTime(activeSceneId, CANONICAL_STATIC_KEYFRAME_SECONDS).gateStatus;
  const stageToggleText = reducedMotion ? copy.stageReducedLabel : stagePaused ? copy.stagePlayLabel : copy.stagePauseLabel;

  return (
    <div className="stack-explorer">
      <div className="stack-topology">
        <div className="stack-tabs" role="tablist" aria-label={copy.busLabel}>
          {layers.map((layer, index) => {
            const isSelected = layer.id === activeLayer.id;
            return (
              <button
                key={layer.id}
                ref={(el) => { tabRefs.current[index] = el; }}
                type="button"
                role="tab"
                id={`stack-tab-${layer.id}`}
                aria-selected={isSelected}
                aria-controls={PANEL_ID}
                tabIndex={isSelected ? 0 : -1}
                className={`stack-tab ${isSelected ? "is-active" : ""}`}
                onClick={() => selectLayer(layer.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="tab-head">
                  <span className="tab-code mono-metric">{layer.code}</span>
                  <span className="tab-badge mono-metric">{layer.badge}</span>
                </span>
                <span className="tab-name">{layer.name}</span>
                <span className="tab-role">{layer.role}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="arch-panel stack-inspector" role="tabpanel" id={PANEL_ID} aria-labelledby={`stack-tab-${activeLayer.id}`}>
        <div className="inspector-head">
          <div className="inspector-meta">
            <span className="inspector-chip mono-metric">{activeLayer.code} · {activeLayer.badge}</span>
            <span className="inspector-role mono-metric">{activeLayer.role}</span>
          </div>
          <h3>{activeLayer.name}</h3>
          <p className="inspector-oneliner">{activeLayer.oneLiner}</p>
          <p className="inspector-desc">{activeLayer.description}</p>
        </div>

        <div className="stack-stage-frame stage-frame" data-active-scene={activeSceneId}>
          <div className="stage-telemetry-bar stack-stage-bar mono-metric">
            <div className="stack-stage-id">
              <span className="stack-stage-code">{activeLayer.ideaMeta.code}</span>
              <span className="stack-stage-mechanism">{activeLayer.ideaMeta.mechanismLabel}</span>
            </div>
            <div className="stack-stage-controls">
              <span className={`stage-gate-badge ${gateBadgeTone(displayedGateStatus)}`}>{displayedGateStatus}</span>
              <button
                type="button"
                className="stack-stage-toggle mono-metric"
                data-stack-stage-toggle
                disabled={reducedMotion}
                aria-pressed={reducedMotion || stagePaused}
                aria-label={stageToggleText}
                onClick={handleStageToggle}
              >
                {stageToggleText}
              </button>
            </div>
          </div>

          <div className="stack-stage-viewport">
            <canvas
              ref={canvasRef}
              className="stack-world-stage world-stage-canvas"
              data-stack-stage
              data-active-scene={activeSceneId}
              aria-hidden="true"
              onPointerMove={handleStagePointerMove}
              onPointerLeave={() => stageRef.current?.setPointerOffset(0, 0)}
            />
          </div>

          <p className="stack-stage-axiom mono-metric">{activeLayer.ideaMeta.axiom}</p>
        </div>

        {activeLayer.id === "self-loop" && activeLayer.visual.type === "telemetry" && (
          <div className="kernel-metrics">
            <p className="sub-heading">{activeLayer.visual.title}</p>
            <dl>
              {activeLayer.visual.readouts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="mono-metric">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="io-grid">
          <div className="io-cell">
            <span className="io-label mono-metric">{copy.inputLabel}</span>
            <p>{activeLayer.io.input}</p>
          </div>
          <div className="io-arrow mono-metric" aria-hidden="true">→</div>
          <div className="io-cell">
            <span className="io-label mono-metric">{copy.outputLabel}</span>
            <p>{activeLayer.io.output}</p>
          </div>
        </div>

        <div className="command-wrap">
          <div className="command-header">
            <span className="mono-metric">{activeLayer.commandLabel}</span>
            <button type="button" className={`copy-btn mono-metric ${activeCopyState ? `is-${activeCopyState}` : ""}`} onClick={() => handleCopy(activeLayer.command, activeLayer.id)}>
              {copyButtonLabel}
            </button>
          </div>
          <span className="sr-only" role="status" aria-live="polite">{activeCopyState ? copyButtonLabel : ""}</span>
          <div className="cmd-block">
            <span className="cmd-prompt" aria-hidden="true">$</span>
            <code ref={codeRef} data-layer-id={activeLayer.id}>{activeLayer.command}</code>
          </div>
        </div>

        <div className="guarantees">
          <p className="sub-heading">{copy.guaranteesLabel}</p>
          <ul>
            {activeLayer.guarantees.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>

        <div className="composition-bar">
          <div>
            <p className="sub-heading">{copy.compositionLabel}</p>
            <p className="composition-text">{activeLayer.connections.summary}</p>
          </div>
          <div className="jump-pills">
            <a
              className="jump-pill mono-metric"
              href={copy.allProjectsHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.allProjectsLabel}
            </a>
          </div>
        </div>

        <div className="inspector-actions">
          <a
            className="btn btn-primary"
            href={activeLayer.links.primary.href}
            target={activeLayer.links.primary.href.startsWith("http") ? "_blank" : undefined}
            rel={activeLayer.links.primary.href.startsWith("http") ? "noopener noreferrer" : undefined}
          >
            {activeLayer.links.primary.label} ↗
          </a>
          {activeLayer.links.secondary && (
            <a className="btn btn-secondary" href={activeLayer.links.secondary.href}>{activeLayer.links.secondary.label} →</a>
          )}
        </div>
      </div>
    </div>
  );
}
