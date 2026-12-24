import type { Locale } from "./content";
import { mapLayerToScene, type StageSceneId } from "./x32-stage/engine";

export type StackLayerId = "self-loop" | "skills-system" | "argus" | "agent-dao";

export type TelemetryReadout = {
  label: string;
  value: string;
  tone: "cyan" | "violet" | "ember" | "emerald";
};

export interface StackLayerIdeaMeta {
  sceneId: StageSceneId;
  code: string;
  axiom: string;
  mechanismLabel: string;
  axiomEn: string;
  axiomZh: string;
  mechanismLabelEn: string;
  mechanismLabelZh: string;
}

export type StackLayer = {
  id: StackLayerId;
  code: string;
  name: string;
  badge: string;
  role: string;
  oneLiner: string;
  description: string;
  ideaMeta: StackLayerIdeaMeta;
  io: { input: string; output: string };
  commandLabel: string;
  command: string;
  guarantees: string[];
  connections: { upstream: StackLayerId; downstream: StackLayerId; summary: string };
  visual:
    | { type: "image"; src: string; alt: string; caption: string }
    | { type: "telemetry"; title: string; readouts: TelemetryReadout[] };
  links: { primary: { label: string; href: string }; secondary?: { label: string; href: string } };
};

export type StackCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  busLabel: string;
  feedbackLabel: string;
  inputLabel: string;
  outputLabel: string;
  guaranteesLabel: string;
  compositionLabel: string;
  upstreamLabel: string;
  downstreamLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel: string;
  stagePauseLabel: string;
  stagePlayLabel: string;
  stageReducedLabel: string;
  allProjectsLabel: string;
  allProjectsHref: string;
};

type IdeaSeed = {
  code: string;
  mechanismLabelEn: string;
  mechanismLabelZh: string;
  axiomEn: string;
  axiomZh: string;
};

const IDEA_SEEDS: Readonly<Record<StackLayerId, IdeaSeed>> = {
  "self-loop": {
    code: "SELF-LOOP",
    mechanismLabelEn: "Clean-Index Oracle & 4Q Merge Train",
    mechanismLabelZh: "洁净索引真话内核与四物理量合并列车",
    axiomEn: "Failure Matrix (-86.7% Calls) -> Clean-Index Receipt -> Frozen Contracts -> 20k-Round Anti-Rot",
    axiomZh: "故障矩阵去重（省 86.7% 调用） -> 洁净索引绿证 -> 冻结契约并行 -> 两万轮反熵整洁",
  },
  "skills-system": {
    code: "SYSTEM OF SKILLS",
    mechanismLabelEn: "Non-Colliding Skill Routing & Progressive Context",
    mechanismLabelZh: "正交技能路由与渐进上下文挂载",
    axiomEn: "Disjoint Trigger Contracts (0 Collision) -> Single Active SKILL.md -> 0 Dormant Cost",
    axiomZh: "互不重叠触发契约（零冲突）仅激活命中 SKILL.md，静默能力零上下文开销",
  },
  argus: {
    code: "ARGUS",
    mechanismLabelEn: "Persistent Research Tree & Conflict Preservation",
    mechanismLabelZh: "持久探索树与冲突保留决策路由",
    axiomEn: "Weak-Signal Preservation (0.35-0.70) -> Alpha || Beta Tension Chamber -> Probe Resolution",
    axiomZh: "保留 0.35-0.70 弱信号与 α || β 对立分支张力，经消歧探针收敛校准决策板",
  },
  "agent-dao": {
    code: "AGENT DAO",
    mechanismLabelEn: "External Structure Theory & Governance Rings",
    mechanismLabelZh: "外部结构理论与组织边界环",
    axiomEn: "Constitution -> Role Seam -> Commit Ledger: External Structure Creates Laminar Order",
    axiomZh: "宪法边界、职责接缝与不可变提交账本，以外部结构几何将散乱冲动转化为层流秩序",
  },
};

