// Scene: Lakeside Picnic. draw(ctx, active) renders the scene; every id in
// `active` renders its altered variant instead of the original detail.

import {
  circle, cloud, curve, ellipse, gull, line, makeRng, pine, poly, rect,
  roundRect, sparkles, tri, vGradient,
} from './draw.js';

export const differences = [
  { id: 'lake-snowcap', x: 380, y: 152, r: 34, label: 'Snow cap' },
  { id: 'lake-cloud-east', x: 705, y: 82, r: 32, label: 'East cloud' },
  { id: 'lake-sun-rays', x: 122, y: 92, r: 32, label: 'Sun rays' },
  { id: 'lake-pine-west', x: 92, y: 335, r: 29, label: 'West pine' },
  { id: 'lake-pine-east', x: 882, y: 325, r: 29, label: 'East pine' },
  { id: 'lake-tent-color', x: 762, y: 478, r: 34, label: 'Tent color' },
  { id: 'lake-tent-flag', x: 762, y: 416, r: 23, label: 'Tent flag' },
  { id: 'lake-basket', x: 432, y: 518, r: 25, label: 'Picnic basket' },
  { id: 'lake-blanket', x: 522, y: 532, r: 29, label: 'Blanket' },
  { id: 'lake-ducks', x: 622, y: 452, r: 27, label: 'Ducks' },
  { id: 'lake-boat-oar', x: 252, y: 422, r: 27, label: 'Boat oar' },
  { id: 'lake-reflection', x: 380, y: 435, r: 36, label: 'Mountain reflection' },
  { id: 'lake-flowers', x: 152, y: 548, r: 27, label: 'Flowers' },
  { id: 'lake-butterfly', x: 562, y: 302, r: 23, label: 'Butterfly' },
  { id: 'lake-fish', x: 702, y: 502, r: 25, label: 'Jumping fish' },
  { id: 'lake-campfire', x: 838, y: 532, r: 27, label: 'Campfire' },
  { id: 'lake-cloud-reflection', x: 705, y: 392, r: 27, label: 'Cloud reflection' },
  { id: 'lake-bird', x: 522, y: 122, r: 25, label: 'Bird' },
];

const on = (active, id) => active.has(id);

function drawSky(ctx, active) {
  rect(ctx, 0, 0, 960, 345, vGradient(ctx, 0, 345, [
    [0, '#8ec9e8'], [0.6, '#c3e4f5'], [1, '#e8f6fc'],
  ]));
  // Sun with optional rays.
  if (on(active, 'lake-sun-rays')) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.2;
      line(ctx, 122 + Math.cos(a) * 38, 92 + Math.sin(a) * 38,
        122 + Math.cos(a) * 54, 92 + Math.sin(a) * 54, '#f7b731', 5);
    }
  }
  circle(ctx, 122, 92, 42, 'rgba(247, 183, 49, 0.3)');
  circle(ctx, 122, 92, 31, '#f7b731');

  cloud(ctx, 300, 70, 0.95, 'rgba(255, 255, 255, 0.95)');
  if (!on(active, 'lake-cloud-east')) cloud(ctx, 705, 82, 1.05, 'rgba(255, 255, 255, 0.95)');
  cloud(ctx, 880, 150, 0.7, 'rgba(255, 255, 255, 0.85)');

  if (!on(active, 'lake-bird')) {
    gull(ctx, 522, 122, 1.1, '#2f4b5e');
    gull(ctx, 556, 108, 0.8, '#2f4b5e');
  }
}

function drawMountain(ctx, active) {
  // Side hills.
  poly(ctx, [[0, 345], [0, 300], [120, 272], [230, 310], [300, 345]], '#7ba05b');
  poly(ctx, [[960, 345], [960, 292], [840, 268], [720, 312], [640, 345]], '#7ba05b');
  // Main peak.
  poly(ctx, [[150, 345], [380, 118], [610, 345]], '#6b7f8e');
  poly(ctx, [[380, 118], [610, 345], [470, 345]], '#5b6f7e');
  // Snow cap: deep, or shrunk to the tip.
  if (on(active, 'lake-snowcap')) {
    poly(ctx, [[352, 152], [380, 118], [408, 152], [394, 144], [380, 156], [366, 144]], '#ffffff');
  } else {
    poly(ctx, [[322, 188], [380, 118], [438, 188], [414, 174], [396, 192], [380, 176], [362, 192], [346, 174]], '#ffffff');
  }
  // Rock shading strokes.
  const rng = makeRng(5);
  for (let i = 0; i < 14; i++) {
    const x = 240 + rng() * 300;
    const y = 210 + rng() * 110;
    line(ctx, x, y, x + 14 + rng() * 22, y + 6 + rng() * 10, 'rgba(40, 55, 68, 0.35)', 2);
  }
}

