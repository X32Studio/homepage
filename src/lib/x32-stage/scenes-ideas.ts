import {
  PALETTE,
  buildCubicSamples,
  createProjector,
  drawConduit3D,
  drawDatumGrid,
  drawIsoRing,
  drawIsoSlab,
  drawMonoTag,
  drawPlumbPin,
  drawSignalPacket,
  drawStudioBackdrop,
  drawX32Emblem,
  getStageTagBounds,
  hexToRgba,
  pulseEnvelope,
  seededUnit,
  type Vec3,
} from "./primitives";
import type { StageRenderContext } from "./types";

const SKILL_CAPSULES = [
  { id: "self-loop", label: "self-loop / SKILL.md", y: -1.08 },
  { id: "argus", label: "argus / SKILL.md", y: -0.36 },
  { id: "design-taste", label: "design-taste / SKILL.md", y: 0.36 },
  { id: "x32-video", label: "x32-video / SKILL.md", y: 1.08 },
] as const;

export function renderSkillsRoutingDagScene(rc: StageRenderContext): void {
  const { ctx, width, height, camera, focalAlign, seconds, beatPhase, pointer, alpha, clearBackdrop } = rc;
  const project = createProjector(camera, width, height, focalAlign, pointer);
  const tagBounds = getStageTagBounds(width, height, focalAlign);
  const pulse = pulseEnvelope(beatPhase);

  const routeStepSeconds = 2.6;
  const activeIdx = Math.floor((((seconds / routeStepSeconds) % SKILL_CAPSULES.length) + SKILL_CAPSULES.length) % SKILL_CAPSULES.length);
  const localProgress = ((seconds / routeStepSeconds) % 1 + 1) % 1;
  const activeCapsule = SKILL_CAPSULES[activeIdx]!;

  const focalPt = project(1.42, activeCapsule.y, 1.05);

  ctx.save();
  ctx.globalAlpha = alpha;
  drawStudioBackdrop(ctx, width, height, focalPt.x, focalPt.y, clearBackdrop, 0.96);
  drawDatumGrid(ctx, project, 3.8, 2.8, 1.0, seconds);

  drawPlumbPin(ctx, project, -2.18, 0.0, 0.58, PALETTE.platinum, 0.28);
  drawIsoSlab(ctx, project, -2.18, 0.0, 0.58, 0.62, 0.9, 0.16, {
    topFill: PALETTE.slabPrimary,
    stroke: hexToRgba(PALETTE.platinum, 0.3),
    strokeWidth: 1.1,
    gridLines: 2,
  });

  drawIsoSlab(ctx, project, -0.35, 0.0, 0.46, 0.94, 1.54, 0.14, {
    topFill: PALETTE.slabRecessed,
    stroke: hexToRgba(PALETTE.champagne, 0.34),
    strokeWidth: 1.05,
    gridLines: 3,
  });

  for (let sep = -0.72; sep <= 0.73; sep += 0.72) {
    const pA = project(-1.22, sep, 0.54);
    const pB = project(0.52, sep, 0.54);
    ctx.strokeStyle = hexToRgba(PALETTE.champagne, 0.32);
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (let i = 0; i < SKILL_CAPSULES.length; i++) {
    const cap = SKILL_CAPSULES[i]!;
    const isActive = i === activeIdx;
    const capZ = isActive ? 1.04 : 0.34;
    const capThickness = isActive ? 0.2 : 0.1;

    drawPlumbPin(ctx, project, 1.66, cap.y, capZ, isActive ? PALETTE.champagne : PALETTE.platinum, isActive ? 0.44 : 0.14);

    const routeCurve = buildCubicSamples(
      { x: -1.58, y: cap.y * 0.35, z: 0.6 },
      { x: -1.08, y: cap.y, z: 0.52 },
      { x: 0.34, y: cap.y, z: 0.56 },
      { x: 0.98, y: cap.y, z: capZ },
      26,
    );

    drawConduit3D(
      ctx,
      project,
      routeCurve,
      isActive ? hexToRgba(PALETTE.champagne, 0.78) : hexToRgba(PALETTE.platinum, 0.14),
      isActive ? 1.55 : 0.9,
      true,
    );

    drawIsoSlab(ctx, project, 1.66, cap.y, capZ, 0.72, 0.28, capThickness, {
      topFill: isActive ? PALETTE.slabElevated : PALETTE.slabRecessed,
      stroke: isActive ? hexToRgba(PALETTE.champagne, 0.76) : hexToRgba(PALETTE.platinum, 0.14),
      strokeWidth: isActive ? 1.35 : 0.85,
      activeGlow: isActive,
    });

    const nodePt = project(1.66, cap.y, capZ + 0.04);
    drawMonoTag(
      ctx,
      nodePt.x,
      nodePt.y,
      cap.label,
      "center",
      isActive ? PALETTE.platinum : PALETTE.slateMuted,
      isActive ? 0.94 : 0.46,
      8.5,
      tagBounds,
    );

    if (isActive) {
      drawSignalPacket(ctx, project, routeCurve, localProgress, PALETTE.champagne, 3.1);
      const badgePt = project(2.4, cap.y, capZ + 0.08);
      ctx.fillStyle = PALETTE.verified;
      ctx.beginPath();
      ctx.arc(badgePt.x, badgePt.y, (3.2 + pulse * 1.1) * badgePt.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const intakeLabel = project(-2.18, 1.1, 0.58);
  drawMonoTag(ctx, intakeLabel.x, intakeLabel.y + 10, "INTENT INTAKE", "center", PALETTE.platinum, 0.82, 9, tagBounds);

  const matrixTop = project(-0.35, -1.72, 0.58);
  drawMonoTag(ctx, matrixTop.x, matrixTop.y, "TRIGGER MATRIX · 0 COLLISION", "center", PALETTE.champagne, 0.9, 9.5, tagBounds);

  const mountBot = project(1.42, 1.66, 0.45);
  drawMonoTag(ctx, mountBot.x, mountBot.y + 10, "1 MOUNTED · 0 DORMANT COST", "center", PALETTE.verified, 0.86, 9, tagBounds);

  ctx.restore();
}

export function renderArgusJevTreeScene(rc: StageRenderContext): void {
  const { ctx, width, height, camera, focalAlign, seconds, beatPhase, pointer, alpha, clearBackdrop } = rc;
  const project = createProjector(camera, width, height, focalAlign, pointer);
  const tagBounds = getStageTagBounds(width, height, focalAlign);
  const pulse = pulseEnvelope(beatPhase);

  const chamberPt = project(0.78, 0.0, 1.05);

  ctx.save();
  ctx.globalAlpha = alpha;
  drawStudioBackdrop(ctx, width, height, chamberPt.x, chamberPt.y, clearBackdrop, 0.98);
  drawDatumGrid(ctx, project, 3.8, 2.8, 1.0, seconds);

  for (let i = 0; i < 8; i++) {
    const wx = -2.2 + seededUnit(i * 3.1 + 1) * 4.0;
    const wy = -1.5 + seededUnit(i * 5.7 + 2) * 3.0;
    const wp = project(wx, wy, 0.04);
    ctx.fillStyle = hexToRgba(PALETTE.champagne, 0.34);
    ctx.beginPath();
    ctx.arc(wp.x, wp.y, 1.9 * wp.scale, 0, Math.PI * 2);
    ctx.fill();
  }

  const rootNode: Vec3 = { x: -2.24, y: 0.0, z: 0.46 };
  const l1Nodes: readonly Vec3[] = [
    { x: -1.18, y: -0.96, z: 0.62 },
    { x: -1.18, y: 0.02, z: 0.68 },
    { x: -1.18, y: 0.98, z: 0.62 },
  ];
  const branchAlpha: Vec3 = { x: -0.16, y: -0.74, z: 0.88 };
  const branchBeta: Vec3 = { x: -0.16, y: 0.78, z: 0.88 };
  const chamberAlpha: Vec3 = { x: 0.78, y: -0.42, z: 1.06 };
  const chamberBeta: Vec3 = { x: 0.78, y: 0.42, z: 1.06 };
  const boardNode: Vec3 = { x: 2.0, y: 0.0, z: 0.74 };

  drawIsoSlab(ctx, project, rootNode.x, rootNode.y, rootNode.z, 0.5, 0.5, 0.14, {
    topFill: PALETTE.slabPrimary,
    stroke: hexToRgba(PALETTE.platinum, 0.34),
  });
  drawPlumbPin(ctx, project, rootNode.x, rootNode.y, rootNode.z, PALETTE.platinum, 0.25);

  for (let i = 0; i < l1Nodes.length; i++) {
    const n = l1Nodes[i]!;
    const seg = buildCubicSamples(
      rootNode,
      { x: -1.78, y: rootNode.y, z: 0.52 },
      { x: -1.62, y: n.y, z: 0.6 },
      n,
      20,
    );
    drawConduit3D(ctx, project, seg, hexToRgba(PALETTE.platinum, 0.28), 1.1, true);
    drawSignalPacket(ctx, project, seg, ((seconds * 0.22 + i * 0.29) % 1 + 1) % 1, PALETTE.platinum, 2.3);
    drawIsoSlab(ctx, project, n.x, n.y, n.z, 0.38, 0.32, 0.12, {
      topFill: PALETTE.slabRecessed,
      stroke: hexToRgba(PALETTE.platinum, 0.24),
    });
  }

  const alphaPath = buildCubicSamples(
    l1Nodes[0]!,
    { x: -0.7, y: -0.96, z: 0.78 },
    { x: -0.48, y: -0.78, z: 0.86 },
    branchAlpha,
    22,
  );
  const betaPath = buildCubicSamples(
    l1Nodes[2]!,
    { x: -0.7, y: 0.98, z: 0.78 },
    { x: -0.48, y: 0.82, z: 0.86 },
    branchBeta,
    22,
  );
  const alphaIntoChamber = buildCubicSamples(
    branchAlpha,
    { x: 0.24, y: -0.74, z: 0.98 },
    { x: 0.48, y: -0.42, z: 1.06 },
    chamberAlpha,
    20,
  );
  const betaIntoChamber = buildCubicSamples(
    branchBeta,
    { x: 0.24, y: 0.78, z: 0.98 },
    { x: 0.48, y: 0.42, z: 1.06 },
    chamberBeta,
    20,
  );

  drawConduit3D(ctx, project, alphaPath, hexToRgba(PALETTE.verified, 0.56), 1.35, true);
  drawConduit3D(ctx, project, alphaIntoChamber, hexToRgba(PALETTE.verified, 0.66), 1.45, true);
  drawConduit3D(ctx, project, betaPath, hexToRgba(PALETTE.rejected, 0.56), 1.35, true);
  drawConduit3D(ctx, project, betaIntoChamber, hexToRgba(PALETTE.rejected, 0.66), 1.45, true);

  drawPlumbPin(ctx, project, 0.78, 0.0, 1.02, PALETTE.champagne, 0.42);
  drawIsoSlab(ctx, project, 0.78, 0.0, 1.02, 0.74, 0.92, 0.2, {
    topFill: PALETTE.slabElevated,
    stroke: hexToRgba(PALETTE.champagne, 0.72),
    strokeWidth: 1.35,
    activeGlow: true,
    gridLines: 2,
  });

  const cAlphaPt = project(chamberAlpha.x, chamberAlpha.y, chamberAlpha.z + 0.04);
  const cBetaPt = project(chamberBeta.x, chamberBeta.y, chamberBeta.z + 0.04);
  ctx.strokeStyle = hexToRgba(PALETTE.champagne, 0.62);
  ctx.lineWidth = 1.1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(cAlphaPt.x, cAlphaPt.y);
  ctx.lineTo(cBetaPt.x, cBetaPt.y);
  ctx.stroke();
  ctx.setLineDash([]);

  drawSignalPacket(ctx, project, alphaIntoChamber, ((seconds * 0.26) % 1 + 1) % 1, PALETTE.verified, 2.9);
  drawSignalPacket(ctx, project, betaIntoChamber, ((seconds * 0.26 + 0.35) % 1 + 1) % 1, PALETTE.rejected, 2.9);

  drawIsoRing(
    ctx,
    project,
    0.78,
    0.0,
    1.26,
    0.66,
    0.76,
    hexToRgba(PALETTE.champagne, 0.42 + pulse * 0.22),
    1.1,
    44,
    [5, 4],
  );
  const probeAngle = seconds * 1.15;
  const probePos = project(0.78 + Math.cos(probeAngle) * 0.66, Math.sin(probeAngle) * 0.76, 1.26);
  ctx.fillStyle = PALETTE.champagne;
  ctx.beginPath();
  ctx.arc(probePos.x, probePos.y, 3.6 * probePos.scale, 0, Math.PI * 2);
  ctx.fill();

  const toBoard = buildCubicSamples(
    { x: 1.48, y: 0.0, z: 0.96 },
    { x: 1.66, y: 0.0, z: 0.86 },
    { x: 1.82, y: 0.0, z: 0.78 },
    boardNode,
    18,
  );
  drawConduit3D(ctx, project, toBoard, hexToRgba(PALETTE.champagne, 0.58), 1.35, true);
  drawSignalPacket(ctx, project, toBoard, ((seconds * 0.24 + 0.62) % 1 + 1) % 1, PALETTE.champagne, 2.8);

  drawIsoSlab(ctx, project, boardNode.x, boardNode.y, boardNode.z, 0.52, 0.64, 0.16, {
    topFill: PALETTE.slabPrimary,
    stroke: hexToRgba(PALETTE.platinum, 0.36),
    gridLines: 2,
  });

  const chamberTop = project(0.78, -1.12, 1.24);
  drawMonoTag(ctx, chamberTop.x, chamberTop.y, "CONFLICT PRESERVED · α || β", "center", PALETTE.champagne, 0.94, 9.5, tagBounds);
  drawMonoTag(ctx, cAlphaPt.x, cAlphaPt.y - 10, "α", "center", PALETTE.verified, 0.92, 10, tagBounds);
  drawMonoTag(ctx, cBetaPt.x, cBetaPt.y + 10, "β", "center", PALETTE.rejected, 0.92, 10, tagBounds);

  const rootTag = project(rootNode.x, 0.8, rootNode.z);
  drawMonoTag(ctx, rootTag.x, rootTag.y + 10, "PERSISTENT TREE · 0.35-0.70", "center", PALETTE.slateMuted, 0.8, 9, tagBounds);

  const boardTag = project(boardNode.x - 0.1, 0.9, boardNode.z);
  drawMonoTag(ctx, boardTag.x, boardTag.y + 10, "DECISION BOARD · JEV-L2", "center", PALETTE.platinum, 0.86, 9, tagBounds);

  ctx.restore();
}

export function renderAgentDaoStructureScene(rc: StageRenderContext): void {
  const { ctx, width, height, camera, focalAlign, seconds, beatPhase, pointer, alpha, clearBackdrop } = rc;
  const project = createProjector(camera, width, height, focalAlign, pointer);
  const tagBounds = getStageTagBounds(width, height, focalAlign);
  const pulse = pulseEnvelope(beatPhase);

  const coreCenter = project(0.0, 0.0, 1.12);

  ctx.save();
  ctx.globalAlpha = alpha;
  drawStudioBackdrop(ctx, width, height, coreCenter.x, coreCenter.y, clearBackdrop, 1.0);
  drawDatumGrid(ctx, project, 3.8, 2.8, 1.0, seconds);

  const rings = [
    { name: "CONSTITUTION", radius: 2.18, z: 0.42, stroke: hexToRgba(PALETTE.platinum, 0.32), dash: [6, 5] as readonly number[] },
    { name: "ROLE SEAM", radius: 1.48, z: 0.78, stroke: hexToRgba(PALETTE.champagne, 0.56), dash: undefined },
    { name: "COMMIT LEDGER", radius: 0.82, z: 1.14, stroke: hexToRgba(PALETTE.champagne, 0.82), dash: undefined },
  ] as const;

  for (let i = 0; i < rings.length; i++) {
    const ring = rings[i]!;
    drawIsoRing(ctx, project, 0, 0, 0.02, ring.radius, ring.radius, hexToRgba(PALETTE.platinum, 0.07), 0.75, 56);
    drawIsoRing(ctx, project, 0, 0, ring.z, ring.radius, ring.radius, ring.stroke, i === 2 ? 1.5 : 1.15, 64, ring.dash);

    for (let tick = 0; tick < 8; tick++) {
      const a = (tick / 8) * Math.PI * 2 + seconds * (0.06 * (i + 1));
      const p0 = project(Math.cos(a) * (ring.radius - 0.08), Math.sin(a) * (ring.radius - 0.08), ring.z);
      const p1 = project(Math.cos(a) * (ring.radius + 0.08), Math.sin(a) * (ring.radius + 0.08), ring.z);
      ctx.strokeStyle = hexToRgba(i === 0 ? PALETTE.platinum : PALETTE.champagne, 0.44);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }

  const streamCount = 6;
  for (let i = 0; i < streamCount; i++) {
    const baseAngle = (i / streamCount) * Math.PI * 2 + 0.28;
    const jitter = (seededUnit(i * 11.3 + 4) - 0.5) * 0.62;
    const outerAngle = baseAngle + jitter;
    const midAngle = baseAngle + 0.42;
    const innerAngle = baseAngle + 0.96;

    const impulseCurve = buildCubicSamples(
      { x: Math.cos(outerAngle) * 3.05, y: Math.sin(outerAngle) * 2.68, z: 0.16 },
      { x: Math.cos(outerAngle - jitter * 0.5) * 2.34, y: Math.sin(outerAngle - jitter * 0.5) * 2.18, z: 0.42 },
      { x: Math.cos(midAngle) * 1.48, y: Math.sin(midAngle) * 1.48, z: 0.78 },
      { x: Math.cos(innerAngle) * 0.82, y: Math.sin(innerAngle) * 0.82, z: 1.14 },
      28,
    );

    drawConduit3D(ctx, project, impulseCurve, hexToRgba(PALETTE.platinum, 0.24), 1.05, true);
    const t = ((seconds * 0.21 + i * 0.17) % 1 + 1) % 1;
    const color = t < 0.34 ? PALETTE.slateMuted : t < 0.74 ? PALETTE.champagne : PALETTE.verified;
    drawSignalPacket(ctx, project, impulseCurve, t, color, 2.7);
  }

  drawPlumbPin(ctx, project, 0, 0, 1.14, PALETTE.champagne, 0.45);
  drawIsoSlab(ctx, project, 0, 0, 1.14, 0.44, 0.44, 0.16, {
    topFill: PALETTE.slabElevated,
    stroke: hexToRgba(PALETTE.champagne, 0.76),
    strokeWidth: 1.3,
    activeGlow: true,
  });

  const emblemPt = project(0, 0, 1.24);
  drawX32Emblem(ctx, emblemPt.x, emblemPt.y, Math.max(20, (24 + pulse * 1.2) * emblemPt.scale), 0.94);

  const labelOuter = project(0, -2.35, 0.48);
  drawMonoTag(ctx, labelOuter.x, labelOuter.y - 6, "CONSTITUTION · EXTERNAL STRUCTURE", "center", PALETTE.platinum, 0.84, 9, tagBounds);

  const labelMid = project(1.58, -0.76, 0.88);
  drawMonoTag(ctx, labelMid.x + 8, labelMid.y, "ROLE SEAM", "left", PALETTE.champagne, 0.86, 9, tagBounds);

  const labelCore = project(0, 2.32, 0.46);
  drawMonoTag(ctx, labelCore.x, labelCore.y + 12, "COMMIT LEDGER · LAMINAR FLOW", "center", PALETTE.verified, 0.88, 9, tagBounds);

  ctx.restore();
}
