interface Point2D {
  x: number;
  y: number;
}

interface SpineSample {
  x: number;
  y: number;
  tx: number;
  ty: number;
  ix: number;
  iy: number;
}

function roundPt(n: number): string {
  return n.toFixed(2);
}

/**
 * Sample a clockwise rounded-rectangle spine at arc-length distance `s`.
 * Returns position (x, y), unit tangent (tx, ty), and unit inward normal (ix, iy).
 */
function sampleRoundedRectSpine(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  sInput: number
): SpineSample {
  const r = Math.min(radius, width / 2 - 1, height / 2 - 1);
  const topLen = Math.max(0, width - 2 * r);
  const sideLen = Math.max(0, height - 2 * r);
  const arcLen = (Math.PI / 2) * r;
  const totalLen = 2 * topLen + 2 * sideLen + 4 * arcLen;

  let s = ((sInput % totalLen) + totalLen) % totalLen;

  // 1. Top edge (left -> right)
  if (s <= topLen) {
    return {
      x: x + r + s,
      y,
      tx: 1,
      ty: 0,
      ix: 0,
      iy: 1,
    };
  }
  s -= topLen;

  // 2. Top-right arc (-PI/2 -> 0)
  if (s <= arcLen) {
    const a = -Math.PI / 2 + s / r;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    return {
      x: x + width - r + r * ca,
      y: y + r + r * sa,
      tx: -sa,
      ty: ca,
      ix: -ca,
      iy: -sa,
    };
  }
  s -= arcLen;

  // 3. Right edge (top -> bottom)
  if (s <= sideLen) {
    return {
      x: x + width,
      y: y + r + s,
      tx: 0,
      ty: 1,
      ix: -1,
      iy: 0,
    };
  }
  s -= sideLen;

  // 4. Bottom-right arc (0 -> PI/2)
  if (s <= arcLen) {
    const a = s / r;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    return {
      x: x + width - r + r * ca,
      y: y + height - r + r * sa,
      tx: -sa,
      ty: ca,
      ix: -ca,
      iy: -sa,
    };
  }
  s -= arcLen;

  // 5. Bottom edge (right -> left)
  if (s <= topLen) {
    return {
      x: x + width - r - s,
      y: y + height,
      tx: -1,
      ty: 0,
      ix: 0,
      iy: -1,
    };
  }
  s -= topLen;

  // 6. Bottom-left arc (PI/2 -> PI)
  if (s <= arcLen) {
    const a = Math.PI / 2 + s / r;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    return {
      x: x + r + r * ca,
      y: y + height - r + r * sa,
      tx: -sa,
      ty: ca,
      ix: -ca,
      iy: -sa,
    };
  }
  s -= arcLen;

  // 7. Left edge (bottom -> top)
  if (s <= sideLen) {
    return {
      x,
      y: y + height - r - s,
      tx: 0,
      ty: -1,
      ix: 1,
      iy: 0,
    };
  }
  s -= sideLen;

  // 8. Top-left arc (PI -> 3*PI/2)
  const a = Math.PI + s / r;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  return {
    x: x + r + r * ca,
    y: y + r + r * sa,
    tx: -sa,
    ty: ca,
    ix: -ca,
    iy: -sa,
  };
}

/**
 * Generates a continuous, hand-drawn looped ribbon border path (prolate trochoid
 * mapped smoothly along a closed rounded-rectangle perimeter) using Hermite cubic Beziers.
 * Scales seamlessly across US Letter, A4, 1-up flyers, and 2-up cut-out cards.
 */
