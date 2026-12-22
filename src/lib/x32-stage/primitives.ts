import type { CameraPose, Point2D, PointerOffset, StageFocalAlign } from "./types";

export const PALETTE = {
  ground: "#07080a",
  slabRecessed: "#0d0f13",
  slabPrimary: "#11141a",
  slabElevated: "#161a22",
  extrudeLeft: "#090b0f",
  extrudeRight: "#0c0f14",
  platinum: "#f3f4f6",
  slateMuted: "#94a3b8",
  champagne: "#c9b896",
  verified: "#34d399",
  rejected: "#f87171",
} as const;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SlabStyle {
  topFill?: string;
  stroke?: string;
  strokeWidth?: number;
  activeGlow?: boolean;
  gridLines?: number;
}

export interface TagBounds {
  minX: number;
  maxX: number;
  minY?: number;
  maxY?: number;
}

export type IsoProjector = (x: number, y: number, z: number) => Point2D;

const DEG_TO_RAD = Math.PI / 180;
const PERSP_DISTANCE = 7.2;

const X32_MARK_VERTICES: ReadonlyArray<readonly [number, number]> = [
  [16, 18], [23.5, 18], [32, 28.5], [40.5, 18], [48, 18], [36, 32],
  [48, 46], [40.5, 46], [32, 35.5], [23.5, 46], [16, 46], [28, 32],
];

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const parallaxForZ = (z: number): number => clamp(0.25 + (z / 1.2) * 0.75, 0.25, 1.0);

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubicBezier(t: number): number {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv;
}

export function seededUnit(seed: number): number {
  const raw = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return raw - Math.floor(raw);
}

export function computeBeatPhase(seconds: number, bpm: number): number {
  const cycles = seconds * (bpm / 60);
  return ((cycles % 1) + 1) % 1;
}

