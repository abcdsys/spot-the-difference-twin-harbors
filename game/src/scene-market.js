// Scene: Night Market. 16 differences in a 960x600 logical space.
import { W, H, rect, rrect, circle, ellipse, line, poly, skyRect, sparkles, lantern } from './draw.js';

export const differences = [
  { id: 'market-moon', x: 830, y: 90, r: 38, label: 'moon shape changed' },
  { id: 'market-lantern-color', x: 180, y: 220, r: 30, label: 'lantern color' },
  { id: 'market-lantern-pair', x: 420, y: 200, r: 30, label: 'one lantern missing' },
  { id: 'market-sign', x: 300, y: 300, r: 36, label: 'sign star missing' },
  { id: 'market-awning', x: 520, y: 290, r: 38, label: 'awning stripes missing' },
  { id: 'market-wheel', x: 640, y: 470, r: 30, label: 'cart wheel missing' },
  { id: 'market-steam', x: 640, y: 360, r: 30, label: 'steam missing' },
  { id: 'market-bulb', x: 480, y: 140, r: 34, label: 'one string bulb dark' },
  { id: 'market-cat', x: 120, y: 500, r: 28, label: 'cat missing' },
  { id: 'market-umbrella', x: 760, y: 300, r: 36, label: 'umbrella missing' },
  { id: 'market-balloons', x: 90, y: 180, r: 32, label: 'balloons missing' },
  { id: 'market-star', x: 150, y: 70, r: 24, label: 'bright star missing' },
  { id: 'market-bunting', x: 600, y: 180, r: 32, label: 'bunting flags missing' },
  { id: 'market-jar', x: 380, y: 430, r: 28, label: 'jar missing' },
  { id: 'market-stool', x: 250, y: 520, r: 28, label: 'stool missing' },
  { id: 'market-window', x: 880, y: 420, r: 30, label: 'window dark' },
];

function stall(ctx, x, y, w, awning, alt) {
  // Posts + counter
  rect(ctx, x, y + 40, 8, 130, '#5d4037');
  rect(ctx, x + w - 8, y + 40, 8, 130, '#5d4037');
  rect(ctx, x - 6, y + 118, w + 12, 14, '#7b4b2a');
  rect(ctx, x - 6, y + 132, w + 12, 38, '#6d4c2f');
  // Goods on the counter
  const goods = ['#e74c3c', '#f39c12', '#27ae60', '#e67e22', '#f1c40f'];
  for (let i = 0; i < 5; i++) {
    circle(ctx, x + 18 + i * ((w - 36) / 4), y + 108, 9, goods[i % goods.length]);
  }
  // Awning
  if (awning === 'striped' && !alt.has('market-awning')) {
    for (let i = 0; i < 6; i++) {
      poly(ctx, [
        [x - 14 + i * ((w + 28) / 6), y + 42],
        [x - 14 + (i + 1) * ((w + 28) / 6), y + 42],
        [x - 4 + (i + 1) * ((w + 8) / 6), y],
        [x - 4 + i * ((w + 8) / 6), y],
      ], i % 2 ? '#f5f0e1' : '#c0392b');
    }
  } else {
    poly(ctx, [[x - 14, y + 42], [x + w + 14, y + 42], [x + w + 4, y], [x - 4, y]], awning === 'striped' ? '#c0392b' : awning);
  }
  line(ctx, x - 14, y + 42, x + w + 14, y + 42, '#4e2f14', 3);
}

function person(ctx, x, y, s, color) {
  circle(ctx, x, y - s * 0.62, s * 0.16, color);
  rrect(ctx, x - s * 0.17, y - s * 0.48, s * 0.34, s * 0.5, s * 0.1, color);
}

