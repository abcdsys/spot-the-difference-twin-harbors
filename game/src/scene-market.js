// Scene: Night Market. draw(ctx, active) renders the scene; every id in
// `active` renders its altered variant instead of the original detail.

import {
  circle, curve, ellipse, line, makeRng, poly, rect, roundRect, star,
  tri, vGradient,
} from './draw.js';

export const differences = [
  { id: 'market-moon', x: 845, y: 92, r: 36, label: 'Moon' },
  { id: 'market-stars', x: 205, y: 82, r: 32, label: 'Star cluster' },
  { id: 'market-bulb-color', x: 480, y: 218, r: 27, label: 'String light bulb' },
  { id: 'market-lantern-west', x: 118, y: 245, r: 27, label: 'West lantern' },
  { id: 'market-awning-west', x: 180, y: 365, r: 34, label: 'West awning' },
  { id: 'market-awning-mid', x: 425, y: 365, r: 34, label: 'Middle awning' },
  { id: 'market-sign-symbol', x: 300, y: 305, r: 27, label: 'Sign symbol' },
  { id: 'market-sign-color', x: 605, y: 305, r: 27, label: 'Sign color' },
  { id: 'market-umbrella', x: 800, y: 385, r: 32, label: 'Cart umbrella' },
  { id: 'market-hat', x: 250, y: 500, r: 25, label: 'Hat' },
  { id: 'market-crowd-gap', x: 525, y: 535, r: 27, label: 'Market visitor' },
  { id: 'market-lantern-east', x: 700, y: 245, r: 27, label: 'East lantern' },
  { id: 'market-goods', x: 180, y: 475, r: 29, label: 'Fruit pile' },
  { id: 'market-cat', x: 645, y: 505, r: 25, label: 'Cat' },
  { id: 'market-balloon', x: 882, y: 295, r: 25, label: 'Balloon' },
  { id: 'market-bulb-missing', x: 352, y: 148, r: 25, label: 'Missing bulb' },
];

const on = (active, id) => active.has(id);

function drawSky(ctx, active) {
  rect(ctx, 0, 0, 960, 600, vGradient(ctx, 0, 600, [
    [0, '#0d1730'], [0.55, '#1d2b4d'], [1, '#2c2440'],
  ]));
  const rng = makeRng(23);
  for (let i = 0; i < 90; i++) {
    const x = rng() * 960;
    const y = rng() * 300;
    circle(ctx, x, y, 0.8 + rng() * 1.4, 'rgba(255, 255, 240, 0.75)');
  }
  if (!on(active, 'market-stars')) {
    star(ctx, 205, 82, 9, '#ffe98a');
    star(ctx, 182, 66, 6, '#ffe98a');
    star(ctx, 228, 64, 6, '#fff3b0');
    star(ctx, 190, 100, 5, '#fff3b0');
    star(ctx, 222, 100, 5, '#ffe98a');
  }
  // Moon: crescent, or full with craters.
  if (on(active, 'market-moon')) {
    circle(ctx, 845, 92, 34, '#f7ead0');
    circle(ctx, 832, 82, 7, '#e3d3ae');
    circle(ctx, 856, 102, 5, '#e3d3ae');
    circle(ctx, 850, 78, 4, '#e3d3ae');
  } else {
    circle(ctx, 845, 92, 32, '#f7ead0');
    circle(ctx, 862, 84, 28, '#16223f');
  }
  // Rooftop silhouettes.
  poly(ctx, [[0, 330], [0, 268], [70, 268], [70, 240], [150, 240], [150, 330]], '#131e38');
  poly(ctx, [[700, 330], [700, 252], [790, 252], [790, 228], [880, 228], [880, 330]], '#131e38');
  poly(ctx, [[300, 330], [300, 282], [430, 282], [430, 330]], '#16223f');
}

function bulbRow(ctx, yEnds, sag, count, skipIndex, hotIndex) {
  curve(ctx, -10, yEnds, 480, yEnds + sag * 2, 970, yEnds, 'rgba(20, 16, 10, 0.9)', 3);
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const t = i / (count - 1);
    const x = -10 + t * 980;
    const y = yEnds + Math.sin(t * Math.PI) * sag;
    const color = i === hotIndex ? '#ff5d8f' : '#ffd94d';
    line(ctx, x, y - 4, x, y + 4, '#2a2118', 3);
    circle(ctx, x, y + 11, 11, 'rgba(255, 217, 77, 0.22)');
    circle(ctx, x, y + 11, 6, color);
  }
}