export function pulseEnvelope(beatPhase: number): number {
  return clamp(smoothstep(0, 0.14, beatPhase) * (1 - smoothstep(0.14, 0.92, beatPhase)), 0, 1);
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace(/^#/, "");
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(4)})`;
}

function tracePoints(ctx: CanvasRenderingContext2D, pts: readonly Point2D[], close = false): void {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i]!.x, pts[i]!.y);
  if (close) ctx.closePath();
}

function fillDisc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function projectIsoPoint(
  x: number,
  y: number,
  z: number,
  camera: CameraPose,
  viewportWidth: number,
  viewportHeight: number,
  focalAlign: StageFocalAlign = "center",
  pointer: PointerOffset = { x: 0, y: 0 },
): Point2D {
  const rx = x - camera.worldX;
  const ry = y - camera.worldY;
  const yawRad = camera.yawDeg * DEG_TO_RAD;
  const pitchRad = camera.pitchDeg * DEG_TO_RAD;
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const yx = rx * cosY - ry * sinY;
  const yy = rx * sinY + ry * cosY;
  const sinP = Math.sin(pitchRad);
  const cosP = Math.cos(pitchRad);
  const scale = PERSP_DISTANCE / Math.max(2.2, PERSP_DISTANCE - yy * cosP * 0.34 - z * 0.28);
  const isCompactRight = focalAlign === "right" && viewportWidth < 760;
  const isWideDesktopRight = focalAlign === "right" && viewportWidth >= 1160;
  const anchorRatio = focalAlign === "right" ? (isCompactRight ? 0.5 : isWideDesktopRight ? 0.524 : 0.645) : 0.5;
  const anchorX = viewportWidth * anchorRatio;
  const anchorY = viewportHeight * (focalAlign === "split" ? 0.54 : focalAlign === "right" ? 0.51 : 0.53);
  const unitFactor = focalAlign === "right" ? (isCompactRight ? 0.112 : isWideDesktopRight ? 0.066 : 0.106) : 0.132;
  const baseUnit = Math.min(viewportWidth, viewportHeight * 1.48) * unitFactor * camera.zoom;
  const parallax = parallaxForZ(z);
  return {
    x: anchorX + yx * baseUnit * scale + clamp(pointer.x, -1, 1) * parallax * baseUnit * 0.16,
    y: anchorY + (yy * sinP - z * cosP) * baseUnit * scale + clamp(pointer.y, -1, 1) * parallax * baseUnit * 0.11,
    scale,
  };
}

export function getStageTagBounds(width: number, height: number, focalAlign: StageFocalAlign): TagBounds {
  const padX = width < 420 ? 8 : 14;
  const padY = 12;
  if (focalAlign === "right" && width >= 1160) {
    const pagePad = clamp(width * 0.045, 20, 56);
    const containerW = Math.min(1240, width - pagePad * 2);
    const containerRight = (width + containerW) / 2;
    const railLeft = containerRight - 332;
    return { minX: padX, maxX: Math.max(padX + 160, railLeft - 14), minY: padY, maxY: height - padY };
  }
  return { minX: padX, maxX: width - padX, minY: padY, maxY: height - padY };
}

export function createProjector(camera: CameraPose, width: number, height: number, focalAlign: StageFocalAlign, pointer: PointerOffset): IsoProjector {
  return (x, y, z) => projectIsoPoint(x, y, z, camera, width, height, focalAlign, pointer);
}

export function drawStudioBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number, focalX: number, focalY: number, clearSolid: boolean, keylightIntensity = 1): void {
  if (clearSolid) {
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, 0, width, height);
  }
  const radius = Math.max(width, height) * 0.52;
  const keylight = ctx.createRadialGradient(focalX, focalY, 4, focalX, focalY, radius);
  keylight.addColorStop(0, hexToRgba(PALETTE.champagne, 0.095 * keylightIntensity));
  keylight.addColorStop(0.28, hexToRgba(PALETTE.platinum, 0.032 * keylightIntensity));
  keylight.addColorStop(0.68, hexToRgba(PALETTE.slabPrimary, 0.015 * keylightIntensity));
  keylight.addColorStop(1, "rgba(7, 8, 10, 0)");
  ctx.fillStyle = keylight;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  const coneGrad = ctx.createLinearGradient(focalX - radius * 0.24, 0, focalX, focalY + radius * 0.18);
  coneGrad.addColorStop(0, hexToRgba(PALETTE.champagne, 0.048 * keylightIntensity));
  coneGrad.addColorStop(0.65, hexToRgba(PALETTE.platinum, 0.014 * keylightIntensity));
  coneGrad.addColorStop(1, "rgba(7, 8, 10, 0)");
  ctx.fillStyle = coneGrad;
  tracePoints(ctx, [
    { x: focalX - width * 0.14, y: 0, scale: 1 },
    { x: focalX + width * 0.06, y: 0, scale: 1 },
    { x: focalX + width * 0.19, y: height, scale: 1 },
    { x: focalX - width * 0.21, y: height, scale: 1 },
  ], true);
  ctx.fill();
  ctx.restore();
}

export function drawDatumGrid(ctx: CanvasRenderingContext2D, project: IsoProjector, halfX: number, halfY: number, step: number, seconds: number): void {
  ctx.save();
  ctx.lineWidth = 0.75;
  for (let gx = -halfX; gx <= halfX + 0.001; gx += step) {
    const major = Math.abs(Math.round(gx) - gx) < 0.01 && Math.round(gx) % 2 === 0;
    ctx.strokeStyle = hexToRgba(PALETTE.platinum, major ? 0.11 : 0.055);
    tracePoints(ctx, [project(gx, -halfY, 0), project(gx, halfY, 0)]);
    ctx.stroke();
  }
  for (let gy = -halfY; gy <= halfY + 0.001; gy += step) {
    const major = Math.abs(Math.round(gy) - gy) < 0.01 && Math.round(gy) % 2 === 0;
    ctx.strokeStyle = hexToRgba(PALETTE.platinum, major ? 0.11 : 0.055);
    tracePoints(ctx, [project(-halfX, gy, 0), project(halfX, gy, 0)]);
    ctx.stroke();
  }
  const sweepX = lerp(-halfX, halfX, ((seconds * 0.09) % 1 + 1) % 1);
  ctx.strokeStyle = hexToRgba(PALETTE.champagne, 0.14);
  ctx.lineWidth = 1;
  tracePoints(ctx, [project(sweepX, -halfY, 0), project(sweepX, halfY, 0)]);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(PALETTE.platinum, 0.18);
  ctx.lineWidth = 0.8;
  for (let gx = -halfX; gx <= halfX + 0.001; gx += step * 2) {
    for (let gy = -halfY; gy <= halfY + 0.001; gy += step * 2) {
      const c = project(gx, gy, 0);
      const tick = 3.2 * c.scale;
      ctx.beginPath();
      ctx.moveTo(c.x - tick, c.y);
      ctx.lineTo(c.x + tick, c.y);
      ctx.moveTo(c.x, c.y - tick);
      ctx.lineTo(c.x, c.y + tick);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawPlumbPin(ctx: CanvasRenderingContext2D, project: IsoProjector, x: number, y: number, zTop: number, color: string = PALETTE.platinum, alpha = 0.24): void {
  const top = project(x, y, zTop);
  const base = project(x, y, 0);
  ctx.save();
  ctx.strokeStyle = hexToRgba(color, alpha);
  ctx.lineWidth = 0.85;
  ctx.setLineDash([2.5, 3]);
  tracePoints(ctx, [top, base]);
  ctx.stroke();
  ctx.setLineDash([]);
  fillDisc(ctx, base.x, base.y, 1.8 * base.scale, hexToRgba(color, alpha * 1.45));
  ctx.restore();
}

export function drawIsoSlab(ctx: CanvasRenderingContext2D, project: IsoProjector, cx: number, cy: number, zTop: number, rx: number, ry: number, thickness: number, style: SlabStyle = {}): void {
  const zBot = Math.max(0, zTop - thickness);
  const top = [project(cx - rx, cy - ry, zTop), project(cx + rx, cy - ry, zTop), project(cx + rx, cy + ry, zTop), project(cx - rx, cy + ry, zTop)] as const;
  const b1 = project(cx + rx, cy - ry, zBot);
  const b2 = project(cx + rx, cy + ry, zBot);
  const b3 = project(cx - rx, cy + ry, zBot);
  const shadow = [project(cx - rx, cy - ry, 0), project(cx + rx, cy - ry, 0), project(cx + rx, cy + ry, 0), project(cx - rx, cy + ry, 0)] as const;

  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
  tracePoints(ctx, shadow, true);
  ctx.fill();
  ctx.fillStyle = PALETTE.extrudeLeft;
  tracePoints(ctx, [top[3], top[2], b2, b3], true);
  ctx.fill();
  ctx.fillStyle = PALETTE.extrudeRight;
  tracePoints(ctx, [top[2], top[1], b1, b2], true);
  ctx.fill();
  ctx.fillStyle = style.topFill ?? PALETTE.slabPrimary;
  tracePoints(ctx, top, true);
  ctx.fill();

  if (style.gridLines && style.gridLines > 0) {
    ctx.strokeStyle = hexToRgba(PALETTE.platinum, 0.07);
    ctx.lineWidth = 0.65;
    for (let i = 1; i <= style.gridLines; i++) {
      const gx = lerp(cx - rx, cx + rx, i / (style.gridLines + 1));
      tracePoints(ctx, [project(gx, cy - ry, zTop), project(gx, cy + ry, zTop)]);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = style.stroke ?? hexToRgba(PALETTE.platinum, 0.22);
  ctx.lineWidth = style.strokeWidth ?? 1;
  tracePoints(ctx, top, true);
  ctx.stroke();

  if (style.activeGlow) {
    ctx.strokeStyle = hexToRgba(PALETTE.champagne, 0.42);
    ctx.lineWidth = 1.4;
    tracePoints(ctx, [top[0], top[1]]);
    ctx.stroke();
  }
  ctx.restore();
}

export function sampleCubic3D(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: number): Vec3 {
  const u = clamp(t, 0, 1);
  const inv = 1 - u;
  const inv2 = inv * inv;
  const u2 = u * u;
  return {
    x: inv2 * inv * p0.x + 3 * inv2 * u * p1.x + 3 * inv * u2 * p2.x + u2 * u * p3.x,
    y: inv2 * inv * p0.y + 3 * inv2 * u * p1.y + 3 * inv * u2 * p2.y + u2 * u * p3.y,
    z: inv2 * inv * p0.z + 3 * inv2 * u * p1.z + 3 * inv * u2 * p2.z + u2 * u * p3.z,
  };
}

export function buildCubicSamples(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, steps = 28): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i <= steps; i++) out.push(sampleCubic3D(p0, p1, p2, p3, i / steps));
  return out;
}

export function drawConduit3D(ctx: CanvasRenderingContext2D, project: IsoProjector, points: readonly Vec3[], stroke: string, lineWidth = 1.25, withShadow = true, dash?: readonly number[]): void {
  if (points.length < 2) return;
  ctx.save();
  if (withShadow) {
    ctx.strokeStyle = "rgba(0, 0, 0, 0.34)";
    ctx.lineWidth = lineWidth + 0.6;
    tracePoints(ctx, points.map((p) => project(p.x, p.y, 0)));
    ctx.stroke();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  if (dash && dash.length > 0) ctx.setLineDash([...dash]);
  tracePoints(ctx, points.map((p) => project(p.x, p.y, p.z)));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function samplePolyline(points: readonly Vec3[], t: number): Vec3 {
  const last = points.length - 1;
  const scaled = clamp(t, 0, 1) * last;
  const idx = Math.min(last - 1, Math.floor(scaled));
  const local = scaled - idx;
  const a = points[idx]!;
  const b = points[idx + 1]!;
  return { x: lerp(a.x, b.x, local), y: lerp(a.y, b.y, local), z: lerp(a.z, b.z, local) };
}

export function drawSignalPacket(ctx: CanvasRenderingContext2D, project: IsoProjector, points: readonly Vec3[], t: number, color: string, radius = 3.1): void {
  if (points.length < 2) return;
  const head = samplePolyline(points, t);
  const pHead = project(head.x, head.y, head.z);
  ctx.save();
  for (let i = 6; i >= 1; i--) {
    const tail = samplePolyline(points, clamp(t - i * 0.022, 0, 1));
    const pTail = project(tail.x, tail.y, tail.z);
    fillDisc(ctx, pTail.x, pTail.y, Math.max(1, radius * 0.65 * pTail.scale), hexToRgba(color, (1 - i / 7) * 0.34));
  }
  fillDisc(ctx, pHead.x, pHead.y, radius * 2.2 * pHead.scale, hexToRgba(color, 0.24));
  fillDisc(ctx, pHead.x, pHead.y, radius * pHead.scale, color);
  ctx.restore();
}

export function drawIsoRing(ctx: CanvasRenderingContext2D, project: IsoProjector, cx: number, cy: number, z: number, rx: number, ry: number, stroke: string, lineWidth = 1.1, segments = 56, dash?: readonly number[]): void {
  const pts: Point2D[] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    pts.push(project(cx + Math.cos(theta) * rx, cy + Math.sin(theta) * ry, z));
  }
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  if (dash && dash.length > 0) ctx.setLineDash([...dash]);
  tracePoints(ctx, pts, true);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawGatePrism(ctx: CanvasRenderingContext2D, project: IsoProjector, cx: number, cy: number, zBase: number, height: number, radius: number, pulse: number, beaconColor: string): void {
  const sides = 6;
  const basePts: Point2D[] = [];
  const topPts: Point2D[] = [];
  for (let i = 0; i < sides; i++) {
    const theta = (i / sides) * Math.PI * 2 + Math.PI / 6;
    const px = cx + Math.cos(theta) * radius;
    const py = cy + Math.sin(theta) * radius;
    basePts.push(project(px, py, zBase));
    topPts.push(project(px, py, zBase + height));
  }
  const core = project(cx, cy, zBase + height * 0.56);

  ctx.save();
  drawIsoRing(ctx, project, cx, cy, 0.02, radius * 1.45, radius * 1.45, hexToRgba(PALETTE.champagne, 0.16), 0.9, 36);
  const haloR = radius * (1.28 + pulse * 0.12);
  drawIsoRing(ctx, project, cx, cy, zBase + height * 0.52, haloR, haloR, hexToRgba(PALETTE.champagne, 0.28 + pulse * 0.18), 1.0, 42, [4, 4]);

  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides;
    ctx.fillStyle = i % 2 === 0 ? "rgba(17, 20, 26, 0.72)" : "rgba(22, 26, 34, 0.56)";
    tracePoints(ctx, [basePts[i]!, basePts[next]!, topPts[next]!, topPts[i]!], true);
    ctx.fill();
  }
  ctx.strokeStyle = hexToRgba(PALETTE.champagne, 0.68);
  ctx.lineWidth = 1.25;
  tracePoints(ctx, topPts, true);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(PALETTE.platinum, 0.28);
  ctx.lineWidth = 0.9;
  for (let i = 0; i < sides; i++) {
    tracePoints(ctx, [basePts[i]!, topPts[i]!]);
    ctx.stroke();
  }

  const glowR = (16 + pulse * 9) * core.scale;
  const beaconGlow = ctx.createRadialGradient(core.x, core.y, 1, core.x, core.y, glowR);
  beaconGlow.addColorStop(0, hexToRgba(beaconColor, 0.68));
  beaconGlow.addColorStop(0.55, hexToRgba(beaconColor, 0.16));
  beaconGlow.addColorStop(1, "rgba(7, 8, 10, 0)");
  fillDisc(ctx, core.x, core.y, glowR, beaconGlow);
  fillDisc(ctx, core.x, core.y, (3.2 + pulse * 1.1) * core.scale, beaconColor);
  ctx.restore();
}

export function drawMonoTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  align: CanvasTextAlign = "left",
  color: string = PALETTE.platinum,
  alpha = 0.82,
  fontSize = 10,
  bounds?: TagBounds,
): void {
  ctx.save();
  const availWidth = bounds ? Math.max(24, bounds.maxX - bounds.minX) : Infinity;
  let size = bounds && availWidth < 420 ? Math.max(7, Math.min(fontSize, fontSize * (availWidth < 260 ? 0.82 : 0.9))) : fontSize;
  const applyFont = (px: number) => {
    ctx.font = `500 ${px.toFixed(2)}px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace`;
  };
  const measureSpan = (px: number): { width: number; left: number; right: number } => {
    if (typeof ctx.measureText !== "function") {
      const est = text.length * px * 0.62;
      if (align === "center") return { width: est, left: est / 2, right: est / 2 };
      if (align === "right" || align === "end") return { width: est, left: est, right: 0 };
      return { width: est, left: 0, right: est };
    }
    const m = ctx.measureText(text);
    const hasBox = typeof m.actualBoundingBoxLeft === "number" && typeof m.actualBoundingBoxRight === "number";
    const boxW = hasBox ? m.actualBoundingBoxLeft + m.actualBoundingBoxRight : 0;
    const width = Math.max(m.width, boxW);
    if (align === "center") {
      return {
        width,
        left: Math.max(width / 2, hasBox ? m.actualBoundingBoxLeft : 0),
        right: Math.max(width / 2, hasBox ? m.actualBoundingBoxRight : 0),
      };
    }
    if (align === "right" || align === "end") {
      return { width, left: Math.max(width, hasBox ? m.actualBoundingBoxLeft : 0), right: hasBox ? Math.max(0, m.actualBoundingBoxRight) : 0 };
    }
    return { width, left: hasBox ? Math.max(0, m.actualBoundingBoxLeft) : 0, right: Math.max(width, hasBox ? m.actualBoundingBoxRight : 0) };
  };
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  applyFont(size);
  let span = measureSpan(size);
  if (bounds && span.width > availWidth && span.width > 0) {
    size = Math.max(6, size * (availWidth / span.width) * 0.96);
    applyFont(size);
    span = measureSpan(size);
  }
  let drawX = x;
  if (bounds) {
    const leftPad = Math.min(span.left, availWidth * 0.5);
    const rightPad = Math.min(span.right, availWidth * 0.5);
    if (align === "center") drawX = clamp(x, bounds.minX + leftPad, bounds.maxX - rightPad);
    else if (align === "right" || align === "end") drawX = clamp(x, bounds.minX + Math.min(span.left, availWidth), bounds.maxX - Math.min(span.right, availWidth * 0.1));
    else drawX = clamp(x, bounds.minX + Math.min(span.left, availWidth * 0.1), bounds.maxX - Math.min(span.right, availWidth));
  }
  const drawY = bounds?.minY !== undefined && bounds?.maxY !== undefined ? clamp(y, bounds.minY, bounds.maxY) : y;
  ctx.fillStyle = hexToRgba(color, alpha);
  if (bounds && span.width > availWidth) ctx.fillText(text, drawX, drawY, availWidth);
  else ctx.fillText(text, drawX, drawY);
  ctx.restore();
}

export function drawX32Emblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, opacity = 0.92): void {
  const s = size / 64;
  const ox = cx - size / 2;
  const oy = cy - size / 2;
  ctx.save();
  ctx.globalAlpha *= clamp(opacity, 0, 1);
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(ox, oy, size, size);
  ctx.strokeStyle = hexToRgba(PALETTE.platinum, 0.24);
  ctx.lineWidth = Math.max(1, 1.4 * s);
  ctx.strokeRect(ox + 2 * s, oy + 2 * s, 60 * s, 60 * s);
  ctx.fillStyle = PALETTE.platinum;
  ctx.beginPath();
  for (let i = 0; i < X32_MARK_VERTICES.length; i++) {
    const [vx, vy] = X32_MARK_VERTICES[i]!;
    if (i === 0) ctx.moveTo(ox + vx * s, oy + vy * s);
    else ctx.lineTo(ox + vx * s, oy + vy * s);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.champagne;
  ctx.fillRect(ox + 44 * s, oy + 42 * s, 6 * s, 4 * s);
  ctx.restore();
}
