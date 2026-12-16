// Scene: Harbor at Dawn. draw(ctx, active) renders the scene; every id in
// `active` renders its altered variant instead of the original detail.

import {
  circle, cloud, curve, ellipse, gull, line, makeRng, poly, rect,
  roundRect, sparkles, tri, vGradient,
} from './draw.js';

export const differences = [
  { id: 'harbor-sun', x: 760, y: 110, r: 42, label: 'Sun' },
  { id: 'harbor-cloud-west', x: 300, y: 90, r: 36, label: 'West cloud' },
  { id: 'harbor-gulls', x: 520, y: 70, r: 32, label: 'Gulls' },
  { id: 'harbor-lighthouse-stripes', x: 90, y: 225, r: 32, label: 'Lighthouse stripes' },
  { id: 'harbor-lighthouse-beam', x: 90, y: 140, r: 32, label: 'Lighthouse beam' },
  { id: 'harbor-sail-color', x: 480, y: 340, r: 34, label: 'Sail color' },
  { id: 'harbor-sail-flag', x: 480, y: 272, r: 24, label: 'Mast flag' },
  { id: 'harbor-fishing-hull', x: 720, y: 445, r: 36, label: 'Fishing boat hull' },
  { id: 'harbor-buoy-east', x: 620, y: 480, r: 27, label: 'East buoy' },
  { id: 'harbor-buoy-west', x: 250, y: 450, r: 27, label: 'West buoy' },
  { id: 'harbor-crates', x: 150, y: 485, r: 32, label: 'Crates' },
  { id: 'harbor-pier-lamp', x: 330, y: 465, r: 27, label: 'Pier lamp' },
  { id: 'harbor-pier-flag', x: 415, y: 452, r: 25, label: 'Pier flag' },
  { id: 'harbor-sun-reflection', x: 775, y: 472, r: 36, label: 'Sun reflection' },
  { id: 'harbor-sparkle-patch', x: 560, y: 545, r: 32, label: 'Sparkle patch' },
  { id: 'harbor-hill-peak', x: 185, y: 285, r: 32, label: 'Hill peak' },
  { id: 'harbor-anchor', x: 218, y: 502, r: 25, label: 'Anchor' },
  { id: 'harbor-rope', x: 288, y: 542, r: 25, label: 'Rope coil' },
  { id: 'harbor-rowboat', x: 865, y: 525, r: 32, label: 'Rowboat' },
  { id: 'harbor-lighthouse-window', x: 90, y: 292, r: 23, label: 'Lighthouse window' },
  { id: 'harbor-cloud-east', x: 645, y: 150, r: 32, label: 'East cloud' },
];

const on = (active, id) => active.has(id);

function drawSky(ctx, active) {
  rect(ctx, 0, 0, 960, 312, vGradient(ctx, 0, 312, [
    [0, '#6fa8cf'], [0.55, '#f2c184'], [1, '#ffdfae'],
  ]));

  // Sun: plain disc, or a smaller disc with rays.
  if (on(active, 'harbor-sun')) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.3;
      line(ctx, 760 + Math.cos(a) * 40, 110 + Math.sin(a) * 40,
        760 + Math.cos(a) * 58, 110 + Math.sin(a) * 58, '#ff9d4d', 5);
    }
    circle(ctx, 760, 110, 30, '#ff8c42');
  } else {
    circle(ctx, 760, 110, 46, 'rgba(255, 190, 90, 0.35)');
    circle(ctx, 760, 110, 37, '#ffb347');
  }

  if (!on(active, 'harbor-cloud-west')) cloud(ctx, 300, 90, 1.05, 'rgba(255, 244, 224, 0.92)');
  cloud(ctx, 120, 58, 0.7, 'rgba(255, 244, 224, 0.75)');
  cloud(ctx, 645, 150, 0.9, 'rgba(255, 240, 218, 0.85)');
  if (on(active, 'harbor-cloud-east')) {
    ellipse(ctx, 672, 132, 30, 16, 'rgba(255, 240, 218, 0.9)');
    ellipse(ctx, 628, 138, 22, 12, 'rgba(255, 240, 218, 0.9)');
  }

  gull(ctx, 498, 76, 1, '#33566b');
  gull(ctx, 545, 62, 0.8, '#33566b');
  gull(ctx, 522, 92, 0.65, '#33566b');
  if (on(active, 'harbor-gulls')) {
    gull(ctx, 468, 58, 0.75, '#33566b');
    gull(ctx, 578, 84, 0.9, '#33566b');
  }
}

