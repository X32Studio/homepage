import {
  PALETTE,
  buildCubicSamples,
  createProjector,
  drawConduit3D,
  drawDatumGrid,
  drawGatePrism,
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
  type Vec3,
} from "./primitives";
import type { GateStatusCode, StageRenderContext } from "./types";

const SELF_LOOP_CYCLE_SECONDS = 5.6;

export function getSelfLoopGateState(seconds: number): {
  cyclePhase: number;
  faultActive: boolean;
  gateStatus: GateStatusCode;
} {
  const cyclePhase = ((seconds / SELF_LOOP_CYCLE_SECONDS) % 1 + 1) % 1;
  const faultActive = cyclePhase >= 0.34 && cyclePhase <= 0.72;
  return {
    cyclePhase,
    faultActive,
    gateStatus: faultActive ? "REJECT_LOOPBACK" : "VERIFIED_MERGE",
  };
}

export function renderSelfLoopGateScene(rc: StageRenderContext): void {
  const { ctx, width, height, camera, focalAlign, seconds, beatPhase, pointer, alpha, clearBackdrop } = rc;
  const project = createProjector(camera, width, height, focalAlign, pointer);
  const tagBounds = getStageTagBounds(width, height, focalAlign);
  const pulse = pulseEnvelope(beatPhase);
  const { cyclePhase, faultActive } = getSelfLoopGateState(seconds);

  const gateCenter = project(0.0, 0.0, 0.95);

  ctx.save();
  ctx.globalAlpha = alpha;
  drawStudioBackdrop(ctx, width, height, gateCenter.x, gateCenter.y, clearBackdrop, 1.0);
  drawDatumGrid(ctx, project, 3.8, 2.8, 1.0, seconds);

  drawPlumbPin(ctx, project, -2.08, 0.0, 0.62, PALETTE.champagne, 0.34);
  drawPlumbPin(ctx, project, 0.0, 0.0, 0.56, PALETTE.champagne, 0.36);
  drawPlumbPin(ctx, project, 1.88, 0.0, 0.66, PALETTE.verified, 0.32);

  drawIsoSlab(ctx, project, -2.08, 0.0, 0.62, 0.64, 0.68, 0.16, {
    topFill: PALETTE.slabElevated,
    stroke: hexToRgba(PALETTE.champagne, 0.48),
    strokeWidth: 1.2,
    activeGlow: true,
    gridLines: 2,
  });

  drawIsoSlab(ctx, project, -1.0, 0.0, 0.44, 0.74, 1.48, 0.12, {
    topFill: PALETTE.slabRecessed,
    stroke: hexToRgba(PALETTE.platinum, 0.16),
    strokeWidth: 0.95,
    gridLines: 3,
  });

  drawIsoSlab(ctx, project, 0.0, 0.0, 0.54, 0.68, 0.88, 0.18, {
    topFill: PALETTE.slabPrimary,
    stroke: hexToRgba(PALETTE.champagne, 0.44),
    strokeWidth: 1.15,
    activeGlow: true,
  });

  drawIsoSlab(ctx, project, 1.88, 0.0, 0.66, 0.68, 0.72, 0.18, {
    topFill: PALETTE.slabElevated,
    stroke: hexToRgba(PALETTE.platinum, 0.34),
    strokeWidth: 1.15,
    gridLines: 2,
  });

  const trackOffsets = [-1.08, -0.36, 0.36, 1.08] as const;
  const trackCodes = ["F-01", "F-02", "F-03", "F-04"] as const;

  for (let i = 0; i < trackOffsets.length; i++) {
    const ty = trackOffsets[i]!;
    const isFaultTrack = i === 1;
    const laneZ = 0.54;

    const inbound = buildCubicSamples(
      { x: -1.48, y: ty * 0.34, z: 0.63 },
      { x: -1.16, y: ty, z: laneZ },
      { x: -0.62, y: ty, z: laneZ },
      { x: -0.38, y: ty * 0.42, z: 0.72 },
      24,
    );

    const outbound = buildCubicSamples(
      { x: 0.44, y: ty * 0.42, z: 0.72 },
      { x: 0.82, y: ty * 0.72, z: 0.66 },
      { x: 1.12, y: ty * 0.44, z: 0.68 },
      { x: 1.28, y: ty * 0.32, z: 0.68 },
      22,
    );

    const inboundStroke = isFaultTrack && faultActive
      ? hexToRgba(PALETTE.rejected, 0.68)
      : hexToRgba(PALETTE.platinum, 0.32);

    drawConduit3D(ctx, project, inbound, inboundStroke, isFaultTrack ? 1.45 : 1.15, true);
    drawConduit3D(ctx, project, outbound, hexToRgba(PALETTE.verified, 0.44), 1.25, true);

    const pLabel = project(-1.02, ty, laneZ + 0.08);
    drawMonoTag(
      ctx,
      pLabel.x,
      pLabel.y - 8,
      trackCodes[i]!,
      "center",
      isFaultTrack && faultActive ? PALETTE.rejected : PALETTE.slateMuted,
      0.78,
      9,
      tagBounds,
    );

    if (!isFaultTrack) {
      const phaseIn = ((cyclePhase + i * 0.19) % 1 + 1) % 1;
      const phaseOut = ((cyclePhase + i * 0.19 + 0.46) % 1 + 1) % 1;
      drawSignalPacket(ctx, project, inbound, phaseIn, PALETTE.platinum, 2.7);
      drawSignalPacket(ctx, project, outbound, phaseOut, PALETTE.verified, 2.9);
    } else {
      const loopbackArc = buildCubicSamples(
        { x: -0.26, y: -0.18, z: 0.86 },
        { x: -0.5, y: -1.66, z: 1.46 },
        { x: -1.32, y: -1.62, z: 1.36 },
        { x: -1.48, y: -0.42, z: 0.66 },
        30,
      );

      drawConduit3D(
        ctx,
        project,
        loopbackArc,
        hexToRgba(faultActive ? PALETTE.rejected : PALETTE.champagne, faultActive ? 0.72 : 0.26),
        faultActive ? 1.5 : 1.0,
        true,
        [5, 4],
      );

      const arcApex = project(-0.9, -1.58, 1.44);
      drawMonoTag(
        ctx,
        arcApex.x,
        arcApex.y - 11,
        "RED SET · RECHECK",
        "center",
        faultActive ? PALETTE.rejected : PALETTE.champagne,
        faultActive ? 0.92 : 0.62,
        9,
        tagBounds,
      );

      if (cyclePhase < 0.34) {
        drawSignalPacket(ctx, project, inbound, cyclePhase / 0.34, PALETTE.platinum, 2.9);
      } else if (cyclePhase <= 0.72) {
        const u = (cyclePhase - 0.34) / 0.38;
        drawSignalPacket(ctx, project, loopbackArc, u, PALETTE.rejected, 3.2);
      } else {
        const u = (cyclePhase - 0.72) / 0.28;
        drawSignalPacket(ctx, project, outbound, u, PALETTE.verified, 3.1);
      }
    }
  }

  const beaconColor = faultActive ? PALETTE.rejected : PALETTE.verified;
  drawGatePrism(ctx, project, 0.0, 0.0, 0.56, 0.82, 0.5, pulse, beaconColor);

  const apexPt = project(-2.08, 0.0, 0.84);
  drawX32Emblem(ctx, apexPt.x, apexPt.y, Math.max(20, 26 * apexPt.scale), 0.94);

  const apexLabel = project(-2.08, 0.88, 0.62);
  drawMonoTag(ctx, apexLabel.x, apexLabel.y + 12, "k-r33 · OPC ARCHITECT", "center", PALETTE.platinum, 0.86, 9.5, tagBounds);

  const gateTop = project(0.0, 0.0, 1.62);
  drawMonoTag(ctx, gateTop.x, gateTop.y - 16, "CLEAN-INDEX CHECK", "center", PALETTE.champagne, 0.94, 9.5, tagBounds);

  const ledgerLabel = project(1.88, 0.88, 0.66);
  drawMonoTag(ctx, ledgerLabel.x, ledgerLabel.y + 12, "SHIPPED LEDGER · RECEIPTS", "center", PALETTE.verified, 0.88, 9.5, tagBounds);

  const statusPt = project(0.0, 1.12, 0.56);
  drawMonoTag(
    ctx,
    statusPt.x,
    statusPt.y + 14,
    faultActive ? "FAULT DEFLECTED · RE-VERIFYING" : "VERIFIED MERGE · 4 TRACKS",
    "center",
    beaconColor,
    0.88,
    9,
    tagBounds,
  );

  ctx.restore();
}

