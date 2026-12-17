// Scene: Lakeside Picnic. 18 differences in a 960x600 logical space.
import { W, H, rect, rrect, circle, ellipse, line, poly, skyRect, cloud, pine, sparkles, waves } from './draw.js';

export const differences = [
  { id: 'lake-snowcap', x: 300, y: 120, r: 42, label: 'snow cap missing' },
  { id: 'lake-cloud', x: 650, y: 90, r: 38, label: 'cloud missing' },
  { id: 'lake-duck', x: 520, y: 400, r: 30, label: 'duck missing' },
  { id: 'lake-boat', x: 700, y: 380, r: 38, label: 'rowboat missing' },
  { id: 'lake-tent', x: 150, y: 500, r: 40, label: 'tent color' },
  { id: 'lake-blanket', x: 420, y: 520, r: 38, label: 'blanket pattern missing' },
  { id: 'lake-basket', x: 500, y: 540, r: 28, label: 'picnic basket missing' },
  { id: 'lake-pine-tall', x: 80, y: 320, r: 34, label: 'pine top missing' },
  { id: 'lake-pines', x: 860, y: 330, r: 34, label: 'one pine missing' },
  { id: 'lake-reflection', x: 300, y: 360, r: 36, label: 'mountain reflection missing' },
  { id: 'lake-sun', x: 850, y: 110, r: 34, label: 'sun behind a cloud' },
  { id: 'lake-bird', x: 450, y: 150, r: 26, label: 'bird missing' },
  { id: 'lake-flowers', x: 250, y: 560, r: 26, label: 'flowers missing' },
  { id: 'lake-rock', x: 620, y: 500, r: 28, label: 'shore rock missing' },
  { id: 'lake-fish', x: 380, y: 430, r: 26, label: 'jumping fish missing' },
  { id: 'lake-flag', x: 150, y: 430, r: 26, label: 'tent flag missing' },
  { id: 'lake-cloud-small', x: 120, y: 80, r: 28, label: 'small cloud missing' },
  { id: 'lake-lily', x: 760, y: 450, r: 26, label: 'lily pads missing' },
];