function drawLights(ctx, active) {
  // Row 1: the bulb near x=352 (index 5 of 16) vanishes when altered.
  bulbRow(ctx, 108, 42, 16, on(active, 'market-bulb-missing') ? 5 : -1, -1);
  // Row 2: the center bulb (index 7 of 15) turns pink when altered.
  bulbRow(ctx, 172, 46, 15, -1, on(active, 'market-bulb-color') ? 7 : -1);
}

function lantern(ctx, x, y, bodyColor) {
  line(ctx, x, y - 42, x, y - 18, '#2a2118', 3);
  circle(ctx, x, y, 24, 'rgba(255, 190, 90, 0.18)');
  ellipse(ctx, x, y, 16, 19, bodyColor);
  ellipse(ctx, x, y, 8, 19, 'rgba(0, 0, 0, 0.12)');
  rect(ctx, x - 7, y - 22, 14, 5, '#8a5a3b');
  rect(ctx, x - 7, y + 17, 14, 5, '#8a5a3b');
  line(ctx, x, y + 22, x, y + 34, '#c0392b', 3);
}

function drawLanterns(ctx, active) {
  if (!on(active, 'market-lantern-west')) lantern(ctx, 118, 245, '#e74c3c');
  lantern(ctx, 700, 245, on(active, 'market-lantern-east') ? '#1abc9c' : '#e67e22');
  lantern(ctx, 478, 262, '#f1c40f');
}

function awning(ctx, cx, topY, w, colorA, colorB, solid) {
  const left = cx - w / 2;
  const right = cx + w / 2;
  const stripes = 6;
  for (let i = 0; i < stripes; i++) {
    const x0 = left + (w / stripes) * i;
    const x1 = left + (w / stripes) * (i + 1);
    poly(ctx, [[x0, topY + 26], [x1, topY + 26], [x1 - 8, topY], [x0 + 8, topY]],
      solid ? colorA : (i % 2 === 0 ? colorA : colorB));
  }
  // Scalloped front edge.
  for (let i = 0; i < stripes; i++) {
    const x = left + (w / stripes) * (i + 0.5);
    ellipse(ctx, x, topY + 27, w / stripes / 2, 7, solid ? colorA : (i % 2 === 0 ? colorA : colorB));
  }
}

function stall(ctx, cx, awningA, awningB, solid, goodsColor) {
  // Counter and posts.
  rect(ctx, cx - 86, 452, 172, 54, '#5d4037');
  rect(ctx, cx - 92, 444, 184, 10, '#795548');
  rect(ctx, cx - 88, 392, 8, 62, '#4e342e');
  rect(ctx, cx + 80, 392, 8, 62, '#4e342e');
  awning(ctx, cx, 352, 196, awningA, awningB, solid);
  // Goods: a pile of round fruit on the counter.
  const pile = [[-46, 438], [-28, 438], [-10, 438], [8, 438], [26, 438], [-37, 424], [-19, 424], [-1, 424], [17, 424], [-28, 411], [-10, 411]];
  for (const [dx, y] of pile) circle(ctx, cx + dx, y, 9, goodsColor);
  // Jars on the right of the counter.
  rect(ctx, cx + 44, 416, 16, 28, '#a1887f');
  rect(ctx, cx + 64, 422, 14, 22, '#8d6e63');
  circle(ctx, cx + 52, 412, 8, '#d7ccc8');
}

function drawStalls(ctx, active) {
  stall(ctx, 180, on(active, 'market-awning-west') ? '#3d6db5' : '#c0392b', '#fdf6e3', false,
    on(active, 'market-goods') ? '#7cb342' : '#e67e22');
  stall(ctx, 425, '#1abc9c', '#fdf6e3', on(active, 'market-awning-mid'), '#e74c3c');
  stall(ctx, 650, '#8e44ad', '#fdf6e3', false, '#f1c40f');

  // Sign boards above the stalls.
  roundRect(ctx, 258, 284, 84, 42, 6, '#6d4c41');
  if (on(active, 'market-sign-symbol')) circle(ctx, 300, 305, 13, '#ffe98a');
  else star(ctx, 300, 305, 15, '#ffe98a');
  roundRect(ctx, 563, 284, 84, 42, 6, on(active, 'market-sign-color') ? '#2e7d52' : '#5e35b1');
  circle(ctx, 605, 305, 12, '#ffe98a');
  circle(ctx, 605, 305, 6, '#5e35b1');
}