function drawLake(ctx, active) {
  rect(ctx, 0, 345, 960, 255, vGradient(ctx, 345, 600, [
    [0, '#7fc4de'], [0.35, '#4d9ec4'], [1, '#2f7ea8'],
  ]));
  // Mountain reflection: mirrored peak, shifted and paler when altered.
  const shift = on(active, 'lake-reflection') ? 26 : 0;
  const alpha = on(active, 'lake-reflection') ? 0.13 : 0.26;
  poly(ctx, [[170 + shift, 348], [380 + shift, 492], [590 + shift, 348]], `rgba(70, 95, 112, ${alpha})`);
  if (!on(active, 'lake-reflection')) {
    poly(ctx, [[340, 348], [380, 398], [420, 348]], 'rgba(255, 255, 255, 0.35)');
  }
  // Cloud reflection.
  if (!on(active, 'lake-cloud-reflection')) {
    ellipse(ctx, 705, 392, 52, 12, 'rgba(255, 255, 255, 0.4)');
    ellipse(ctx, 678, 400, 30, 8, 'rgba(255, 255, 255, 0.3)');
    ellipse(ctx, 732, 400, 32, 8, 'rgba(255, 255, 255, 0.3)');
  }
  sparkles(ctx, makeRng(11), 30, 365, 930, 520, 46, 'rgba(235, 250, 255, 0.55)', 22);
  // Shore grass strip.
  rect(ctx, 0, 338, 960, 12, '#8fbf6f');
  rect(ctx, 0, 338, 960, 4, '#a5d18a');
}

function drawTrees(ctx, active) {
  pine(ctx, 46, 392, 88, '#6e452a', '#2e6b3e');
  if (!on(active, 'lake-pine-west')) pine(ctx, 92, 398, 118, '#6e452a', '#35784a');
  pine(ctx, 140, 390, 80, '#6e452a', '#2e6b3e');
  pine(ctx, 838, 392, 92, '#6e452a', '#2e6b3e');
  if (on(active, 'lake-pine-east')) pine(ctx, 882, 398, 112, '#6e452a', '#35784a');
  pine(ctx, 928, 390, 78, '#6e452a', '#2e6b3e');
}

function drawBoat(ctx, active) {
  ellipse(ctx, 252, 440, 66, 8, 'rgba(20, 60, 80, 0.3)');
  poly(ctx, [[196, 418], [308, 418], [292, 438], [212, 438]], '#a0522d');
  rect(ctx, 196, 413, 112, 7, '#7c3f21');
  rect(ctx, 228, 424, 48, 5, '#c98d5f');
  if (!on(active, 'lake-boat-oar')) {
    line(ctx, 262, 412, 298, 434, '#d8b078', 5);
    ellipse(ctx, 302, 436, 9, 4, '#d8b078', 0.6);
  }
  // Fishing rod resting on the stern.
  line(ctx, 210, 414, 176, 384, '#5a3a22', 3);
  curve(ctx, 176, 384, 172, 404, 178, 420, 'rgba(240, 240, 240, 0.8)', 1.5);
}

function duck(ctx, x, y, s) {
  ellipse(ctx, x, y, 17 * s, 9 * s, '#fdfdfd');
  circle(ctx, x + 14 * s, y - 8 * s, 7 * s, '#fdfdfd');
  tri(ctx, x + 20 * s, y - 9 * s, x + 29 * s, y - 6 * s, x + 20 * s, y - 4 * s, '#f39c12');
  circle(ctx, x + 16 * s, y - 10 * s, 1.5 * s, '#22384a');
  tri(ctx, x - 16 * s, y - 2 * s, x - 26 * s, y - 8 * s, x - 15 * s, y + 3 * s, '#e8e8e8');
  ellipse(ctx, x, y + 9 * s, 20 * s, 3.5 * s, 'rgba(255, 255, 255, 0.35)');
}

