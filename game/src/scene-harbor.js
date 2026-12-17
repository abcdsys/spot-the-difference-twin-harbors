// Scene: Harbor at Dawn. 21 differences in a 960x600 logical space.
import { W, H, rect, rrect, circle, ellipse, line, poly, skyRect, cloud, gull, sparkles, waves } from './draw.js';

export const differences = [
  { id: 'harbor-sun', x: 720, y: 120, r: 44, label: 'sun behind a cloud' },
  { id: 'harbor-lamp', x: 150, y: 180, r: 36, label: 'lighthouse lamp dark' },
  { id: 'harbor-stripes', x: 150, y: 300, r: 38, label: 'lighthouse stripes missing' },
  { id: 'harbor-sail', x: 430, y: 400, r: 42, label: 'sailboat sail missing' },
  { id: 'harbor-hull', x: 430, y: 470, r: 38, label: 'sailboat hull color' },
  { id: 'harbor-fishing', x: 640, y: 430, r: 42, label: 'fishing boat missing' },
  { id: 'harbor-buoy-color', x: 300, y: 500, r: 30, label: 'buoy color' },
  { id: 'harbor-buoy-stripe', x: 560, y: 530, r: 30, label: 'buoy stripe missing' },
  { id: 'harbor-gull-a', x: 330, y: 110, r: 28, label: 'gull missing' },
  { id: 'harbor-gull-b', x: 520, y: 80, r: 28, label: 'gull missing' },
  { id: 'harbor-flag', x: 820, y: 240, r: 30, label: 'pier flag missing' },
  { id: 'harbor-crates', x: 790, y: 470, r: 38, label: 'one crate missing' },
  { id: 'harbor-barrel', x: 700, y: 520, r: 30, label: 'barrel missing' },
  { id: 'harbor-cloud', x: 240, y: 90, r: 38, label: 'cloud missing' },
  { id: 'harbor-reflection', x: 720, y: 420, r: 36, label: 'sun reflection missing' },
  { id: 'harbor-rope', x: 880, y: 400, r: 28, label: 'rope coil missing' },
  { id: 'harbor-lantern', x: 860, y: 330, r: 28, label: 'pier lantern unlit' },
  { id: 'harbor-anchor', x: 120, y: 520, r: 30, label: 'anchor marker missing' },
  { id: 'harbor-crest', x: 480, y: 560, r: 32, label: 'wave crest missing' },
  { id: 'harbor-hill', x: 60, y: 300, r: 36, label: 'distant hill missing' },
  { id: 'harbor-star', x: 90, y: 70, r: 26, label: 'morning star missing' },
];