export function draw(ctx, alt) {
  // Sky
  skyRect(ctx, 0, 300, [[0, '#7ec8e3'], [0.6, '#a8dcf0'], [1, '#d8f2fb']]);
  // Sun
  const sunG = ctx.createRadialGradient(850, 110, 8, 850, 110, 100);
  sunG.addColorStop(0, 'rgba(255,230,150,0.8)');
  sunG.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(850, 110, 100, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 850, 110, 28, '#ffd76e');
  circle(ctx, 850, 110, 21, '#ffeeb0');
  if (alt.has('lake-sun')) cloud(ctx, 846, 108, 52, '#f2f7fa');
  // Clouds
  if (!alt.has('lake-cloud')) cloud(ctx, 650, 90, 56);
  if (!alt.has('lake-cloud-small')) cloud(ctx, 120, 80, 34);
  cloud(ctx, 520, 60, 30);
  // Bird
  if (!alt.has('lake-bird')) {
    ellipse(ctx, 450, 150, 10, 6, '#2c3e50');
    circle(ctx, 459, 146, 4.5, '#2c3e50');
    poly(ctx, [[463, 146], [470, 148], [463, 150]], '#f39c12');
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(442, 142, 9, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  // Far hills
  poly(ctx, [[0, 300], [0, 250], [140, 215], [280, 250], [280, 300]], '#8fb8d8');
  poly(ctx, [[620, 300], [700, 235], [840, 255], [960, 225], [960, 300]], '#8fb8d8');
  // Main mountain
  poly(ctx, [[120, 300], [300, 92], [480, 300]], '#5d84a6');
  poly(ctx, [[300, 92], [480, 300], [360, 300]], '#4a6f8f');
  if (!alt.has('lake-snowcap')) {
    poly(ctx, [[262, 140], [300, 92], [338, 140], [322, 130], [308, 146], [296, 128], [282, 144]], '#ffffff');
  }
  // Tree line at mountain base
  for (let i = 0; i < 7; i++) {
    pine(ctx, 140 + i * 52, 306, 44 + (i % 3) * 8, '#2e7d4f');
  }
  // Lake
  skyRect(ctx, 300, 475, [[0, '#9fd4ec'], [0.5, '#6db3d8'], [1, '#4a90c2']]);
  // Mountain reflection
  if (!alt.has('lake-reflection')) {
    ctx.fillStyle = 'rgba(93,132,166,0.45)';
    poly(ctx, [[185, 318], [300, 408], [415, 318]], 'rgba(93,132,166,0.45)');
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    poly(ctx, [[272, 330], [300, 352], [328, 330]], 'rgba(255,255,255,0.4)');
  }
  waves(ctx, 31, 315, 465, 'rgba(255,255,255,0.3)', 6);
  sparkles(ctx, 41, 30, 315, 930, 465, 34, 'rgba(255,255,255,0.45)', 2);
  // Jumping fish
  if (!alt.has('lake-fish')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(380, 438, 20, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.ellipse(380, 424, 13, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    poly(ctx, [[368, 430], [358, 424], [368, 418]], '#e67e22');
    circle(ctx, 386, 421, 2, '#263238');
  }
  // Duck
  if (!alt.has('lake-duck')) {
    ellipse(ctx, 520, 404, 17, 9, '#ffffff');
    circle(ctx, 534, 396, 7, '#ffffff');
    poly(ctx, [[540, 396], [549, 398], [540, 401]], '#f39c12');
    circle(ctx, 536, 395, 1.8, '#263238');
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(520, 414, 24, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Rowboat
  if (!alt.has('lake-boat')) {
    poly(ctx, [[652, 392], [748, 392], [730, 412], [670, 412]], '#a0522d');
    rect(ctx, 652, 386, 96, 7, '#7b3f1d');
    line(ctx, 716, 388, 744, 362, '#7b3f1d', 4);
    ellipse(ctx, 700, 418, 52, 5, 'rgba(255,255,255,0.35)');
  }
  // Lily pads
  if (!alt.has('lake-lily')) {
    ellipse(ctx, 748, 450, 14, 5, '#2e9e5b');
    ellipse(ctx, 772, 456, 11, 4, '#27ae60');
    circle(ctx, 756, 446, 4, '#f8a5c2');
  }
  // Shore grass
  skyRect(ctx, 475, H, [[0, '#7ec850'], [1, '#4e9e3a']]);
  sparkles(ctx, 53, 10, 490, 950, 595, 50, 'rgba(255,255,255,0.25)', 1.6);
  // Tall pine (left)
  if (!alt.has('lake-pine-tall')) {
    pine(ctx, 80, 360, 130);
  } else {
    pine(ctx, 80, 360, 92);
  }
  // Pines (right)
  pine(ctx, 832, 375, 96);
  if (!alt.has('lake-pines')) pine(ctx, 888, 380, 78);
  pine(ctx, 60, 470, 70);
  pine(ctx, 920, 480, 66);
  // Tent
  const tentColor = alt.has('lake-tent') ? '#27ae60' : '#e67e22';
  poly(ctx, [[98, 540], [202, 540], [150, 458]], tentColor);
  poly(ctx, [[150, 458], [202, 540], [150, 540]], alt.has('lake-tent') ? '#1e8449' : '#ca6f1e');
  poly(ctx, [[132, 540], [168, 540], [150, 498]], '#5d4037');
  line(ctx, 150, 458, 150, 424, '#5d4037', 3);
  if (!alt.has('lake-flag')) {
    poly(ctx, [[150, 426], [172, 432], [150, 439]], '#e74c3c');
  }
  // Picnic blanket
  ctx.save();
  ctx.translate(420, 525);
  ctx.rotate(-0.04);
  if (!alt.has('lake-blanket')) {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        rect(ctx, -54 + c * 18, -22 + r * 12, 18, 12, (r + c) % 2 ? '#e74c3c' : '#fdfefe');
      }
    }
  } else {
    rect(ctx, -54, -22, 108, 48, '#e74c3c');
  }
  ctx.restore();
  // Plates on the blanket
  circle(ctx, 392, 518, 9, '#ffffff');
  circle(ctx, 392, 518, 5, '#f5cba7');
  circle(ctx, 448, 532, 9, '#ffffff');
  circle(ctx, 448, 532, 5, '#a9dfbf');
  // Basket
  if (!alt.has('lake-basket')) {
    rrect(ctx, 482, 524, 36, 28, 4, '#b07d4f');
    ctx.strokeStyle = '#7b4b2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(500, 526, 15, Math.PI, 0);
    ctx.stroke();
    rect(ctx, 482, 536, 36, 4, '#7b4b2a');
  }
  // Shore rock
  if (!alt.has('lake-rock')) {
    poly(ctx, [[596, 512], [608, 492], [634, 488], [646, 512]], '#90a4ae');
    poly(ctx, [[608, 492], [634, 488], [640, 500], [614, 502]], '#b0bec5');
  }
  // Flower patch
  if (!alt.has('lake-flowers')) {
    const cols = ['#f8a5c2', '#f7d154', '#ffffff', '#c39bd3', '#f1948a'];
    for (let i = 0; i < 7; i++) {
      const x = 226 + i * 9;
      const y = 556 + (i % 3) * 5;
      line(ctx, x, y + 8, x, y, '#2e7d4f', 2);
      circle(ctx, x, y - 2, 4, cols[i % cols.length]);
      circle(ctx, x, y - 2, 1.6, '#f9e79f');
    }
  }
}

export const scene = { key: 'lake', name: 'Lakeside Picnic', differences, draw };