function drawWildlife(ctx, active) {
  duck(ctx, 606, 452, 1);
  duck(ctx, 648, 464, 0.8);
  if (!on(active, 'lake-ducks')) duck(ctx, 584, 470, 0.65);

  // Jumping fish with a splash arc.
  if (on(active, 'lake-fish')) {
    curve(ctx, 678, 512, 702, 478, 726, 512, 'rgba(255, 255, 255, 0.7)', 2);
    ctx.save();
    ctx.translate(702, 494);
    ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 16, 7, '#f39c12');
    tri(ctx, -14, 0, -24, -7, -24, 7, '#e67e22');
    circle(ctx, 9, -2, 2, '#22384a');
    ctx.restore();
    circle(ctx, 682, 512, 3, 'rgba(255, 255, 255, 0.8)');
    circle(ctx, 724, 514, 2.5, 'rgba(255, 255, 255, 0.8)');
  }

  // Butterfly over the shore grass.
  if (!on(active, 'lake-butterfly')) {
    ellipse(ctx, 554, 296, 9, 6, '#8e44ad', -0.5);
    ellipse(ctx, 570, 296, 9, 6, '#8e44ad', 0.5);
    ellipse(ctx, 556, 306, 7, 5, '#a86bc4', 0.4);
    ellipse(ctx, 568, 306, 7, 5, '#a86bc4', -0.4);
    line(ctx, 562, 294, 562, 310, '#3a2a4a', 3);
  }
}

function drawMeadow(ctx, active) {
  // Foreground meadow.
  poly(ctx, [[0, 600], [0, 528], [240, 508], [520, 518], [960, 500], [960, 600]], '#7fb85c');
  poly(ctx, [[0, 600], [0, 560], [400, 540], [960, 548], [960, 600]], '#6da84e');

  // Flower patch.
  const flowerColor = on(active, 'lake-flowers') ? '#e74c3c' : '#f7d154';
  const rng = makeRng(31);
  for (let i = 0; i < 16; i++) {
    const x = 104 + rng() * 100;
    const y = 528 + rng() * 38;
    circle(ctx, x, y, 4, flowerColor);
    circle(ctx, x, y, 1.6, '#fff7d6');
  }

  // Picnic blanket with a checker pattern.
  const blanket = on(active, 'lake-blanket') ? '#3d6db5' : '#c0392b';
  poly(ctx, [[440, 512], [566, 512], [586, 556], [424, 556]], blanket);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(440, 512);
  ctx.lineTo(566, 512);
  ctx.lineTo(586, 556);
  ctx.lineTo(424, 556);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 5; i++) ctx.fillRect(424 + i * 34, 510, 15, 50);
  ctx.restore();
  // Plates and a bottle on the blanket.
  circle(ctx, 486, 532, 11, '#ffffff');
  circle(ctx, 486, 532, 6, '#f7d154');
  circle(ctx, 534, 540, 10, '#ffffff');
  rect(ctx, 552, 518, 8, 22, '#2e7d52');

  // Picnic basket.
  if (!on(active, 'lake-basket')) {
    roundRect(ctx, 414, 506, 36, 24, 4, '#b07a45');
    rect(ctx, 414, 506, 36, 6, '#8a5a3b');
    curve(ctx, 418, 506, 432, 490, 446, 506, '#8a5a3b', 4);
    rect(ctx, 428, 512, 8, 10, '#6e452a');
  }

  // Tent.
  const tent = on(active, 'lake-tent-color') ? '#3d6db5' : '#e67e22';
  tri(ctx, 700, 512, 824, 512, 762, 432, tent);
  tri(ctx, 742, 512, 782, 512, 762, 462, '#5a3a22');
  line(ctx, 762, 432, 762, 512, 'rgba(0, 0, 0, 0.18)', 3);
  if (!on(active, 'lake-tent-flag')) {
    line(ctx, 762, 432, 762, 406, '#5a3a22', 3);
    tri(ctx, 762, 406, 762, 420, 784, 413, '#c0392b');
  }

  // Campfire with logs and flames.
  line(ctx, 822, 546, 854, 540, '#6e452a', 6);
  line(ctx, 822, 540, 854, 546, '#5f3820', 6);
  if (!on(active, 'lake-campfire')) {
    tri(ctx, 828, 542, 848, 542, 838, 516, '#e67e22');
    tri(ctx, 832, 542, 844, 542, 838, 526, '#f7d154');
    circle(ctx, 838, 508, 6, 'rgba(200, 200, 200, 0.5)');
    circle(ctx, 844, 496, 8, 'rgba(200, 200, 200, 0.35)');
  }
}

export function draw(ctx, active) {
  drawSky(ctx, active);
  drawMountain(ctx, active);
  drawLake(ctx, active);
  drawTrees(ctx, active);
  drawBoat(ctx, active);
  drawWildlife(ctx, active);
  drawMeadow(ctx, active);
}

export const scene = {
  id: 'lake',
  name: 'Lakeside Picnic',
  width: 960,
  height: 600,
  differences,
  draw,
};
