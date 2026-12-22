export type StageSceneId =
  | "self-loop-gate"
  | "skills-routing-dag"
  | "argus-jev-tree"
  | "agent-dao-structure"
  | "thesis-entropy-vs-order";

export type StackLayerId =
  | "self-loop"
  | "skills-system"
  | "skills"
  | "argus"
  | "agent-dao";

export type StageFocalAlign = "right" | "center" | "split";

export type GateStatusCode =
  | "VERIFIED_MERGE"
  | "REJECT_LOOPBACK"
  | "ROUTING_LOCKED"
  | "CONFLICT_PRESERVED"
  | "STRUCTURAL_EQUILIBRIUM";

export interface CameraPose {
  worldX: number;
  worldY: number;
  zoom: number;
  pitchDeg: number;
  yawDeg: number;
}

export interface Point2D {
  x: number;
  y: number;
  scale: number;
}

export interface PointerOffset {
  x: number;
  y: number;
}

export interface SceneTelemetrySnapshot {
  sceneId: StageSceneId;
  index: number;
  code: string;
  labelEn: string;
  labelZh: string;
  axiomEn: string;
  axiomZh: string;
  camera: CameraPose;
  bpm: number;
  beatPhase: number;
  activeTracks: number;
  gateStatus: GateStatusCode;
}

export interface WorldStageOptions {
  initialScene?: StageSceneId;
  sceneOrder?: readonly StageSceneId[];
  autoCycleMs?: number;
  focalAlign?: StageFocalAlign;
  reducedMotion?: boolean;
  onSceneChange?: (snapshot: SceneTelemetrySnapshot) => void;
}

export interface WorldStageController {
  setScene(scene: StageSceneId): SceneTelemetrySnapshot;
  setLayerScene(layerId: StackLayerId | string): SceneTelemetrySnapshot;
  nextScene(): SceneTelemetrySnapshot;
  getSnapshot(): SceneTelemetrySnapshot;
  setPaused(paused: boolean): void;
  isPaused(): boolean;
  setPointerOffset(normX: number, normY: number): void;
  renderAtTime(seconds: number): SceneTelemetrySnapshot;
  destroy(): void;
}

export interface SceneDescriptor {
  sceneId: StageSceneId;
  index: number;
  code: string;
  labelEn: string;
  labelZh: string;
  axiomEn: string;
  axiomZh: string;
  camera: CameraPose;
  activeTracks: number;
  defaultGateStatus: GateStatusCode;
}

export interface StageRenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  camera: CameraPose;
  focalAlign: StageFocalAlign;
  seconds: number;
  beatPhase: number;
  pointer: PointerOffset;
  alpha: number;
  clearBackdrop: boolean;
}

export const CANONICAL_STATIC_KEYFRAME_SECONDS = 4.2;

export const STAGE_BPM = 72;

export const SCENE_TRANSITION_SECONDS = 1.1;

export const DEFAULT_SCENE_ORDER: readonly StageSceneId[] = [
  "self-loop-gate",
  "skills-routing-dag",
  "argus-jev-tree",
  "agent-dao-structure",
] as const;

export const ALL_STAGE_SCENES: readonly StageSceneId[] = [
  "self-loop-gate",
  "skills-routing-dag",
  "argus-jev-tree",
  "agent-dao-structure",
  "thesis-entropy-vs-order",
] as const;

export const LAYER_TO_SCENE_MAP: Readonly<Record<StackLayerId, StageSceneId>> = {
  "self-loop": "self-loop-gate",
  "skills-system": "skills-routing-dag",
  skills: "skills-routing-dag",
  argus: "argus-jev-tree",
  "agent-dao": "agent-dao-structure",
};

export const SCENE_META_MAP: Readonly<Record<StageSceneId, SceneDescriptor>> = {
  "self-loop-gate": {
    sceneId: "self-loop-gate",
    index: 0,
    code: "SELF-LOOP",
    labelEn: "Clean-Index Receipts & 4Q Merge Train",
    labelZh: "洁净索引回执与四物理量合并列车",
    axiomEn: "Group failures -> Test committed files -> Isolate conflicts -> Verify survivors",
    axiomZh: "同源故障归组 → 隔离验证提交 → 定位冲突 → 复验其余改动",
    camera: {
      worldX: 0.1,
      worldY: 0.05,
      zoom: 1.0,
      pitchDeg: 32,
      yawDeg: -26,
    },
    activeTracks: 4,
    defaultGateStatus: "VERIFIED_MERGE",
  },
  "skills-routing-dag": {
    sceneId: "skills-routing-dag",
    index: 1,
    code: "SYSTEM OF SKILLS",
    labelEn: "Orthogonal Skill Routing & Progressive Context Lens",
    labelZh: "正交技能路由与渐进上下文挂载",
    axiomEn: "Disjoint Trigger Contracts (0 Collision) -> Single Active SKILL.md -> 0 Dormant Token Cost",
    axiomZh: "互不重叠触发契约（零冲突）仅激活命中 SKILL.md，静默能力零上下文开销",
    camera: {
      worldX: 0.0,
      worldY: 0.02,
      zoom: 0.98,
      pitchDeg: 31,
      yawDeg: -22,
    },
    activeTracks: 4,
    defaultGateStatus: "ROUTING_LOCKED",
  },
  "argus-jev-tree": {
    sceneId: "argus-jev-tree",
    index: 2,
    code: "ARGUS",
    labelEn: "Persistent Research Tree & Conflict-Preserving Router",
    labelZh: "持久探索树与冲突保留决策路由",
    axiomEn: "Weak-Signal Preservation (0.35-0.70) -> Alpha || Beta Tension Chamber -> Probe Resolution",
    axiomZh: "保留 0.35-0.70 弱信号与 α || β 对立分支张力，经消歧探针收敛决策板",
    camera: {
      worldX: 0.04,
      worldY: 0.04,
      zoom: 0.96,
      pitchDeg: 30,
      yawDeg: -24,
    },
    activeTracks: 3,
    defaultGateStatus: "CONFLICT_PRESERVED",
  },
  "agent-dao-structure": {
    sceneId: "agent-dao-structure",
    index: 3,
    code: "AGENT DAO",
    labelEn: "External Structure Theory & Governance Rings",
    labelZh: "外部结构理论与组织边界环",
    axiomEn: "Constitution -> Role Seam -> Commit Ledger: External Geometry Creates Laminar Order",
    axiomZh: "宪法边界、职责接缝与不可变提交账本，以外部结构几何将散乱冲动转化为层流秩序",
    camera: {
      worldX: 0.0,
      worldY: 0.0,
      zoom: 1.0,
      pitchDeg: 33,
      yawDeg: -18,
    },
    activeTracks: 6,
    defaultGateStatus: "STRUCTURAL_EQUILIBRIUM",
  },
  "thesis-entropy-vs-order": {
    sceneId: "thesis-entropy-vs-order",
    index: 4,
    code: "00 · THESIS",
    labelEn: "Self-reported passes vs. verified merges",
    labelZh: "自报通过与合并验证",
    axiomEn: "Left: fake greens & merge collisions | Right: clean-index receipts + 4Q Four-Pillars Kernel",
    axiomZh: "左：自报假绿与合流爆炸 | 右：洁净索引回执与 4Q 内核",
    camera: {
      worldX: 0.0,
      worldY: 0.0,
      zoom: 0.96,
      pitchDeg: 32,
      yawDeg: 0,
    },
    activeTracks: 4,
    defaultGateStatus: "VERIFIED_MERGE",
  },
};