function buildIdeaMeta(id: StackLayerId, locale: Locale): StackLayerIdeaMeta {
  const seed = IDEA_SEEDS[id];
  return {
    sceneId: mapLayerToScene(id),
    code: seed.code,
    axiom: locale === "zh" ? seed.axiomZh : seed.axiomEn,
    mechanismLabel: locale === "zh" ? seed.mechanismLabelZh : seed.mechanismLabelEn,
    axiomEn: seed.axiomEn,
    axiomZh: seed.axiomZh,
    mechanismLabelEn: seed.mechanismLabelEn,
    mechanismLabelZh: seed.mechanismLabelZh,
  };
}

const STACK_COPY: Record<Locale, StackCopy> = {
  en: {
    eyebrow: "Selected public work · Open catalog",
    title: "Selected public work",
    subtitle:
      "A sample of public repositories and essays. Each entry stands on its own — not a closed stack or the full scope of our work.",
    busLabel: "Selected public work selector",
    feedbackLabel: "",
    inputLabel: "Input",
    outputLabel: "Output",
    guaranteesLabel: "Architectural guarantees",
    compositionLabel: "Scope & open catalog",
    upstreamLabel: "Upstream",
    downstreamLabel: "Downstream",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    copyFailedLabel: "Copy failed — select text",
    stagePauseLabel: "Pause schematic",
    stagePlayLabel: "Resume schematic",
    stageReducedLabel: "Static · 4.2s",
    allProjectsLabel: "More on GitHub →",
    allProjectsHref: "https://github.com/orgs/X32Studio/repositories",
  },
  zh: {
    eyebrow: "部分公开工作 · 开放目录",
    title: "部分公开工作选例",
    subtitle:
      "以下仅为部分公开仓库与文章，不构成封闭总栈。每一项均可独立阅读与使用，可随时增删调序。",
    busLabel: "公开工作选例切换",
    feedbackLabel: "",
    inputLabel: "输入契约",
    outputLabel: "输出产物",
    guaranteesLabel: "核心工程保障",
    compositionLabel: "范围说明与更多作品",
    upstreamLabel: "上游输入",
    downstreamLabel: "下游驱动",
    copyLabel: "复制",
    copiedLabel: "已复制",
    copyFailedLabel: "复制失败，请手动复制",
    stagePauseLabel: "暂停推演",
    stagePlayLabel: "恢复推演",
    stageReducedLabel: "静态 · 4.2s",
    allProjectsLabel: "更多开源仓库见 GitHub →",
    allProjectsHref: "https://github.com/orgs/X32Studio/repositories",
  },
};

type RawStackLayer = Omit<StackLayer, "ideaMeta">;

