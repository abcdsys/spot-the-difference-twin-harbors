// Scene three: Lakeside Picnic. A dawn lake under snowy peaks — a tent, a
// picnic blanket, ducks and one jumping fish. drawLake renders the original
// picture when its difference set is empty, and the altered picture for the
// ids it holds.

import {
  PICTURE_WIDTH, PICTURE_HEIGHT, skyGradient, blob, cloud, sun, cat,
  rowboat, signBoard, lanternPost, chimneySmoke, person, flyingGull,
} from './draw.js';

export const LAKE_DIFFS = [
  { id: 'dawnCloud', label: 'Sun behind a cloud', x: 518, y: 76, r: 30 },
  { id: 'cloudGone', label: 'Missing cloud', x: 300, y: 38, r: 24 },
  { id: 'kiteColour', label: 'Kite colour', x: 118, y: 80, r: 28 },
  { id: 'kiteBowGone', label: 'Missing kite bow', x: 102, y: 146, r: 22 },
  { id: 'snowCap', label: 'Missing snow cap', x: 430, y: 110, r: 26 },
  { id: 'duckColour', label: "Duck's head colour", x: 262, y: 310, r: 20 },
  { id: 'duckGone', label: 'Missing duck', x: 298, y: 330, r: 24 },
  { id: 'fishGone', label: 'Missing jumping fish', x: 440, y: 296, r: 24 },
  { id: 'dockLanternOut', label: 'Dock lantern gone out', x: 492, y: 312, r: 24 },
  { id: 'applesGone', label: 'Missing apples', x: 62, y: 400, r: 26 },
  { id: 'lakeSign', label: 'Sign word', x: 118, y: 392, r: 24 },
  { id: 'tentFlag', label: 'Missing tent flag', x: 204, y: 368, r: 20 },
  { id: 'tentDoor', label: 'Tent door open', x: 196, y: 428, r: 28 },
  { id: 'lakeCatGone', label: 'Missing cat', x: 276, y: 444, r: 26 },
  { id: 'basketGone', label: 'Missing picnic basket', x: 330, y: 436, r: 24 },
  { id: 'blanketColour', label: 'Blanket colour', x: 392, y: 449, r: 28 },
  { id: 'shirtColour', label: 'Shirt colour', x: 472, y: 436, r: 22 },
  { id: 'fireSmoke', label: 'Missing campfire smoke', x: 516, y: 408, r: 26 },
];

/** A pine: short trunk under three stacked triangles of needles. */
function pineTree(ctx, x, baseY, height) {
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(x - 4, baseY - 16, 8, 16);
  const greens = ['#2e7d4f', '#35955e', '#3fae6d'];
  for (let tier = 0; tier < 3; tier += 1) {
    const tierBase = baseY - 12 - tier * (height * 0.26);
    const half = height * (0.30 - tier * 0.07);
    ctx.fillStyle = greens[tier];
    ctx.beginPath();
    ctx.moveTo(x - half, tierBase);
    ctx.lineTo(x, tierBase - height * 0.34);
    ctx.lineTo(x + half, tierBase);
    ctx.closePath();
    ctx.fill();
  }
}