export function draw(ctx, alt) {
  // Night sky
  skyRect(ctx, 0, 250, [[0, '#101c3a'], [0.7, '#1d2f57'], [1, '#2c4470']]);
  sparkles(ctx, 7, 10, 10, 950, 230, 90, 'rgba(255,255,255,0.8)', 1.6);
  // Bright star
  if (!alt.has('market-star')) {
    circle(ctx, 150, 70, 3, '#fff8d6');
    line(ctx, 150, 58, 150, 82, 'rgba(255,248,214,0.85)', 2);
    line(ctx, 138, 70, 162, 70, 'rgba(255,248,214,0.85)', 2);
  }
  // Moon: crescent vs full
  circle(ctx, 830, 90, 30, '#f7e7b4');
  if (!alt.has('market-moon')) {
    circle(ctx, 844, 82, 26, '#16264c');
  } else {
    circle(ctx, 820, 82, 5, 'rgba(190,160,90,0.5)');
    circle(ctx, 838, 102, 4, 'rgba(190,160,90,0.5)');
  }
  // Distant rooftops
  poly(ctx, [[0, 250], [0, 205], [90, 185], [180, 205], [180, 250]], '#16264c');
  poly(ctx, [[700, 250], [700, 195], [800, 175], [960, 200], [960, 250]], '#16264c');
  // Building with window (right)
  rect(ctx, 838, 300, 122, 220, '#24355e');
  poly(ctx, [[830, 300], [968, 300], [899, 268]], '#16264c');
  rrect(ctx, 864, 404, 32, 34, 3, alt.has('market-window') ? '#31456e' : '#ffd76e');
  line(ctx, 880, 404, 880, 438, '#16264c', 3);
  rrect(ctx, 864, 330, 32, 30, 3, '#ffd76e');
  rrect(ctx, 912, 330, 32, 30, 3, '#31456e');
  // Ground
  skyRect(ctx, 480, H, [[0, '#2a2f45'], [1, '#1b1f30']]);
  rect(ctx, 0, 478, W, 4, '#3d4666');
  // String lights across the top
  ctx.strokeStyle = 'rgba(230,230,240,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 118);
  ctx.quadraticCurveTo(480, 190, 920, 110);
  ctx.stroke();
  const bulbColors = ['#ffd76e', '#ff9f68', '#ffe9a8', '#ffd76e', '#ff9f68', '#ffe9a8', '#ffd76e', '#ff9f68', '#ffe9a8'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 40 + (920 - 40) * t;
    const y = 118 + (110 - 118) * t + Math.sin(t * Math.PI) * 44;
    const dark = alt.has('market-bulb') && i === 4;
    if (!dark) {
      const g = ctx.createRadialGradient(x, y + 8, 2, x, y + 8, 22);
      g.addColorStop(0, 'rgba(255,214,120,0.5)');
      g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y + 8, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    circle(ctx, x, y + 8, 6, dark ? '#3d4666' : bulbColors[i]);
    line(ctx, x, y, x, y + 3, '#3d4666', 2);
  }
  // Bunting
  ctx.strokeStyle = 'rgba(230,230,240,0.5)';
  ctx.beginPath();
  ctx.moveTo(520, 160);
  ctx.quadraticCurveTo(600, 196, 690, 158);
  ctx.stroke();
  if (!alt.has('market-bunting')) {
    const flags = ['#e74c3c', '#f1c40f', '#27ae60', '#3498db', '#e67e22'];
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5;
      const x = 520 + 170 * t;
      const y = 160 + Math.sin(t * Math.PI) * 26;
      poly(ctx, [[x - 9, y], [x + 9, y], [x, y + 16]], flags[i]);
    }
  }
  // Lanterns on a line (left + center)
  line(ctx, 120, 180, 500, 168, 'rgba(230,230,240,0.45)', 2);
  lantern(ctx, 180, 220, 20, alt.has('market-lantern-color') ? '#e67e22' : '#e74c3c', true);
  line(ctx, 180, 196, 180, 176, '#3d4666', 2);
  lantern(ctx, 320, 212, 18, '#f39c12', true);
  line(ctx, 320, 190, 320, 172, '#3d4666', 2);
  lantern(ctx, 406, 202, 17, '#e74c3c', true);
  line(ctx, 406, 181, 406, 170, '#3d4666', 2);
  if (!alt.has('market-lantern-pair')) {
    lantern(ctx, 438, 202, 17, '#f1c40f', true);
    line(ctx, 438, 181, 438, 169, '#3d4666', 2);
  }
  // Balloons
  if (!alt.has('market-balloons')) {
    line(ctx, 90, 250, 78, 196, 'rgba(230,230,240,0.6)', 1.5);
    line(ctx, 90, 250, 94, 190, 'rgba(230,230,240,0.6)', 1.5);
    line(ctx, 90, 250, 106, 198, 'rgba(230,230,240,0.6)', 1.5);
    ellipse(ctx, 76, 182, 13, 16, '#e74c3c');
    ellipse(ctx, 95, 174, 13, 16, '#3498db');
    ellipse(ctx, 108, 186, 12, 15, '#f1c40f');
  } else {
    line(ctx, 90, 250, 94, 196, 'rgba(230,230,240,0.6)', 1.5);
    ellipse(ctx, 95, 182, 13, 16, '#3498db');
  }
  // Stalls
  stall(ctx, 210, 250, 180, '#2471a3', alt);
  stall(ctx, 450, 250, 180, 'striped', alt);
  // Sign on left stall
  rrect(ctx, 268, 282, 64, 36, 4, '#f7f3e3');
  if (!alt.has('market-sign')) {
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      const x = 300 + Math.cos(a) * 11;
      const y = 300 + Math.sin(a) * 11;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  // Jar on left stall counter
  if (!alt.has('market-jar')) {
    rrect(ctx, 366, 410, 28, 36, 6, '#a569bd');
    rect(ctx, 372, 402, 16, 9, '#7d3c98');
    circle(ctx, 380, 428, 5, 'rgba(255,255,255,0.5)');
  }
  // Food cart (right-center)
  rrect(ctx, 586, 384, 116, 62, 5, '#b03a2e');
  rect(ctx, 578, 372, 132, 14, '#7b241c');
  rect(ctx, 600, 396, 88, 26, '#f7f3e3');
  circle(ctx, 622, 409, 8, '#f39c12');
  circle(ctx, 646, 409, 8, '#27ae60');
  circle(ctx, 670, 409, 8, '#e74c3c');
  // Wheels
  circle(ctx, 606, 470, 15, '#263238');
  circle(ctx, 606, 470, 6, '#90a4ae');
  if (!alt.has('market-wheel')) {
    circle(ctx, 640, 470, 15, '#263238');
    circle(ctx, 640, 470, 6, '#90a4ae');
  }
  circle(ctx, 682, 470, 15, '#263238');
  circle(ctx, 682, 470, 6, '#90a4ae');
  // Steam
  if (!alt.has('market-steam')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(640 + dx, 368);
      ctx.bezierCurveTo(632 + dx, 352, 650 + dx, 344, 640 + dx, 328);
      ctx.stroke();
    }
  }
  // Umbrella
  if (!alt.has('market-umbrella')) {
    line(ctx, 760, 380, 760, 300, '#5d4037', 4);
    ctx.fillStyle = '#8e44ad';
    ctx.beginPath();
    ctx.arc(760, 302, 44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a569bd';
    ctx.beginPath();
    ctx.arc(760, 302, 44, Math.PI, Math.PI * 1.5);
    ctx.closePath();
    ctx.fill();
  }
  // Crowd silhouettes
  person(ctx, 160, 470, 74, '#0e1626');
  person(ctx, 330, 492, 84, '#0e1626');
  person(ctx, 470, 478, 70, '#131f38');
  person(ctx, 560, 500, 80, '#0e1626');
  person(ctx, 730, 486, 76, '#131f38');
  person(ctx, 810, 508, 84, '#0e1626');
  // Cat on a crate
  rect(ctx, 92, 516, 56, 34, '#7b4b2a');
  ctx.strokeStyle = '#4e2f14';
  ctx.lineWidth = 2;
  ctx.strokeRect(94, 518, 52, 30);
  if (!alt.has('market-cat')) {
    ellipse(ctx, 120, 504, 15, 10, '#0e1626');
    circle(ctx, 133, 495, 7.5, '#0e1626');
    poly(ctx, [[128, 490], [131, 482], [134, 490]], '#0e1626');
    poly(ctx, [[134, 490], [137, 482], [140, 490]], '#0e1626');
    ctx.strokeStyle = '#0e1626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(104, 500, 9, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
  }
  // Stool
  if (!alt.has('market-stool')) {
    rect(ctx, 234, 508, 34, 7, '#a07c50');
    rect(ctx, 238, 515, 6, 22, '#7b4b2a');
    rect(ctx, 258, 515, 6, 22, '#7b4b2a');
  }
}

export const scene = { key: 'market', name: 'Night Market', differences, draw };