const STACK_LAYERS: Record<Locale, RawStackLayer[]> = {
  en: [
    {
      id: "self-loop",
      code: "OSS",
      name: "self-loop",
      badge: "v5.2.3 · SINGLE CONTROL PLANE · MITNC-1.0",
      role: "Deterministic Multi-Agent Kernel",
      oneLiner: "When code costs almost nothing to generate, another review handoff just lengthens the queue. How fast can you prove a merge is safe?",
      description:
        "Self-Loop v5.2.3 honors per-probe timeoutMs and scopes consolidation dominance checks via scopesIntersect (fail-closed on empty reads/readsUnsound), unifies witness replay under execProbe, and aligns test-only --subtract promotion parity on netTestTokens (SKILL.md: 4,370 bytes). Zero npm runtime dependencies (Node.js >= 22.14.0), MITNC-1.0.",
      io: { input: "25 bug reports", output: "19 verified · 4 already fixed · 2 isolated" },
      commandLabel: "3-SECOND 25-TICKET BENCHMARK (v5.2.3)",
      command: "git clone https://github.com/X32Studio/self-loop.git && cd self-loop && node --no-warnings --test test/e2e-replay-benchmark.test.mjs",
      guarantees: [
        "The kernel tests committed files in isolation. Only a reproducible failure can block a review.",
        "The Failure Matrix groups related symptoms. The replay needs 10 agent calls for 25 tickets.",
        "The merge train isolates failures within one lockfile version and rechecks the surviving changes together.",
      ],
      connections: {
        upstream: "agent-dao",
        downstream: "skills-system",
        summary: "Standalone public repository — one selected example of X32 Studio’s open work. More repositories are published on GitHub.",
      },
      visual: {
        type: "telemetry",
        title: "FOUR PHYSICAL QUANTITIES // v5.2.3",
        readouts: [
          { label: "VERIFY", value: "Clean-index receipts", tone: "cyan" },
          { label: "INTENT", value: "1-bit A/B decisions", tone: "violet" },
          { label: "WIDTH", value: "Frozen contracts", tone: "ember" },
          { label: "CLEAN", value: "465 fast · 7 × 20k soak", tone: "emerald" },
        ],
      },
      links: {
        primary: { label: "GitHub · self-loop", href: "https://github.com/X32Studio/self-loop" },
        secondary: { label: "Read 4Q kernel note", href: "/blog/self-loop-v3-four-physical-quantities/" },
      },
    },
    {
      id: "skills-system",
      code: "GUIDE",
      name: "System of Skills",
      badge: "GUIDE · MITNC-1.0",
      role: "Skill Architecture & Composition Spec",
      oneLiner: "Stops trigger collisions and keeps growing multi-skill agent libraries coherent.",
      description:
        "Covers the systems-engineering layer single-skill docs ignore: trigger boundary partitioning, capability ownership, conflict auditing, and lifecycle governance so adding the 20th skill strengthens the system instead of breaking the first 19.",
      io: { input: "Scattered Prompts, Tools & Overlapping Skills", output: "Non-Colliding Skill Graph & Routing Contracts" },
      commandLabel: "ARCHITECTURE CONTRACT",
      command: "skills/ -> trigger-boundaries + single-owner-capability -> deterministic dispatch",
      guarantees: [
        "Explicit trigger envelopes eliminate ambiguous routing between sibling skills.",
        "Clear inclusion test decides when a workflow warrants a new skill vs. extending an existing one.",
        "Bilingual EN/ZH authoring guide built directly from production agent deployments.",
      ],
      connections: {
        upstream: "self-loop",
        downstream: "argus",
        summary: "Standalone bilingual guide — one selected example of X32 Studio’s public work. Usable independently in any skill library.",
      },
      visual: {
        type: "telemetry",
        title: "ROUTING INTEGRITY MATRIX // SPEC",
        readouts: [
          { label: "TRIGGERS", value: "Disjoint intent boundaries", tone: "cyan" },
          { label: "OWNERSHIP", value: "1 capability = 1 skill", tone: "violet" },
          { label: "COMPOSE", value: "Layered handoff contracts", tone: "emerald" },
          { label: "DRIFT", value: "Zero silent degradation", tone: "ember" },
        ],
      },
      links: { primary: { label: "GitHub · Skills Guide", href: "https://github.com/X32Studio/best-practice-for-skills-system" } },
    },
    {
      id: "argus",
      code: "ENG",
      name: "Argus",
      badge: "v2.0.0 · JEV · MITNC-1.0",
      role: "Universal Deep-Exploration & Decision Engine",
      oneLiner: "Turns messy fields into conflict-preserving evidence trees, calibrated decision boards, and provenance-stamped agent context.",
      description:
        "Unifies four exploration archetypes (hunt, intel, decision, research) over a two-layer JEV decision-model protocol: zero-output-token noise screening that preserves ambiguous 0.35–0.70 signals, conflict-preserving adjudication that locks contradictions as CONTESTED with auto-spawned disambiguation probes, and dual-entry gather/search CLI for downstream agents.",
      io: { input: "High-Stakes Question, Competitor Set, or Needle Hunt", output: "Evidence Graph, Calibrated Decision Board & SHA-256 Context Bundle" },
      commandLabel: "QUICK START & CONTEXT GATHER",
      command: "node engine/cli.mjs query --topic ai-coding-harness-selection --task \"cross-vendor verification gates\" --mode gather --format md",
      guarantees: [
        "Four native archetypes (hunt / intel / decision / research) backed by a crash-resilient durable queue and incremental graph collation.",
        "Two-layer JEV routing preserves weak signals (0.35–0.70) and refuses to smooth over authoritative contradictions.",
        "Zero-API-key deterministic offline baseline plus loopback /v1/jev live inference support and interactive Decision Board UI.",
      ],
      connections: {
        upstream: "skills-system",
        downstream: "agent-dao",
        summary: "Standalone research engine — one selected example of X32 Studio’s public work. Runs independently with offline baseline or local /v1/jev.",
      },
      visual: {
        type: "image",
        src: "/assets/argus-dashboard.webp",
        alt: "Argus live research tree and decision board interface",
        caption: "LIVE INSTRUMENT · Persistent evidence graph & calibrated decision board",
      },
      links: {
        primary: { label: "GitHub · Argus", href: "https://github.com/X32Studio/Argus" },
        secondary: { label: "How Argus works", href: "/blog/how-argus-grows-a-research-tree/" },
      },
    },
    {
      id: "agent-dao",
      code: "ESSAY",
      name: "Agent DAO",
      badge: "PDF · MITNC-1.0",
      role: "First-Principles Monograph",
      oneLiner: "The agent is the model outside the model — why agents evolve instead of vanishing.",
      description:
        "A bilingual working monograph tracing prompting, RAG, ReAct, context engineering, MCP, skills, harnesses, and autonomous loops to one recurring structural law: when a model hits its compression frontier, external structure grows around it before partially absorbing back in.",
      io: { input: "Fragmented Agent Patterns & Empirical Field Signal", output: "First-Principles Theory (EN & 中文 PDF Monograph)" },
      commandLabel: "CORE AXIOM",
      command: "LAW // model hits compression boundary -> external harness grows -> partial absorption",
      guarantees: [
        "Distinguishes durable architectural leverage from temporary prompt scaffolding.",
        "Standalone essay exploring why external harnesses, specs, and memory persist as models improve.",
        "Published openly as bilingual English and Chinese PDF editions.",
      ],
      connections: {
        upstream: "argus",
        downstream: "self-loop",
        summary: "Standalone working essay (EN/ZH PDF) — one selected example of public writing, not a closed framework bounding all work.",
      },
      visual: {
        type: "telemetry",
        title: "FIRST-PRINCIPLES AXIOM // EN + 中文",
        readouts: [
          { label: "THESIS", value: "Model outside the model", tone: "cyan" },
          { label: "CYCLE", value: "Edge -> Harness -> Absorb", tone: "violet" },
          { label: "FORMAT", value: "Bilingual PDF Monograph", tone: "ember" },
          { label: "LOOP", value: "Governs L1-L3 design", tone: "emerald" },
        ],
      },
      links: { primary: { label: "Read Monograph (PDF)", href: "https://github.com/X32Studio/agent-dao-public" } },
    },
  ],
  zh: [
    {
      id: "self-loop",
      code: "OSS",
      name: "self-loop",
      badge: "v5.2.3 · 统一控制面 · MITNC-1.0",
      role: "多智能体确定性验证与合流内核",
      oneLiner: "生成代码的成本接近零，多排一轮角色评审只会让队伍更长。你能多快证明这些补丁合在一起还能用？",
      description:
        "Self-Loop v5.2.3 移除收敛优势验证 15 秒硬编码超时以尊重各探针 timeoutMs，按 scopesIntersect 过滤作用域并统一 execProbe 回放，同时对齐纯测试 --subtract 的 netTestTokens 晋升判定（SKILL.md：4,370 字节）。0 个 npm 运行时依赖（需 Node.js >= 22.14.0），采用 MITNC-1.0 许可。",
      io: { input: "25 张缺陷工单", output: "19 张验证通过 · 4 张已修复 · 2 张隔离" },
      commandLabel: "3 秒复现 25 单并行基准 (v5.2.3)",
      command: "git clone https://github.com/X32Studio/self-loop.git && cd self-loop && node --no-warnings --test test/e2e-replay-benchmark.test.mjs",
      guarantees: [
        "内核只取提交里的文件隔离验证。评审要拦住合并，必须能复现失败。",
        "故障矩阵把同一根因的症状归组，重放 25 张工单只需调用智能体 10 次。",
        "合并列车在同一版锁文件内定位失败，再把其余补丁放在一起复验。",
      ],
      connections: {
        upstream: "agent-dao",
        downstream: "skills-system",
        summary: "独立公开仓库——仅作为部分公开工作选例，不与其他项目强制绑定；更多公开成果见 GitHub。",
      },
      visual: {
        type: "telemetry",
        title: "物理四原则遥测 // v5.2.3",
        readouts: [
          { label: "VERIFY", value: "洁净索引回执", tone: "cyan" },
          { label: "INTENT", value: "1 比特 A/B 决策", tone: "violet" },
          { label: "WIDTH", value: "冻结契约并行", tone: "ember" },
          { label: "CLEAN", value: "465 快测 · 7 × 2 万轮", tone: "emerald" },
        ],
      },
      links: {
        primary: { label: "GitHub · self-loop", href: "https://github.com/X32Studio/self-loop" },
        secondary: { label: "阅读 4Q 内核架构笔记", href: "/zh/blog/self-loop-v3-four-physical-quantities/" },
      },
    },
    {
      id: "skills-system",
      code: "GUIDE",
      name: "System of Skills",
      badge: "指南 · MITNC-1.0",
      role: "多 Skill 系统工程架构规范",
      oneLiner: "终结触发冲突与组合退化，把零散 Agent Skills 组织成连贯系统。",
      description:
        "补齐单个 Skill 文档缺失的系统工程层：触发边界划分、能力唯一归属、冲突审计与演进治理，让第 20 个 Skill 的加入增强整体系统，而不是破坏前 19 个能力。",
      io: { input: "零散 Prompt、工具脚本与相互重叠的 Skills", output: "无冲突 Skill 拓扑图与确定性路由契约" },
      commandLabel: "架构契约",
      command: "skills/ -> trigger-boundaries + single-owner-capability -> deterministic dispatch",
      guarantees: [
        "显式划定触发包络，消除相近 Skill 之间的路由歧义与误触发。",
        "给出清晰准入准则，判断何时该新建 Skill、何时应沉淀到既有能力。",
        "源自真实生产部署，提供完整 HTML 排版指南与中英双语文档。",
      ],
      connections: {
        upstream: "self-loop",
        downstream: "argus",
        summary: "独立中英方法论指南——仅作为部分公开工作选例，可单独用于任意多技能库。",
      },
      visual: {
        type: "telemetry",
        title: "路由完整性矩阵 // SPEC",
        readouts: [
          { label: "TRIGGERS", value: "互不重叠的意图边界", tone: "cyan" },
          { label: "OWNERSHIP", value: "单一能力唯一归属", tone: "violet" },
          { label: "COMPOSE", value: "分层交接契约", tone: "emerald" },
          { label: "DRIFT", value: "零静默组合退化", tone: "ember" },
        ],
      },
      links: { primary: { label: "GitHub · Skills 指南", href: "https://github.com/X32Studio/best-practice-for-skills-system" } },
    },
    {
      id: "argus",
      code: "ENG",
      name: "Argus",
      badge: "v2.0.0 · JEV · MITNC-1.0",
      role: "通用深度探索与决策情报引擎",
      oneLiner: "将混乱信息场转化为保留冲突的证据树、校准概率决策板与可溯源 Agent 上下文。",
      description:
        "原生统一四种探索模式（hunt / intel / decision / research）与两层 JEV 决策模型协议：Layer 1 零输出 Token 粗筛噪音并保留 0.35–0.70 边缘线索；Layer 2 遇权威矛盾严禁伪造共识、强制标记 CONTESTED 并派生消歧探针，对外提供 gather/search 双入口上下文 CLI。",
      io: { input: "高不确定性决策、竞品矩阵或稀缺一手猎寻", output: "证据知识图谱、校准决策板与 SHA-256 上下文包" },
      commandLabel: "快速启动与上下文组装",
      command: "node engine/cli.mjs query --topic ai-coding-harness-selection --task \"cross-vendor verification gates\" --mode gather --format md",
      guarantees: [
        "四种原生探索模式（hunt / intel / decision / research），内置断点续跑持久化队列与增量图谱汇聚。",
        "两层 JEV 协议保护 0.35–0.70 弱信号，并在信源冲突时拒绝圆滑写平。",
        "零 API Key 确定性离线基线开箱即用，支持本机回环 /v1/jev 实时推理与交互式 Decision Board。",
      ],
      connections: {
        upstream: "skills-system",
        downstream: "agent-dao",
        summary: "独立深度研究引擎——仅作为部分公开工作选例，支持零密钥离线基线或本地 /v1/jev 推理。",
      },
      visual: {
        type: "image",
        src: "/assets/argus-dashboard.webp",
        alt: "Argus 持久研究树与决策面板实时界面",
        caption: "实时研究仪器 · 持久证据图谱与校准决策面板",
      },
      links: {
        primary: { label: "GitHub · Argus", href: "https://github.com/X32Studio/Argus" },
        secondary: { label: "阅读 Argus 原理", href: "/zh/blog/how-argus-grows-a-research-tree/" },
      },
    },
    {
      id: "agent-dao",
      code: "ESSAY",
      name: "Agent DAO",
      badge: "PDF · MITNC-1.0",
      role: "第一性原理专题长文",
      oneLiner: "Agent 是模型之外的模型——为何 Agent 不会消失，只会持续改变形态。",
      description:
        "中英双语系统性长文，把 prompting、RAG、ReAct、context engineering、MCP、skills、harness 与自主 loop 归结为同一条深层规律：当模型撞上既有压缩边界，外部结构便在其周围生长，随后再被部分吸收回模型本体。",
      io: { input: "碎片化的 Agent 工程实践与一线演进信号", output: "第一性原理框架（EN & 中文 PDF 长文）" },
      commandLabel: "核心公理",
      command: "LAW // 模型触及压缩边界 -> 外部结构生长 -> 局部吸收回模型",
      guarantees: [
        "区分长期有效的架构杠杆与短暂的 Prompt 脚手架。",
        "独立论证为何模型越强，外部脚手架、规范与记忆结构仍会持续演化。",
        "中英文完整 PDF 公开托管于 GitHub，持续迭代。",
      ],
      connections: {
        upstream: "argus",
        downstream: "self-loop",
        summary: "独立工作长文（中英 PDF）——仅作为部分公开写作选例，不作为界定全部工作的封闭框架。",
      },
      visual: {
        type: "telemetry",
        title: "第一性原理公理 // EN + 中文",
        readouts: [
          { label: "核心论点", value: "模型之外的模型", tone: "cyan" },
          { label: "演化律", value: "边界 -> 外部结构 -> 吸收", tone: "violet" },
          { label: "载体", value: "中英双语 PDF 长文", tone: "ember" },
          { label: "范围", value: "独立论点 · 非总图", tone: "emerald" },
        ],
      },
      links: { primary: { label: "阅读 PDF 长文", href: "https://github.com/X32Studio/agent-dao-public" } },
    },
  ],
};

const ENRICHED_LAYERS: Record<Locale, StackLayer[]> = {
  en: STACK_LAYERS.en.map((layer) => ({ ...layer, ideaMeta: buildIdeaMeta(layer.id, "en") })),
  zh: STACK_LAYERS.zh.map((layer) => ({ ...layer, ideaMeta: buildIdeaMeta(layer.id, "zh") })),
};

export function getStackCopy(locale: Locale): StackCopy {
  return STACK_COPY[locale];
}

export function getStackLayers(locale: Locale): StackLayer[] {
  return ENRICHED_LAYERS[locale];
}
