// Scene one: Harbor Morning. A golden-hour fishing harbour drawn from the
// shared primitives. drawHarbor renders the original picture when its
// difference set is empty, and the altered picture for the ids it holds.

import {
  PICTURE_WIDTH, PICTURE_HEIGHT, skyGradient, blob, cloud, sun, flyingGull,
  standingGull, cat, sailboat, rowboat, lighthouse, house, clockFace,
  signBoard, umbrella, cafeTable, lanternPost, crate, barrel, ropeCoil,
  flowerBox, chimneySmoke, bunting, person, bicycle,
} from './draw.js';

export const HARBOR_DIFFS = [
  { id: 'sunCloud', label: 'Sun behind a cloud', x: 92, y: 66, r: 36 },
  { id: 'lighthouseStripes', label: 'Lighthouse stripes', x: 578, y: 208, r: 32 },
  { id: 'sailColour', label: 'Sail colour', x: 212, y: 270, r: 32 },
  { id: 'boatFlag', label: 'Missing boat flag', x: 458, y: 240, r: 24 },
  { id: 'clockHands', label: 'Clock time', x: 241, y: 150, r: 28 },
  { id: 'cafeSign', label: 'Café sign word', x: 154, y: 196, r: 32 },
  { id: 'umbrellaColour', label: 'Umbrella colours', x: 120, y: 390, r: 34 },
  { id: 'catGone', label: 'Missing cat', x: 392, y: 434, r: 28 },
  { id: 'lanternOut', label: 'Lantern gone out', x: 300, y: 352, r: 26 },
  { id: 'windowDark', label: 'Dark window', x: 299, y: 190, r: 22 },
  { id: 'buntingGap', label: 'Missing bunting flag', x: 198, y: 178, r: 26 },
  { id: 'crateStack', label: 'One crate fewer', x: 522, y: 404, r: 34 },
  { id: 'gullGone', label: 'Missing gull', x: 64, y: 336, r: 26 },
  { id: 'flowerColour', label: 'Flower colour', x: 399, y: 230, r: 24 },
  { id: 'smokeGone', label: 'Missing chimney smoke', x: 406, y: 148, r: 28 },
  { id: 'rowboatShift', label: 'Rowboat moved', x: 406, y: 338, r: 28 },
  { id: 'hatColour', label: "Fisher's hat colour", x: 262, y: 408, r: 24 },
  { id: 'skyGullGone', label: 'Missing gull in the sky', x: 424, y: 82, r: 24 },
  { id: 'lampOut', label: 'Lighthouse lamp out', x: 578, y: 152, r: 24 },
  { id: 'bikeColour', label: 'Bicycle colour', x: 168, y: 458, r: 26 },
  { id: 'extraBarrel', label: 'One barrel more', x: 610, y: 438, r: 24 },
];