export function buildLoopedRibbonPath(
  x: number,
  y: number,
  width: number,
  height: number,
  options?: {
    targetPitch?: number;
    cornerRadius?: number;
    organicJitter?: number;
  }
): string {
  const targetPitch = options?.targetPitch ?? 54;
  const organicJitter = options?.organicJitter ?? 0.055;

  // Loop wave geometry derived from target pitch
  const vApprox = targetPitch / (2 * Math.PI);
  const rWApprox = vApprox * 1.18;

  // Inset the spine by rW so the outermost arch crests sit cleanly inside (x, y, width, height)
  const spineX = x + rWApprox;
  const spineY = y + rWApprox;
  const spineW = Math.max(40, width - rWApprox * 2);
  const spineH = Math.max(40, height - rWApprox * 2);
  const spineR = Math.min(
    options?.cornerRadius ?? rWApprox * 2.25,
    spineW * 0.25,
    spineH * 0.25
  );

  const topLen = Math.max(0, spineW - 2 * spineR);
  const sideLen = Math.max(0, spineH - 2 * spineR);
  const totalLen = 2 * topLen + 2 * sideLen + 2 * Math.PI * spineR;

  const loopCount = Math.max(16, Math.round(totalLen / targetPitch));
  const exactPitch = totalLen / loopCount;
  const v = exactPitch / (2 * Math.PI);
  const rU = v * 1.82;
  const rW = v * 1.16;

  // Offset phase slightly so loops wrap symmetrically around top-center
  const phaseOffset = -Math.PI * 0.15;

  const evalPoint = (s: number): Point2D => {
    const base = sampleRoundedRectSpine(spineX, spineY, spineW, spineH, spineR, s);
    const normAngle = (2 * Math.PI * s) / totalLen;
    const phi = (2 * Math.PI * loopCount * s) / totalLen + phaseOffset;

    // Gentle deterministic hand-drawn variation (zero randomness)
    const ampMod =
      1 +
      organicJitter * Math.sin(3 * normAngle + 0.6) +
      organicJitter * 0.65 * Math.cos(7 * normAngle - 0.9);
    const driftI =
      organicJitter * 16 * Math.sin(5 * normAngle + 1.2) +
      organicJitter * 10 * Math.cos(11 * normAngle);

    const uOff = rU * ampMod * Math.sin(phi);
    const wOff = -rW * ampMod * Math.cos(phi) + driftI;

    return {
      x: base.x + uOff * base.tx + wOff * base.ix,
      y: base.y + uOff * base.ty + wOff * base.iy,
    };
  };

  // 6 cubic Bezier segments per loop gives silky curvature and exact loop eyes
  const samples = loopCount * 6;
  const ds = totalLen / samples;
  const eps = Math.min(0.08, ds * 0.01);

  const points: Point2D[] = [];
  const derivatives: Point2D[] = [];

  for (let i = 0; i < samples; i++) {
    const s = i * ds;
    const p = evalPoint(s);
    const pPlus = evalPoint(s + eps);
    const pMinus = evalPoint(s - eps);
    points.push(p);
    derivatives.push({
      x: (pPlus.x - pMinus.x) / (2 * eps),
      y: (pPlus.y - pMinus.y) / (2 * eps),
    });
  }

  const cmds: string[] = [`M ${roundPt(points[0].x)} ${roundPt(points[0].y)}`];
  const scale = ds / 3;

  for (let i = 0; i < samples; i++) {
    const next = (i + 1) % samples;
    const p0 = points[i];
    const p1 = points[next];
    const d0 = derivatives[i];
    const d1 = derivatives[next];

    const c1x = p0.x + d0.x * scale;
    const c1y = p0.y + d0.y * scale;
    const c2x = p1.x - d1.x * scale;
    const c2y = p1.y - d1.y * scale;

    cmds.push(
      `C ${roundPt(c1x)} ${roundPt(c1y)} ${roundPt(c2x)} ${roundPt(c2y)} ${roundPt(p1.x)} ${roundPt(p1.y)}`
    );
  }

  cmds.push('Z');
  return cmds.join(' ');
}

/**
 * Generates a crisp outward-facing scalloped arch frame around a rectangle.
 * All cusps align cleanly at the four corners with uniform arch proportions.
 */
export function buildScallopedFramePath(
  x: number,
  y: number,
  width: number,
  height: number,
  options?: {
    targetScallopWidth?: number;
    archHeight?: number;
  }
): { outerPath: string; innerRect: { x: number; y: number; width: number; height: number } } {
  const targetWidth = options?.targetScallopWidth ?? 28;
  const archH = options?.archHeight ?? 11;
  const inset = archH * 0.85;

  const rx = x + inset;
  const ry = y + inset;
  const rw = Math.max(40, width - inset * 2);
  const rh = Math.max(40, height - inset * 2);

  const countX = Math.max(6, Math.round(rw / targetWidth));
  const countY = Math.max(6, Math.round(rh / targetWidth));
  const stepX = rw / countX;
  const stepY = rh / countY;

  const cmds: string[] = [`M ${roundPt(rx)} ${roundPt(ry)}`];

  // Top edge (left -> right, outward normal = (0, -1))
  for (let i = 0; i < countX; i++) {
    const x0 = rx + i * stepX;
    const x1 = rx + (i + 1) * stepX;
    cmds.push(
      `C ${roundPt(x0 + stepX * 0.14)} ${roundPt(ry - archH)} ${roundPt(x1 - stepX * 0.14)} ${roundPt(ry - archH)} ${roundPt(x1)} ${roundPt(ry)}`
    );
  }

  // Right edge (top -> bottom, outward normal = (1, 0))
  for (let i = 0; i < countY; i++) {
    const y0 = ry + i * stepY;
    const y1 = ry + (i + 1) * stepY;
    cmds.push(
      `C ${roundPt(rx + rw + archH)} ${roundPt(y0 + stepY * 0.14)} ${roundPt(rx + rw + archH)} ${roundPt(y1 - stepY * 0.14)} ${roundPt(rx + rw)} ${roundPt(y1)}`
    );
  }

  // Bottom edge (right -> left, outward normal = (0, 1))
  for (let i = 0; i < countX; i++) {
    const x0 = rx + rw - i * stepX;
    const x1 = rx + rw - (i + 1) * stepX;
    cmds.push(
      `C ${roundPt(x0 - stepX * 0.14)} ${roundPt(ry + rh + archH)} ${roundPt(x1 + stepX * 0.14)} ${roundPt(ry + rh + archH)} ${roundPt(x1)} ${roundPt(ry + rh)}`
    );
  }

  // Left edge (bottom -> top, outward normal = (-1, 0))
  for (let i = 0; i < countY; i++) {
    const y0 = ry + rh - i * stepY;
    const y1 = ry + rh - (i + 1) * stepY;
    cmds.push(
      `C ${roundPt(rx - archH)} ${roundPt(y0 - stepY * 0.14)} ${roundPt(rx - archH)} ${roundPt(y1 + stepY * 0.14)} ${roundPt(rx)} ${roundPt(y1)}`
    );
  }

  cmds.push('Z');

  const innerGap = Math.max(7, archH * 0.68);
  return {
    outerPath: cmds.join(' '),
    innerRect: {
      x: rx + innerGap,
      y: ry + innerGap,
      width: Math.max(20, rw - innerGap * 2),
      height: Math.max(20, rh - innerGap * 2),
    },
  };
}
