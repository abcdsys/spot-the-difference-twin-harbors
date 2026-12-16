// Scene two: Night Market. A dusk street of food stalls, paper lanterns and
// string lights. drawMarket renders the original picture when its difference
// set is empty, and the altered picture for the ids it holds.

import {
  PICTURE_WIDTH, PICTURE_HEIGHT, skyGradient, blob, moon, star, cat,
  signBoard, crate, paperLantern, stringLights, fruitPile, steam, bunting,
  person,
} from './draw.js';

export const MARKET_DIFFS = [
  { id: 'moonPhase', label: 'Moon phase', x: 556, y: 72, r: 32 },
  { id: 'starGone', label: 'Missing bright star', x: 84, y: 58, r: 22 },
  { id: 'lanternColour', label: 'Lantern colour', x: 120, y: 118, r: 30 },
  { id: 'stringLightOut', label: 'One bulb dark', x: 170, y: 109, r: 24 },
  { id: 'signText', label: 'Stall sign word', x: 310, y: 196, r: 34 },
  { id: 'canopyColour', label: 'Canopy colour', x: 125, y: 264, r: 34 },
  { id: 'bannerGap', label: 'Missing banner flag', x: 509, y: 143, r: 26 },
  { id: 'lanternCount', label: 'One lantern fewer', x: 566, y: 206, r: 26 },
  { id: 'fruitCount', label: 'One orange fewer', x: 102, y: 340, r: 28 },
  { id: 'steamGone', label: 'Missing steam', x: 310, y: 314, r: 28 },
  { id: 'stoolColour', label: 'Stool colour', x: 360, y: 418, r: 24 },
  { id: 'marketCatGone', label: 'Missing market cat', x: 500, y: 358, r: 28 },
  { id: 'windowDarkM', label: 'Dark rooftop window', x: 266, y: 214, r: 20 },
  { id: 'fruitColour', label: 'Fruit colour', x: 152, y: 338, r: 26 },
  { id: 'lanternGlow', label: 'Stall lantern colour', x: 503, y: 306, r: 24 },
  { id: 'personHat', label: "Shopper's hat colour", x: 206, y: 404, r: 22 },
];

/** One market stall: two posts, a scalloped canopy and a counter. */
function stall(ctx, x, y, w, canopy, body) {
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(x + 4, y - 118, 6, 118);
  ctx.fillRect(x + w - 10, y - 118, 6, 118);
  ctx.fillStyle = body;
  ctx.fillRect(x, y - 52, w, 52);
  ctx.fillStyle = 'rgba(255, 205, 100, 0.16)';
  ctx.fillRect(x, y - 52, w, 10);
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 112);
  ctx.lineTo(x + w / 2, y - 140);
  ctx.lineTo(x + w + 8, y - 112);
  ctx.lineTo(x + w + 8, y - 104);
  for (let i = 0; i < 6; i += 1) {
    const cx = x + w + 8 - (i + 0.5) * ((w + 16) / 6);
    ctx.arc(cx, y - 104, (w + 16) / 12, 0, Math.PI);
  }
  ctx.lineTo(x - 8, y - 104);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 140);
  ctx.lineTo(x + w / 2, y - 104);
  ctx.stroke();
}

/** A low plastic stool. */
function stool(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x - 13, y - 16, 26, 7, 3);
  ctx.fill();
  ctx.fillRect(x - 11, y - 9, 5, 11);
  ctx.fillRect(x + 6, y - 9, 5, 11);
}

function drawRooftops(ctx) {
  ctx.fillStyle = '#141c38';
  const roofs = [[0, 196, 90], [86, 178, 70], [152, 204, 96], [244, 186, 74], [314, 200, 88], [398, 182, 66], [460, 198, 92], [548, 188, 92]];
  for (const [x, top, w] of roofs) ctx.fillRect(x, top, w, 280 - top);
  ctx.fillStyle = '#ffd97a';
  const windows = [[22, 216], [48, 238], [104, 200], [178, 224], [210, 244], [262, 208], [336, 222], [366, 244], [418, 204], [486, 220], [516, 242], [572, 210], [600, 232]];
  for (const [x, y] of windows) ctx.fillRect(x, y, 9, 12);
}

function drawGround(ctx) {
  const gradient = ctx.createLinearGradient(0, 372, 0, PICTURE_HEIGHT);
  gradient.addColorStop(0, '#2c2a44');
  gradient.addColorStop(1, '#1c1a30');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 372, PICTURE_WIDTH, PICTURE_HEIGHT - 372);
  for (const [x, rx] of [[120, 90], [310, 110], [510, 95]]) {
    ctx.fillStyle = 'rgba(255, 180, 90, 0.13)';
    ctx.beginPath();
    ctx.ellipse(x, 420, rx, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let x = 20; x < PICTURE_WIDTH; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 380);
    ctx.lineTo(x - 10, PICTURE_HEIGHT);
    ctx.stroke();
  }
}