function drawCart(ctx, active) {
  // Food cart on the right.
  rect(ctx, 742, 448, 128, 58, '#37474f');
  rect(ctx, 736, 440, 140, 10, '#546e7a');
  circle(ctx, 772, 514, 15, '#263238');
  circle(ctx, 772, 514, 6, '#90a4ae');
  circle(ctx, 842, 514, 15, '#263238');
  circle(ctx, 842, 514, 6, '#90a4ae');
  // Steamer baskets and a kettle.
  rect(ctx, 756, 420, 30, 20, '#bcaaa4');
  rect(ctx, 756, 408, 30, 12, '#a1887f');
  circle(ctx, 816, 430, 11, '#90a4ae');
  rect(ctx, 812, 412, 8, 8, '#78909c');
  // Umbrella over the cart.
  if (!on(active, 'market-umbrella')) {
    line(ctx, 800, 440, 800, 372, '#5a3a22', 5);
    ctx.beginPath();
    ctx.arc(800, 386, 62, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#e67e22';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(800, 386, 62, Math.PI, 0);
    ctx.strokeStyle = '#c65f12';
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, 800, 324, 800, 316, '#5a3a22', 4);
  }
  // Balloon tied to the cart.
  if (!on(active, 'market-balloon')) {
    curve(ctx, 864, 440, 876, 372, 882, 322, 'rgba(240, 240, 240, 0.8)', 2);
    ellipse(ctx, 882, 295, 19, 24, '#ff5d8f');
    tri(ctx, 878, 318, 886, 318, 882, 326, '#d6336c');
    ellipse(ctx, 875, 286, 6, 9, 'rgba(255, 255, 255, 0.45)');
  }
}

function person(ctx, x, baseY, h, bodyColor, withHat) {
  roundRect(ctx, x - 13, baseY - h + 26, 26, h - 26, 10, bodyColor);
  circle(ctx, x, baseY - h + 14, 12, '#e8b98d');
  if (withHat) {
    rect(ctx, x - 15, baseY - h + 6, 30, 5, '#f1c40f');
    rect(ctx, x - 9, baseY - h - 4, 18, 11, '#f1c40f');
  }
}

function drawCrowd(ctx, active) {
  rect(ctx, 0, 506, 960, 94, '#241c33');
  person(ctx, 92, 580, 92, '#455a7a', false);
  person(ctx, 250, 584, 100, '#7a4555', !on(active, 'market-hat'));
  person(ctx, 362, 578, 86, '#4a6b4f', false);
  if (!on(active, 'market-crowd-gap')) person(ctx, 525, 586, 104, '#5d4a7a', false);
  person(ctx, 712, 580, 90, '#7a6a45', false);
  person(ctx, 918, 582, 96, '#455a7a', false);

  // Cat sitting on a crate.
  rect(ctx, 622, 518, 46, 34, '#6d4c41');
  rect(ctx, 622, 518, 46, 6, '#8d6e63');
  if (!on(active, 'market-cat')) {
    ellipse(ctx, 645, 506, 17, 12, '#2b2b3a');
    circle(ctx, 645, 492, 10, '#2b2b3a');
    tri(ctx, 637, 486, 640, 476, 644, 484, '#2b2b3a');
    tri(ctx, 646, 484, 650, 476, 653, 486, '#2b2b3a');
    curve(ctx, 660, 510, 674, 502, 670, 488, '#2b2b3a', 4);
    circle(ctx, 642, 492, 1.6, '#ffd94d');
    circle(ctx, 648, 492, 1.6, '#ffd94d');
  }
}

export function draw(ctx, active) {
  drawSky(ctx, active);
  drawLights(ctx, active);
  drawLanterns(ctx, active);
  drawStalls(ctx, active);
  drawCart(ctx, active);
  drawCrowd(ctx, active);
}

export const scene = {
  id: 'market',
  name: 'Night Market',
  width: 960,
  height: 600,
  differences,
  draw,
};