function drawSea(ctx, t) {
  const gradient = ctx.createLinearGradient(0, 248, 0, 360);
  gradient.addColorStop(0, '#3bb4a2');
  gradient.addColorStop(1, '#1d7874');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 248, PICTURE_WIDTH, 112);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let row = 0; row < 4; row += 1) {
    const y = 262 + row * 22;
    for (let i = 0; i < 7; i += 1) {
      const x = ((i * 97 + row * 41 + Math.sin(t * 0.7 + i + row) * 6) % (PICTURE_WIDTH + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 18 + (i % 3) * 7, y);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255, 214, 90, 0.30)';
  ctx.beginPath();
  ctx.moveTo(74, 250);
  ctx.lineTo(112, 250);
  ctx.lineTo(128, 356);
  ctx.lineTo(58, 356);
  ctx.closePath();
  ctx.fill();
}

function drawCliff(ctx) {
  ctx.fillStyle = '#7d8a6a';
  ctx.beginPath();
  ctx.moveTo(512, 360);
  ctx.lineTo(540, 268);
  ctx.lineTo(640, 252);
  ctx.lineTo(640, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#95a57e';
  ctx.beginPath();
  ctx.moveTo(540, 268);
  ctx.lineTo(640, 252);
  ctx.lineTo(640, 276);
  ctx.lineTo(552, 288);
  ctx.closePath();
  ctx.fill();
  blob(ctx, 560, 292, 16, 8, '#6b7a58');
  blob(ctx, 606, 282, 13, 7, '#6b7a58');
}

function drawShore(ctx, diffs, t) {
  ctx.fillStyle = '#e8d8b0';
  ctx.fillRect(0, 256, 540, 14);
  house(ctx, 36, 262, 64, 86, '#ff8c69', '#c75146', [1, 2]);
  house(ctx, 112, 262, 84, 76, '#fdf0d5', '#2ec4b6', [0, 3]);
  ctx.fillStyle = '#f4a261';
  ctx.fillRect(112, 262 - 76, 84, 8);
  ctx.fillStyle = '#e76f51';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(116 + i * 14, 216, 8, 12);
  signBoard(ctx, 154, 196, 66, 24, diffs.has('cafeSign') ? 'TEA' : 'CAFÉ', '#33566b', '#ffe8b3');
  ctx.fillStyle = '#33566b';
  ctx.fillRect(214, 262 - 128, 54, 128);
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.moveTo(208, 262 - 128);
  ctx.lineTo(241, 262 - 152);
  ctx.lineTo(274, 262 - 128);
  ctx.closePath();
  ctx.fill();
  if (diffs.has('clockHands')) clockFace(ctx, 241, 150, 19, 11, 20);
  else clockFace(ctx, 241, 150, 19, 9, 5);
  ctx.fillStyle = '#ffe66d';
  ctx.fillRect(234, 196, 14, 18);
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(234, 196, 14, 18);
  const mustardLit = diffs.has('windowDark') ? [3] : [0, 3];
  house(ctx, 284, 262, 66, 92, '#ffc53d', '#c75146', mustardLit);
  house(ctx, 366, 262, 70, 84, '#7fd1c0', '#33566b', [1, 2]);
  flowerBox(ctx, 374, 234, 50, diffs.has('flowerColour') ? '#b388ff' : '#ef476f');
  if (!diffs.has('smokeGone')) chimneySmoke(ctx, 406, 172, (t * 0.12) % 1);
  else {
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(401, 156, 10, 16);
  }
  house(ctx, 452, 262, 62, 78, '#ffb3c6', '#7f5539', [0, 2]);
  bunting(ctx, 52, 168, 344, 156, ['#ef476f', '#ffd60a', '#2ec4b6', '#4ea8de', '#ff8c69'], diffs.has('buntingGap') ? 4 : -1);
}

function drawPier(ctx, diffs, t) {
  ctx.fillStyle = '#b07d4f';
  ctx.fillRect(0, 356, PICTURE_WIDTH, PICTURE_HEIGHT - 356);
  ctx.fillStyle = '#c08d5a';
  ctx.fillRect(0, 356, PICTURE_WIDTH, 10);
  ctx.strokeStyle = 'rgba(91,70,54,0.55)';
  ctx.lineWidth = 2;
  for (let y = 378; y < PICTURE_HEIGHT; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PICTURE_WIDTH, y);
    ctx.stroke();
  }
  for (let x = 30; x < PICTURE_WIDTH; x += 74) {
    ctx.beginPath();
    ctx.moveTo(x, 356);
    ctx.lineTo(x - 8, PICTURE_HEIGHT);
    ctx.stroke();
  }
  ctx.fillStyle = '#5b4636';
  for (const x of [52, 196, 340, 484, 612]) ctx.fillRect(x, 344, 9, 26);
  lanternPost(ctx, 84, 406, true);
  lanternPost(ctx, 300, 406, !diffs.has('lanternOut'));
  lanternPost(ctx, 516, 406, true);
  umbrella(ctx, 120, 392, 46, diffs.has('umbrellaColour') ? '#4ea8de' : '#ef476f', '#fdf6e3');
  cafeTable(ctx, 120, 436);
  cafeTable(ctx, 196, 448);
  bicycle(ctx, 168, 470, diffs.has('bikeColour') ? '#2a9d8f' : '#e63946');
  person(ctx, 262, 452, 1.15, '#2ec4b6', diffs.has('hatColour') ? '#ffd60a' : '#ef476f');
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(270, 424);
  ctx.lineTo(316, 386);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,248,255,0.8)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(316, 386);
  ctx.lineTo(318, 352);
  ctx.stroke();
  if (!diffs.has('gullGone')) standingGull(ctx, 64, 328);
  if (!diffs.has('catGone')) cat(ctx, 392, 446, '#f4a261', '#e63946');
  ropeCoil(ctx, 452, 464);
  barrel(ctx, 548, 452);
  barrel(ctx, 578, 458);
  if (diffs.has('extraBarrel')) barrel(ctx, 610, 452);
  crate(ctx, 500, 458, 34, '#c98f4e');
  crate(ctx, 536, 458, 30, '#b07d4f');
  crate(ctx, 504, 424, 30, '#d9a05b');
  if (!diffs.has('crateStack')) crate(ctx, 508, 394, 26, '#c98f4e');
  blob(ctx, 600, 470, 26, 8, 'rgba(0,0,0,0.10)');
  void t;
}

export function drawHarbor(ctx, diffs, t) {
  skyGradient(ctx, [[0, '#8fd0f2'], [0.42, '#cdeffd'], [0.55, '#ffe8bf'], [1, '#ffe8bf']]);
  sun(ctx, 92, 66, 26, 12);
  if (diffs.has('sunCloud')) cloud(ctx, 98, 62, 1.15, '#ffffff');
  cloud(ctx, 212, 52, 0.9, 'rgba(255,255,255,0.95)');
  cloud(ctx, 336, 36, 0.7, 'rgba(255,255,255,0.9)');
  cloud(ctx, 472, 66, 1.0, 'rgba(255,255,255,0.95)');
  cloud(ctx, 566, 34, 0.6, 'rgba(255,255,255,0.85)');
  flyingGull(ctx, 262, 92, 13, Math.sin(t * 2.2) * 2);
  flyingGull(ctx, 302, 112, 10, Math.sin(t * 2.2 + 1.4) * 2);
  if (!diffs.has('skyGullGone')) flyingGull(ctx, 424, 82, 12, Math.sin(t * 2.2 + 2.6) * 2);
  drawCliff(ctx);
  lighthouse(ctx, 578, 268, 118, diffs.has('lighthouseStripes') ? 2 : 3, !diffs.has('lampOut'));
  drawSea(ctx, t);
  sailboat(ctx, 196, 308, 1.05, diffs.has('sailColour') ? '#2ec4b6' : '#ffffff', '#c75146', true);
  sailboat(ctx, 452, 294, 0.8, '#ffe8b3', '#33566b', !diffs.has('boatFlag'));
  sailboat(ctx, 330, 324, 0.58, '#ffffff', '#2a9d8f', false);
  rowboat(ctx, diffs.has('rowboatShift') ? 420 : 394, 340, 0.9, '#e76f51');
  drawShore(ctx, diffs, t);
  drawPier(ctx, diffs, t);
}

export const HARBOR_SCENE = {
  id: 'harbor',
  name: 'Harbor Morning',
  tagline: 'Golden hour on the pier — boats, bunting and one very patient cat.',
  diffs: HARBOR_DIFFS,
  draw: drawHarbor,
};