/** A duck paddling right: body, head, beak and a small wake. */
function duck(ctx, x, y, headColour) {
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 7);
  ctx.lineTo(x - 12, y + 7);
  ctx.moveTo(x - 22, y + 12);
  ctx.lineTo(x - 10, y + 12);
  ctx.stroke();
  ctx.fillStyle = '#f7f3ea';
  ctx.beginPath();
  ctx.ellipse(x, y, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 2);
  ctx.lineTo(x - 22, y - 8);
  ctx.lineTo(x - 13, y + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9d4d8';
  ctx.beginPath();
  ctx.ellipse(x - 2, y - 1, 9, 5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = headColour;
  ctx.beginPath();
  ctx.arc(x + 13, y - 9, 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9e45';
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 10);
  ctx.lineTo(x + 26, y - 7.6);
  ctx.lineTo(x + 18, y - 5.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(x + 15, y - 10.6, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

/** A diamond kite with a bowed tail; skipBow drops one bow. */
function kite(ctx, x, y, colour, skipBow, sway) {
  const kx = x + sway;
  ctx.strokeStyle = 'rgba(51,86,107,0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(kx, y + 28);
  ctx.quadraticCurveTo(kx - 40, y + 140, 84, 352);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(kx, y - 26);
  ctx.lineTo(kx + 22, y);
  ctx.lineTo(kx, y + 28);
  ctx.lineTo(kx - 22, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,48,60,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(kx, y - 26);
  ctx.lineTo(kx, y + 28);
  ctx.moveTo(kx - 22, y);
  ctx.lineTo(kx + 22, y);
  ctx.stroke();
  const bows = [[kx - 8, y + 44], [kx - 16, y + 66], [kx - 22, y + 88]];
  bows.forEach(([bx, by], index) => {
    if (index === skipBow) return;
    ctx.fillStyle = ['#ffd60a', '#2ec4b6', '#ff8c69'][index];
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 7, by - 4.6);
    ctx.lineTo(bx - 7, by + 4.6);
    ctx.closePath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 7, by - 4.6);
    ctx.lineTo(bx + 7, by + 4.6);
    ctx.closePath();
    ctx.fill();
  });
}

/** A ridge peak with a snow cap that can be taken away. */
function peak(ctx, apexX, apexY, leftX, rightX, baseY, capColour) {
  ctx.fillStyle = '#7d93a8';
  ctx.beginPath();
  ctx.moveTo(leftX, baseY);
  ctx.lineTo(apexX, apexY);
  ctx.lineTo(rightX, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(51,86,107,0.35)';
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(rightX, baseY);
  ctx.lineTo(apexX + (rightX - apexX) * 0.32, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = capColour;
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(apexX + 24, apexY + 30);
  ctx.lineTo(apexX + 12, apexY + 22);
  ctx.lineTo(apexX, apexY + 32);
  ctx.lineTo(apexX - 10, apexY + 21);
  ctx.lineTo(apexX - 22, apexY + 28);
  ctx.closePath();
  ctx.fill();
}

function drawMountains(ctx, diffs) {
  peak(ctx, 170, 122, 30, 330, 256, '#ffffff');
  peak(ctx, 430, 96, 290, 590, 256, diffs.has('snowCap') ? '#8fa6b3' : '#ffffff');
  ctx.fillStyle = '#5f9e6e';
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.quadraticCurveTo(160, 226, 330, 248);
  ctx.quadraticCurveTo(500, 266, 640, 240);
  ctx.lineTo(640, 262);
  ctx.lineTo(0, 262);
  ctx.closePath();
  ctx.fill();
}

function drawLakeWater(ctx, diffs, t) {
  const gradient = ctx.createLinearGradient(0, 258, 0, 362);
  gradient.addColorStop(0, '#57b8a6');
  gradient.addColorStop(1, '#2a7f76');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 258, PICTURE_WIDTH, 104);
  ctx.fillStyle = 'rgba(255, 214, 90, 0.17)';
  ctx.beginPath();
  ctx.moveTo(498, 260);
  ctx.lineTo(536, 260);
  ctx.lineTo(552, 358);
  ctx.lineTo(482, 358);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let row = 0; row < 4; row += 1) {
    const y = 274 + row * 22;
    for (let i = 0; i < 7; i += 1) {
      const x = ((i * 97 + row * 41 + Math.sin(t * 0.7 + i + row) * 6) % (PICTURE_WIDTH + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 18 + (i % 3) * 7, y);
      ctx.stroke();
    }
  }
  const bob = Math.sin(t * 1.6) * 1.6;
  duck(ctx, 249, 319 + bob, diffs.has('duckColour') ? '#8d6e63' : '#2a9d5f');
  if (!diffs.has('duckGone')) duck(ctx, 295, 337 - bob, '#2a9d5f');
  duck(ctx, 345, 323 + bob, '#2a9d5f');
  if (!diffs.has('fishGone')) {
    ctx.save();
    ctx.translate(440, 296);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#ff8c69';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-20, -6);
    ctx.lineTo(-20, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22303c';
    ctx.beginPath();
    ctx.arc(7, -1.4, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(440, 310, 14, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rowboat(ctx, 118, 332, 0.85, '#c75146');
}

function drawDock(ctx, diffs) {
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(462, 350, 178, 10);
  ctx.strokeStyle = 'rgba(91,70,54,0.6)';
  ctx.lineWidth = 2;
  for (let x = 478; x < 640; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 350);
    ctx.lineTo(x, 360);
    ctx.stroke();
  }
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(478, 360, 8, 18);
  ctx.fillRect(556, 360, 8, 18);
  ctx.fillRect(622, 360, 8, 18);
  lanternPost(ctx, 492, 362, !diffs.has('dockLanternOut'));
  person(ctx, 562, 352, 1.1, '#4ea8de', '#ffd60a');
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(556, 326);
  ctx.lineTo(516, 306);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,248,255,0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(516, 306);
  ctx.lineTo(518, 332);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(518, 334, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawTent(ctx, diffs) {
  ctx.fillStyle = '#f4842c';
  ctx.beginPath();
  ctx.moveTo(131, 452);
  ctx.lineTo(196, 382);
  ctx.lineTo(261, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(160,80,20,0.35)';
  ctx.beginPath();
  ctx.moveTo(196, 382);
  ctx.lineTo(261, 452);
  ctx.lineTo(214, 452);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a4b16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(131, 452);
  ctx.lineTo(196, 382);
  ctx.lineTo(261, 452);
  ctx.stroke();
  if (diffs.has('tentDoor')) {
    ctx.fillStyle = '#3a2c22';
    ctx.beginPath();
    ctx.moveTo(176, 452);
    ctx.lineTo(196, 410);
    ctx.lineTo(216, 452);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d96f1e';
    ctx.beginPath();
    ctx.moveTo(216, 452);
    ctx.lineTo(196, 410);
    ctx.lineTo(232, 448);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#d96f1e';
    ctx.beginPath();
    ctx.moveTo(176, 452);
    ctx.lineTo(196, 410);
    ctx.lineTo(216, 452);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a4b16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(196, 412);
    ctx.lineTo(196, 452);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(196, 382);
  ctx.lineTo(196, 362);
  ctx.stroke();
  if (!diffs.has('tentFlag')) {
    ctx.fillStyle = '#ef476f';
    ctx.beginPath();
    ctx.moveTo(196, 362);
    ctx.lineTo(216, 368);
    ctx.lineTo(196, 374);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPicnic(ctx, diffs) {
  const check = diffs.has('blanketColour') ? '#4ea8de' : '#e63946';
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(305, 428, 150, 42, 6);
  ctx.clip();
  ctx.fillStyle = '#fdf6e3';
  ctx.fillRect(305, 428, 150, 42);
  ctx.fillStyle = check;
  for (let cx = 0; cx < 5; cx += 1) {
    for (let cy = 0; cy < 2; cy += 1) {
      if ((cx + cy) % 2 === 0) ctx.fillRect(305 + cx * 30, 428 + cy * 21, 30, 21);
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(91,70,54,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(305, 428, 150, 42, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(382, 444, 9, 0, Math.PI * 2);
  ctx.arc(410, 456, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(382, 444, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef476f';
  ctx.beginPath();
  ctx.arc(410, 456, 4.6, 0, Math.PI * 2);
  ctx.fill();
  if (!diffs.has('basketGone')) {
    ctx.fillStyle = '#b07d4f';
    ctx.beginPath();
    ctx.moveTo(314, 448);
    ctx.lineTo(346, 448);
    ctx.lineTo(342, 428);
    ctx.lineTo(318, 428);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a3b';
    ctx.fillRect(314, 436, 32, 4);
    ctx.strokeStyle = '#8a5a3b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(330, 428, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(324, 426, 3.4, 0, Math.PI * 2);
    ctx.arc(336, 426, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCampfire(ctx, diffs, t) {
  blob(ctx, 516, 458, 30, 7, 'rgba(0,0,0,0.12)');
  ctx.strokeStyle = '#6d4c2f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(500, 452);
  ctx.lineTo(532, 446);
  ctx.moveTo(532, 452);
  ctx.lineTo(500, 446);
  ctx.stroke();
  const flicker = 1 + Math.sin(t * 9) * 0.08;
  ctx.fillStyle = '#f4842c';
  ctx.beginPath();
  ctx.moveTo(516, 448);
  ctx.quadraticCurveTo(502, 436, 508, 424);
  ctx.quadraticCurveTo(513, 432, 516, 420 * flicker + 448 * (1 - flicker) - 4);
  ctx.quadraticCurveTo(520, 432, 525, 424);
  ctx.quadraticCurveTo(531, 438, 516, 448);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.moveTo(516, 446);
  ctx.quadraticCurveTo(509, 438, 512, 431);
  ctx.quadraticCurveTo(516, 436, 520, 431);
  ctx.quadraticCurveTo(524, 439, 516, 446);
  ctx.fill();
  if (!diffs.has('fireSmoke')) chimneySmoke(ctx, 516, 422, (t * 0.12) % 1);
  person(ctx, 472, 458, 1.1, diffs.has('shirtColour') ? '#ef476f' : '#2ec4b6', '#ffd60a');
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(478, 434);
  ctx.lineTo(506, 440);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(508, 441, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawMeadow(ctx, diffs, t) {
  const gradient = ctx.createLinearGradient(0, 362, 0, PICTURE_HEIGHT);
  gradient.addColorStop(0, '#7cc47f');
  gradient.addColorStop(1, '#4e9e57');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 362, PICTURE_WIDTH, PICTURE_HEIGHT - 362);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  const flowers = [[40, 470], [150, 466], [262, 472], [470, 472], [560, 468], [616, 442], [96, 446], [352, 474]];
  for (const [x, y] of flowers) {
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  pineTree(ctx, 64, 452, 150);
  if (!diffs.has('applesGone')) {
    ctx.fillStyle = '#e63946';
    for (const [x, y] of [[52, 380], [76, 398], [60, 420]]) {
      ctx.beginPath();
      ctx.arc(x, y, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  pineTree(ctx, 596, 458, 118);
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(115, 404, 6, 34);
  signBoard(ctx, 118, 392, 58, 22, diffs.has('lakeSign') ? 'PINE' : 'LAKE', '#33566b', '#ffe8b3');
  drawTent(ctx, diffs);
  if (!diffs.has('lakeCatGone')) cat(ctx, 276, 452, '#f4a261', '#e63946');
  drawPicnic(ctx, diffs);
  drawCampfire(ctx, diffs, t);
}

export function drawLake(ctx, diffs, t) {
  skyGradient(ctx, [[0, '#a8d8f0'], [0.45, '#d8f0fb'], [0.62, '#ffe8bf'], [1, '#ffe8bf']]);
  sun(ctx, 516, 78, 24, 12);
  if (diffs.has('dawnCloud')) cloud(ctx, 522, 74, 1.1, '#ffffff');
  cloud(ctx, 120, 50, 0.9, 'rgba(255,255,255,0.95)');
  if (!diffs.has('cloudGone')) cloud(ctx, 300, 38, 0.7, 'rgba(255,255,255,0.9)');
  cloud(ctx, 398, 64, 0.8, 'rgba(255,255,255,0.92)');
  flyingGull(ctx, 340, 122, 11, Math.sin(t * 2.2) * 2);
  flyingGull(ctx, 376, 140, 9, Math.sin(t * 2.2 + 1.4) * 2);
  kite(ctx, 118, 80, diffs.has('kiteColour') ? '#7b5ea7' : '#ef476f', diffs.has('kiteBowGone') ? 1 : -1, Math.sin(t * 1.3) * 3);
  drawMountains(ctx, diffs);
  drawLakeWater(ctx, diffs, t);
  drawDock(ctx, diffs);
  drawMeadow(ctx, diffs, t);
}

export const LAKE_SCENE = {
  id: 'lake',
  name: 'Lakeside Picnic',
  tagline: 'Dawn on the lake — ducks, a kite and a very patient cat.',
  diffs: LAKE_DIFFS,
  draw: drawLake,
};