function drawLighthouse(ctx, alt) {
  // Rocky point
  poly(ctx, [[70, 360], [230, 360], [200, 395], [100, 395]], '#6b7a8d');
  poly(ctx, [[95, 360], [205, 360], [190, 380], [110, 380]], '#7d8ea3');
  // Tower
  poly(ctx, [[128, 360], [172, 360], [164, 205], [136, 205]], '#f4f1e8');
  if (!alt.has('harbor-stripes')) {
    poly(ctx, [[133, 315], [167, 315], [165, 288], [135, 288]], '#d64541');
    poly(ctx, [[136, 262], [164, 262], [163, 238], [137, 238]], '#d64541');
  }
  // Gallery + lamp room
  rect(ctx, 128, 196, 44, 8, '#37474f');
  rect(ctx, 136, 168, 28, 28, '#37474f');
  if (!alt.has('harbor-lamp')) {
    const g = ctx.createRadialGradient(150, 182, 4, 150, 182, 70);
    g.addColorStop(0, 'rgba(255,224,130,0.85)');
    g.addColorStop(1, 'rgba(255,224,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(150, 182, 70, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, 150, 182, 9, '#ffe082');
  } else {
    circle(ctx, 150, 182, 9, '#546e7a');
  }
  poly(ctx, [[132, 168], [168, 168], [150, 148]], '#c0392b');
  // Door + window
  rrect(ctx, 143, 330, 14, 24, 6, '#37474f');
  circle(ctx, 150, 300, 5, '#ffd54f');
}

function drawSailboat(ctx, alt) {
  const x = 430;
  const waterY = 478;
  // Mast + rigging
  line(ctx, x, waterY - 8, x, 352, '#5d4037', 4);
  line(ctx, x, 356, x - 52, waterY - 10, 'rgba(55,71,79,0.7)', 1.5);
  line(ctx, x, 356, x + 52, waterY - 10, 'rgba(55,71,79,0.7)', 1.5);
  if (!alt.has('harbor-sail')) {
    poly(ctx, [[x + 4, 360], [x + 4, 452], [x + 50, 452]], '#ffffff');
    poly(ctx, [[x - 4, 368], [x - 4, 452], [x - 40, 452]], '#ffe9c9');
  }
  // Hull
  const hull = alt.has('harbor-hull') ? '#2471a3' : '#c0392b';
  poly(ctx, [[x - 58, waterY - 8], [x + 58, waterY - 8], [x + 42, waterY + 16], [x - 42, waterY + 16]], hull);
  rect(ctx, x - 58, waterY - 14, 116, 7, '#7b4b2a');
  ellipse(ctx, x, waterY + 22, 62, 6, 'rgba(255,255,255,0.35)');
}

function drawFishingBoat(ctx) {
  const x = 640;
  const y = 448;
  poly(ctx, [[x - 62, y], [x + 62, y], [x + 44, y + 22], [x - 44, y + 22]], '#1a7f64');
  rect(ctx, x - 62, y - 6, 124, 7, '#14532d');
  rrect(ctx, x - 16, y - 34, 38, 28, 3, '#f7f3e3');
  rect(ctx, x - 9, y - 28, 10, 10, '#7ec8e3');
  rect(ctx, x + 6, y - 28, 10, 10, '#7ec8e3');
  line(ctx, x + 34, y - 6, x + 34, y - 44, '#5d4037', 3);
  circle(ctx, x + 34, y - 48, 4, '#ffd54f');
  ellipse(ctx, x, y + 28, 66, 6, 'rgba(255,255,255,0.3)');
}

function drawBuoy(ctx, x, y, body, stripe) {
  poly(ctx, [[x - 16, y + 10], [x + 16, y + 10], [x + 9, y - 18], [x - 9, y - 18]], body);
  if (stripe) rect(ctx, x - 12, y - 6, 24, 7, '#ffffff');
  circle(ctx, x, y - 23, 5, '#37474f');
  ellipse(ctx, x, y + 15, 22, 4, 'rgba(255,255,255,0.35)');
}

function drawPier(ctx, alt) {
  // Deck
  poly(ctx, [[660, 600], [960, 600], [960, 452], [720, 452]], '#8a6a45');
  poly(ctx, [[720, 452], [960, 452], [960, 466], [726, 466]], '#a07c50');
  for (let i = 0; i < 5; i++) {
    line(ctx, 735 + i * 52, 458, 745 + i * 52, 598, 'rgba(90,60,30,0.45)', 3);
  }
  // Posts
  rect(ctx, 716, 430, 10, 60, '#6d4c2f');
  rect(ctx, 940, 430, 10, 60, '#6d4c2f');
  // Flag pole + flag
  line(ctx, 820, 452, 820, 218, '#5d4037', 4);
  if (!alt.has('harbor-flag')) {
    poly(ctx, [[820, 222], [856, 232], [820, 244]], '#e74c3c');
  }
  // Lantern post
  line(ctx, 860, 452, 860, 338, '#37474f', 4);
  const lit = !alt.has('harbor-lantern');
  if (lit) {
    const g = ctx.createRadialGradient(860, 326, 3, 860, 326, 46);
    g.addColorStop(0, 'rgba(255,214,120,0.6)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(860, 326, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  rrect(ctx, 850, 312, 20, 26, 3, '#263238');
  circle(ctx, 860, 325, 6, lit ? '#ffe082' : '#546e7a');
  // Crates
  const crate = (x, y, s) => {
    rect(ctx, x, y, s, s, '#b07d4f');
    ctx.strokeStyle = '#7b4b2a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
    line(ctx, x + 2, y + 2, x + s - 2, y + s - 2, '#7b4b2a', 2);
  };
  crate(762, 452, 36);
  crate(798, 452, 36);
  if (!alt.has('harbor-crates')) crate(780, 418, 36);
  // Barrel
  if (!alt.has('harbor-barrel')) {
    rrect(ctx, 686, 496, 28, 40, 7, '#7a4a21');
    line(ctx, 686, 508, 714, 508, '#4e2f14', 3);
    line(ctx, 686, 524, 714, 524, '#4e2f14', 3);
  }
  // Rope coil
  if (!alt.has('harbor-rope')) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    for (const r of [16, 11, 6]) {
      ctx.beginPath();
      ctx.ellipse(880, 402, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function draw(ctx, alt) {
  // Sky
  skyRect(ctx, 0, 360, [[0, '#2e4a7a'], [0.45, '#7f9fc4'], [0.78, '#f2b879'], [1, '#f7c873']]);
  // Morning star
  if (!alt.has('harbor-star')) {
    circle(ctx, 90, 70, 3.5, '#fff8d6');
    line(ctx, 90, 58, 90, 82, 'rgba(255,248,214,0.8)', 2);
    line(ctx, 78, 70, 102, 70, 'rgba(255,248,214,0.8)', 2);
  }
  // Sun
  const sunG = ctx.createRadialGradient(720, 120, 10, 720, 120, 130);
  sunG.addColorStop(0, 'rgba(255,214,120,0.75)');
  sunG.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(720, 120, 130, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 720, 120, 34, '#ffd76e');
  circle(ctx, 720, 120, 27, '#ffe9a8');
  if (alt.has('harbor-sun')) cloud(ctx, 716, 116, 62, '#e8edf2');
  // Clouds
  if (!alt.has('harbor-cloud')) cloud(ctx, 240, 90, 58, '#f6e8dd');
  cloud(ctx, 470, 150, 44, '#eef0ea');
  cloud(ctx, 870, 70, 40, '#f6e8dd');
  // Gulls
  if (!alt.has('harbor-gull-a')) gull(ctx, 330, 110, 20);
  if (!alt.has('harbor-gull-b')) gull(ctx, 520, 80, 17);
  gull(ctx, 600, 130, 14);
  // Distant hill
  if (!alt.has('harbor-hill')) {
    poly(ctx, [[0, 360], [0, 318], [46, 292], [92, 318], [120, 360]], '#5d7d99');
  }
  // Sea
  skyRect(ctx, 360, H, [[0, '#f0a868'], [0.18, '#5f93b8'], [1, '#2f6d96']]);
  // Sun reflection path
  if (!alt.has('harbor-reflection')) {
    ctx.fillStyle = 'rgba(255,205,110,0.5)';
    for (let i = 0; i < 9; i++) {
      const y = 372 + i * 13;
      const w = 26 + i * 9;
      const jitter = ((i * 37) % 17) - 8;
      ctx.beginPath();
      ctx.ellipse(720 + jitter, y, w, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  waves(ctx, 11, 380, 590, 'rgba(255,255,255,0.28)', 8);
  sparkles(ctx, 23, 20, 380, 940, 590, 40, 'rgba(255,255,255,0.35)', 2);
  // Wave crest
  if (!alt.has('harbor-crest')) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(480, 562, 26, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(505, 566, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  drawLighthouse(ctx, alt);
  drawSailboat(ctx, alt);
  if (!alt.has('harbor-fishing')) drawFishingBoat(ctx);
  drawBuoy(ctx, 300, 500, alt.has('harbor-buoy-color') ? '#27ae60' : '#e74c3c', true);
  drawBuoy(ctx, 560, 530, '#f39c12', !alt.has('harbor-buoy-stripe'));
  // Anchor marker
  if (!alt.has('harbor-anchor')) {
    ctx.strokeStyle = '#ecf0f1';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(120, 506, 6, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, 120, 512, 120, 536, '#ecf0f1', 4);
    line(ctx, 108, 520, 132, 520, '#ecf0f1', 4);
    ctx.beginPath();
    ctx.arc(120, 526, 13, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  drawPier(ctx, alt);
}

export const scene = { key: 'harbor', name: 'Harbor at Dawn', differences, draw };