function drawHills(ctx, active) {
  const peak = on(active, 'harbor-hill-peak')
    ? [[0, 312], [90, 292], [185, 258], [270, 292], [420, 306], [600, 296], [760, 308], [960, 300], [960, 312]]
    : [[0, 312], [120, 296], [300, 306], [470, 298], [640, 308], [800, 300], [960, 306], [960, 312]];
  poly(ctx, peak, 'rgba(91, 127, 149, 0.75)');
}

function drawSea(ctx, active) {
  rect(ctx, 0, 312, 960, 288, vGradient(ctx, 312, 600, [
    [0, '#3d8ca8'], [0.4, '#2e7d9b'], [1, '#175d78'],
  ]));

  // Sun reflection column.
  const wide = on(active, 'harbor-sun-reflection');
  const rng = makeRng(41);
  for (let i = 0; i < (wide ? 26 : 16); i++) {
    const y = 322 + i * 9 + rng() * 4;
    const w = (wide ? 46 : 26) + i * (wide ? 3.4 : 1.8) + rng() * 14;
    ellipse(ctx, 760 + (rng() - 0.5) * 18, y, w, 3.2, wide ? 'rgba(255, 205, 110, 0.55)' : 'rgba(255, 205, 110, 0.35)');
  }

  sparkles(ctx, makeRng(7), 20, 330, 940, 580, 60, 'rgba(210, 240, 250, 0.5)', 24);
  if (!on(active, 'harbor-sparkle-patch')) {
    sparkles(ctx, makeRng(99), 505, 518, 618, 572, 26, 'rgba(230, 250, 255, 0.85)', 30);
  }
}

function drawLighthouse(ctx, active) {
  // Rocks.
  poly(ctx, [[30, 330], [62, 308], [118, 306], [152, 330], [150, 344], [34, 344]], '#5d6b74');
  // Tower body with stripes.
  const stripe = on(active, 'harbor-lighthouse-stripes') ? '#1f8a8c' : '#c0392b';
  poly(ctx, [[72, 310], [78, 160], [102, 160], [108, 310]], '#f4f1e8');
  poly(ctx, [[75, 262], [105, 262], [107, 292], [73, 292]], stripe);
  poly(ctx, [[77, 206], [103, 206], [104, 236], [76, 236]], stripe);
  // Window near the base.
  rect(ctx, 84, 282, 12, 18, on(active, 'harbor-lighthouse-window') ? '#ffd94d' : '#33566b');
  // Lamp room and cap.
  rect(ctx, 76, 138, 28, 24, '#33566b');
  rect(ctx, 82, 143, 16, 14, on(active, 'harbor-lighthouse-beam') ? '#ffe98a' : '#9fc6d8');
  tri(ctx, 72, 138, 108, 138, 90, 120, '#22384a');
  if (on(active, 'harbor-lighthouse-beam')) {
    poly(ctx, [[104, 146], [330, 108], [330, 196], [104, 156]], 'rgba(255, 233, 138, 0.30)');
    circle(ctx, 90, 150, 20, 'rgba(255, 233, 138, 0.45)');
  }
}

function drawSailboat(ctx, active) {
  // Reflection.
  ellipse(ctx, 480, 412, 74, 9, 'rgba(20, 60, 80, 0.35)');
  // Hull.
  poly(ctx, [[414, 382], [548, 382], [528, 406], [434, 406]], '#8a4a2b');
  rect(ctx, 414, 378, 134, 7, '#6e3a20');
  // Mast and sails.
  line(ctx, 480, 382, 480, 262, '#5a3a22', 5);
  const sail = on(active, 'harbor-sail-color') ? '#e67e22' : '#fdf6e3';
  tri(ctx, 486, 272, 486, 374, 540, 374, sail);
  tri(ctx, 474, 282, 474, 374, 428, 374, '#f3e5c3');
  if (!on(active, 'harbor-sail-flag')) {
    tri(ctx, 480, 262, 480, 278, 502, 270, '#c0392b');
  }
}

function drawFishingBoat(ctx, active) {
  ellipse(ctx, 720, 472, 82, 9, 'rgba(20, 60, 80, 0.35)');
  const hull = on(active, 'harbor-fishing-hull') ? '#2e7d52' : '#33658a';
  poly(ctx, [[648, 432], [792, 432], [770, 462], [668, 462]], hull);
  rect(ctx, 648, 428, 144, 7, '#22384a');
  // Cabin.
  rect(ctx, 700, 398, 52, 32, '#f4f1e8');
  rect(ctx, 708, 406, 14, 12, '#9fc6d8');
  rect(ctx, 728, 406, 14, 12, '#9fc6d8');
  tri(ctx, 696, 398, 756, 398, 726, 382, '#8a4a2b');
  // Mast with a lamp.
  line(ctx, 672, 430, 672, 388, '#5a3a22', 4);
  circle(ctx, 672, 384, 5, '#ffd94d');
  // Nets hanging off the stern.
  curve(ctx, 778, 436, 792, 452, 784, 466, 'rgba(230, 230, 210, 0.7)', 2);
  curve(ctx, 766, 436, 778, 450, 770, 464, 'rgba(230, 230, 210, 0.7)', 2);
}

