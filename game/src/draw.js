// Shared canvas drawing helpers for Twin Harbors scenes.
// Every scene is drawn in a 960x600 logical space with plain 2D primitives.

export const W = 960;
export const H = 600;

/** Deterministic PRNG so both canvases scatter identically. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function skyRect(ctx, y0, y1, stops) {
  ctx.fillStyle = vgrad(ctx, y0, y1, stops);
  ctx.fillRect(0, y0, W, y1 - y0);
}

/** A puffy cloud centered at (x, y) with overall half-width w. */
export function cloud(ctx, x, y, w, color = '#ffffff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.32, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.45, y + w * 0.08, w * 0.55, w * 0.24, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.45, y + w * 0.06, w * 0.6, w * 0.26, 0, 0, Math.PI * 2);
  ctx.ellipse(x, y - w * 0.18, w * 0.55, w * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A simple gull: two arcs. scale ~ wingspan/2. */
export function gull(ctx, x, y, s, color = '#2c3e50') {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - s * 0.55, y + s * 0.1, s * 0.55, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.55, y + s * 0.1, s * 0.55, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** A pine tree with trunk base at (x, y), height h. */
export function pine(ctx, x, y, h, color = '#1e6b3a', trunk = '#5a3d24') {
  rect(ctx, x - h * 0.04, y - h * 0.18, h * 0.08, h * 0.18, trunk);
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const tw = h * (0.52 - i * 0.11);
    const ty = y - h * 0.14 - i * h * 0.26;
    poly(ctx, [[x - tw / 2, ty], [x + tw / 2, ty], [x, ty - h * 0.34]], color);
  }
}

/** A lantern: rounded body with cap and glow when lit. */
export function lantern(ctx, x, y, r, body, lit) {
  if (lit) {
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x, y, r * 0.82, r, body);
  rect(ctx, x - r * 0.34, y - r * 1.12, r * 0.68, r * 0.2, '#7a4a21');
  rect(ctx, x - r * 0.34, y + r * 0.94, r * 0.68, r * 0.18, '#7a4a21');
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.5;
  for (const f of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.82 * Math.cos(f * 1.2), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (lit) circle(ctx, x, y, r * 0.3, '#ffe9a8');
}

/** Sparkle crosses scattered deterministically in a box. */
export function sparkles(ctx, seed, x0, y0, x1, y1, n, color, maxR = 3) {
  const rnd = mulberry32(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0);
    const y = y0 + rnd() * (y1 - y0);
    const r = 1 + rnd() * maxR;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Horizontal wavy water lines. */
export function waves(ctx, seed, y0, y1, color, rows = 7) {
  const rnd = mulberry32(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const y = y0 + ((y1 - y0) * (r + 0.5)) / rows;
    let x = -20 + rnd() * 30;
    while (x < W + 20) {
      const len = 26 + rnd() * 46;
      ctx.beginPath();
      ctx.arc(x + len / 2, y, len / 2, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      x += len + 18 + rnd() * 40;
    }
  }
}
