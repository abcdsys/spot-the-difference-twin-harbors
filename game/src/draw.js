// Twin Harbors drawing helpers: small canvas primitives shared by every scene.
// All coordinates live in the game's 960x600 logical space; scenes scale nothing
// themselves, the page sizes the canvases and the engine maps clicks back.

// Deterministic PRNG (mulberry32) so decorative detail lands identically on
// both canvases every frame: the only differences are the planted ones.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 3;
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation || 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function rect(ctx, x, y, w, h, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 2;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function curve(ctx, x1, y1, cx, cy, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 2;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function vGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// A puffy cloud built from overlapping ellipses; `scale` sizes it.
export function cloud(ctx, x, y, scale, fill) {
  const s = scale || 1;
  ellipse(ctx, x, y, 46 * s, 20 * s, fill);
  ellipse(ctx, x - 30 * s, y + 6 * s, 30 * s, 15 * s, fill);
  ellipse(ctx, x + 32 * s, y + 6 * s, 32 * s, 16 * s, fill);
  ellipse(ctx, x + 2 * s, y - 12 * s, 30 * s, 17 * s, fill);
}

// A five-point star centered at (x, y).
export function star(ctx, x, y, r, fill, rotation) {
  const rot = rotation || -Math.PI / 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

// A simple gull: two arcs meeting at the body.
export function gull(ctx, x, y, scale, stroke) {
  const s = scale || 1;
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

// A pine tree: trunk plus three stacked foliage triangles.
export function pine(ctx, x, y, height, trunkColor, leafColor) {
  const w = height * 0.42;
  rect(ctx, x - height * 0.035, y - height * 0.16, height * 0.07, height * 0.16, trunkColor);
  tri(ctx, x - w / 2, y - height * 0.12, x + w / 2, y - height * 0.12, x, y - height * 0.62, leafColor);
  tri(ctx, x - w * 0.38, y - height * 0.42, x + w * 0.38, y - height * 0.42, x, y - height * 0.85, leafColor);
  tri(ctx, x - w * 0.26, y - height * 0.66, x + w * 0.26, y - height * 0.66, x, y - height, leafColor);
}

// Wavy water sparkle: short horizontal strokes scattered by a seeded rng.
export function sparkles(ctx, rng, x0, y0, x1, y1, count, color, maxLen) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    const len = 6 + rng() * (maxLen || 22);
    ctx.lineWidth = 1.4 + rng() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
}

export function text(ctx, str, x, y, font, fill, align) {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