function drawBuoy(ctx, x, y, color) {
  ellipse(ctx, x, y + 12, 20, 5, 'rgba(20, 60, 80, 0.4)');
  poly(ctx, [[x - 13, y + 10], [x + 13, y + 10], [x + 7, y - 8], [x - 7, y - 8]], color);
  rect(ctx, x - 2, y - 20, 4, 12, '#33566b');
  circle(ctx, x, y - 23, 4, '#ffd94d');
}

function drawPier(ctx, active) {
  // Deck and posts.
  rect(ctx, 0, 498, 470, 16, '#8a5a3b');
  rect(ctx, 0, 498, 470, 4, '#a06a42');
  for (let x = 24; x < 470; x += 62) rect(ctx, x, 514, 10, 52, '#6e452a');
  for (let x = 10; x < 470; x += 34) line(ctx, x, 500, x, 512, 'rgba(60, 35, 18, 0.5)', 2);

  // Crates: a stack of three, or two when altered.
  const crate = (x, y, s) => {
    rect(ctx, x, y, s, s, '#b07a45');
    rect(ctx, x, y, s, 4, '#8a5a3b');
    line(ctx, x + 3, y + 3, x + s - 3, y + s - 3, '#8a5a3b', 2);
    line(ctx, x + s - 3, y + 3, x + 3, y + s - 3, '#8a5a3b', 2);
  };
  crate(118, 468, 30);
  crate(150, 468, 30);
  if (!on(active, 'harbor-crates')) crate(134, 438, 30);

  // Anchor resting on the deck.
  if (!on(active, 'harbor-anchor')) {
    line(ctx, 218, 478, 218, 510, '#3c4a54', 5);
    line(ctx, 204, 486, 232, 486, '#3c4a54', 4);
    curve(ctx, 202, 498, 218, 516, 234, 498, '#3c4a54', 4);
    tri(ctx, 198, 492, 208, 494, 202, 504, '#3c4a54');
    tri(ctx, 238, 492, 228, 494, 234, 504, '#3c4a54');
    circle(ctx, 218, 474, 5, '#3c4a54');
  }

  // Rope coil on the deck edge.
  const ropeColor = on(active, 'harbor-rope') ? '#7d8ea3' : '#d8b078';
  ellipse(ctx, 288, 544, 22, 8, ropeColor);
  ellipse(ctx, 288, 540, 16, 6, ropeColor);
  ellipse(ctx, 288, 536, 10, 4, ropeColor);

  // Lamp post.
  line(ctx, 330, 498, 330, 452, '#33566b', 5);
  if (on(active, 'harbor-pier-lamp')) circle(ctx, 330, 446, 17, 'rgba(255, 217, 77, 0.4)');
  circle(ctx, 330, 446, 8, on(active, 'harbor-pier-lamp') ? '#ffd94d' : '#b9cdd6');
  tri(ctx, 320, 440, 340, 440, 330, 430, '#22384a');

  // Flag post at the pier end.
  line(ctx, 415, 498, 415, 436, '#5a3a22', 5);
  tri(ctx, 415, 436, 415, 456, 443, 446, on(active, 'harbor-pier-flag') ? '#1f8a8c' : '#e67e22');
}

function drawRowboat(ctx, active) {
  if (on(active, 'harbor-rowboat')) return;
  ellipse(ctx, 865, 538, 52, 7, 'rgba(20, 60, 80, 0.35)');
  poly(ctx, [[822, 518], [908, 518], [894, 536], [836, 536]], '#7a4a2e');
  rect(ctx, 822, 514, 86, 6, '#5f3820');
  line(ctx, 852, 512, 884, 528, '#c9a06a', 4);
  rect(ctx, 848, 520, 34, 5, '#a06a42');
}

export function draw(ctx, active) {
  drawSky(ctx, active);
  drawHills(ctx, active);
  drawSea(ctx, active);
  drawLighthouse(ctx, active);
  drawSailboat(ctx, active);
  drawFishingBoat(ctx, active);
  drawBuoy(ctx, 620, 480, on(active, 'harbor-buoy-east') ? '#e6c229' : '#c0392b');
  if (!on(active, 'harbor-buoy-west')) drawBuoy(ctx, 250, 450, '#e67e22');
  drawPier(ctx, active);
  drawRowboat(ctx, active);
}

export const scene = {
  id: 'harbor',
  name: 'Harbor at Dawn',
  width: 960,
  height: 600,
  differences,
  draw,
};