export function drawMarket(ctx, diffs, t) {
  skyGradient(ctx, [[0, '#131c3f'], [0.45, '#2c3464'], [0.62, '#5b3a63'], [1, '#5b3a63']]);
  const stars = [[40, 36], [150, 28], [230, 52], [330, 30], [420, 44], [490, 26], [610, 120], [70, 140], [270, 84], [390, 70]];
  for (const [x, y] of stars) star(ctx, x, y, 4, 'rgba(255,246,200,0.8)');
  if (!diffs.has('starGone')) star(ctx, 84, 58, 9, '#fff3b0');
  moon(ctx, 556, 72, 24, diffs.has('moonPhase') ? 0.35 : 1);
  drawRooftops(ctx);
  if (diffs.has('windowDarkM')) {
    ctx.fillStyle = '#0d1226';
    ctx.fillRect(262, 208, 9, 12);
  }
  stringLights(ctx, 20, 96, 320, 84, diffs.has('stringLightOut') ? 5 : -1);
  stringLights(ctx, 320, 84, 620, 100, -1);
  bunting(ctx, 350, 120, 610, 132, ['#ffd60a', '#ef476f', '#2ec4b6', '#ff8c69'], diffs.has('bannerGap') ? 5 : -1);
  ctx.strokeStyle = 'rgba(10,14,30,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 84);
  ctx.lineTo(120, 98);
  ctx.moveTo(520, 108);
  ctx.lineTo(520, 134);
  ctx.stroke();
  paperLantern(ctx, 120, 118, 20, diffs.has('lanternColour') ? '#ff8fab' : '#e63946', true);
  paperLantern(ctx, 520, 150, 16, '#ff9e45', true);
  ctx.beginPath();
  ctx.moveTo(540, 150);
  ctx.lineTo(540, 180);
  ctx.moveTo(566, 158);
  ctx.lineTo(566, 196);
  ctx.moveTo(516, 164);
  ctx.lineTo(516, 202);
  ctx.stroke();
  paperLantern(ctx, 540, 190, 12, '#ffd60a', true);
  if (!diffs.has('lanternCount')) paperLantern(ctx, 566, 206, 12, '#ef476f', true);
  paperLantern(ctx, 516, 212, 12, '#2ec4b6', true);
  drawGround(ctx);
  stall(ctx, 56, 386, 138, diffs.has('canopyColour') ? '#c44bd8' : '#2ec4b6', '#4a3428');
  signBoard(ctx, 125, 206, 84, 22, 'FRUIT', '#7a2e2e', '#ffe8b3');
  fruitPile(ctx, 100, 352, '#ff9e45', diffs.has('fruitCount') ? 5 : 6);
  fruitPile(ctx, 152, 352, diffs.has('fruitColour') ? '#ffd60a' : '#e63946', 5);
  crate(ctx, 70, 420, 28, '#8a5a3b');
  stall(ctx, 232, 386, 156, '#e76f51', '#503628');
  signBoard(ctx, 310, 196, 100, 26, diffs.has('signText') ? 'SWEETS' : 'GRILL', '#264653', '#ffd97a');
  ctx.fillStyle = '#5b4636';
  ctx.beginPath();
  ctx.roundRect(286, 330, 48, 26, 5);
  ctx.fill();
  ctx.fillStyle = '#8fa6b3';
  ctx.beginPath();
  ctx.ellipse(310, 330, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!diffs.has('steamGone')) steam(ctx, 310, 326, (t * 0.35) % 1);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = ['#ffd60a', '#ef476f', '#2ec4b6', '#ff9e45'][i];
    ctx.beginPath();
    ctx.arc(256 + i * 16, 342, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  stool(ctx, 360, 426, diffs.has('stoolColour') ? '#2f9e44' : '#e63946');
  stool(ctx, 262, 430, '#4ea8de');
  stall(ctx, 428, 386, 150, '#ffd60a', '#46301f');
  signBoard(ctx, 503, 224, 96, 22, 'LANTERNS', '#5b2a6e', '#ffe8b3');
  paperLantern(ctx, 462, 300, 13, '#e63946', true);
  paperLantern(ctx, 503, 306, 13, diffs.has('lanternGlow') ? '#b388ff' : '#ff9e45', true);
  paperLantern(ctx, 544, 300, 13, '#ffd60a', true);
  crate(ctx, 482, 410, 36, '#8a5a3b');
  if (!diffs.has('marketCatGone')) cat(ctx, 500, 366, '#3c3c46', '#ffd60a');
  person(ctx, 206, 444, 1.1, '#ffd60a', diffs.has('personHat') ? '#2ec4b6' : '#e63946');
  person(ctx, 414, 448, 1.05, '#4ea8de', null);
  blob(ctx, 206, 452, 20, 5, 'rgba(0,0,0,0.25)');
  blob(ctx, 414, 456, 20, 5, 'rgba(0,0,0,0.25)');
}

export const MARKET_SCENE = {
  id: 'market',
  name: 'Night Market',
  tagline: 'Lanterns, steam and string lights — the market after dark.',
  diffs: MARKET_DIFFS,
  draw: drawMarket,
};