export function renderThesisEntropyVsOrderScene(rc: StageRenderContext): void {
  const { ctx, width, height, camera, focalAlign, seconds, beatPhase, pointer, alpha, clearBackdrop } = rc;
  const project = createProjector(camera, width, height, focalAlign, pointer);
  const pulse = pulseEnvelope(beatPhase);

  const rightFocal = project(2.2, 0.0, 0.85);
  const splitX = width * 0.5;
  const padX = width < 420 ? 6 : 12;
  const leftBounds = { minX: padX, maxX: splitX - padX, minY: 12, maxY: height - 12 };
  const rightBounds = { minX: splitX + padX, maxX: width - padX, minY: 12, maxY: height - 12 };

  ctx.save();
  ctx.globalAlpha = alpha;
  drawStudioBackdrop(ctx, width, height, rightFocal.x, rightFocal.y, clearBackdrop, 0.92);
  drawDatumGrid(ctx, project, 4.4, 2.6, 1.1, seconds);

  ctx.strokeStyle = hexToRgba(PALETTE.platinum, 0.22);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(splitX, height * 0.08);
  ctx.lineTo(splitX, height * 0.92);
  ctx.stroke();

  drawIsoSlab(ctx, project, -2.2, 0.0, 0.36, 1.48, 1.26, 0.14, {
    topFill: PALETTE.slabRecessed,
    stroke: hexToRgba(PALETTE.rejected, 0.36),
    strokeWidth: 1.05,
    gridLines: 2,
  });

  const driftRings = 4;
  for (let r = 0; r < driftRings; r++) {
    const shearX = -2.2 + Math.sin(seconds * 0.9 + r * 1.1) * (0.16 + r * 0.08);
    const shearY = Math.cos(seconds * 0.72 + r * 0.9) * (0.12 + r * 0.07);
    const radius = 0.52 + r * 0.22;
    drawIsoRing(
      ctx,
      project,
      shearX,
      shearY,
      0.48 + r * 0.14,
      radius,
      radius * 0.78,
      hexToRgba(r === driftRings - 1 ? PALETTE.rejected : PALETTE.platinum, r === driftRings - 1 ? 0.56 : 0.2),
      r === driftRings - 1 ? 1.3 : 0.85,
      40,
      r % 2 === 1 ? [4, 5] : undefined,
    );
  }

  const chaoticLoop: Vec3[] = [];
  for (let i = 0; i <= 36; i++) {
    const u = i / 36;
    const theta = u * Math.PI * 2;
    const wobble = 0.22 * Math.sin(theta * 3 + seconds * 1.4);
    chaoticLoop.push({
      x: -2.2 + Math.cos(theta) * (0.95 + wobble),
      y: Math.sin(theta) * (0.76 - wobble * 0.8),
      z: 0.66 + 0.18 * Math.sin(theta * 2 - seconds * 1.1),
    });
  }
  drawConduit3D(ctx, project, chaoticLoop, hexToRgba(PALETTE.rejected, 0.52), 1.3, true);
  drawSignalPacket(ctx, project, chaoticLoop, ((seconds * 0.34) % 1 + 1) % 1, PALETTE.rejected, 3.0);
  drawSignalPacket(ctx, project, chaoticLoop, ((seconds * 0.34 + 0.5) % 1 + 1) % 1, PALETTE.rejected, 2.3);

  const leftTop = project(-2.2, -1.55, 1.05);
  drawMonoTag(ctx, leftTop.x, leftTop.y, "SELF-REPORTED PASS", "center", PALETTE.rejected, 0.9, 9.5, leftBounds);
  const leftBot = project(-2.2, 1.48, 0.38);
  drawMonoTag(ctx, leftBot.x, leftBot.y + 10, "MERGE COLLISION", "center", PALETTE.slateMuted, 0.8, 9, leftBounds);

  drawIsoSlab(ctx, project, 2.2, 0.0, 0.44, 1.56, 1.26, 0.16, {
    topFill: PALETTE.slabPrimary,
    stroke: hexToRgba(PALETTE.champagne, 0.44),
    strokeWidth: 1.15,
    activeGlow: true,
    gridLines: 3,
  });

  const lanes = [-0.72, -0.24, 0.24, 0.72] as const;
  for (let i = 0; i < lanes.length; i++) {
    const ly = lanes[i]!;
    const seg = buildCubicSamples(
      { x: 0.86, y: ly * 0.42, z: 0.62 },
      { x: 1.36, y: ly, z: 0.58 },
      { x: 2.02, y: ly, z: 0.64 },
      { x: 3.46, y: ly * 0.4, z: 0.64 },
      24,
    );
    drawConduit3D(ctx, project, seg, hexToRgba(PALETTE.verified, 0.46), 1.25, true);
    const t = ((seconds * 0.28 + i * 0.24) % 1 + 1) % 1;
    drawSignalPacket(ctx, project, seg, t, t > 0.52 ? PALETTE.verified : PALETTE.platinum, 2.7);
  }

  drawGatePrism(ctx, project, 2.26, 0.0, 0.48, 0.7, 0.44, pulse, PALETTE.verified);
  const rightApex = project(0.95, 0.0, 0.76);
  drawX32Emblem(ctx, rightApex.x, rightApex.y, Math.max(18, 22 * rightApex.scale), 0.9);

  const rightTop = project(2.2, -1.55, 1.05);
  drawMonoTag(ctx, rightTop.x, rightTop.y, "4Q WARP KERNEL", "center", PALETTE.champagne, 0.92, 9.5, rightBounds);
  const rightBot = project(2.2, 1.48, 0.44);
  drawMonoTag(ctx, rightBot.x, rightBot.y + 10, "CLEAN-INDEX RECEIPTS", "center", PALETTE.verified, 0.86, 9, rightBounds);

  ctx.restore();
}
