// Shared canvas drawing primitives for the Twin Harbors scenes.
// Every function draws one small piece of a picture in the picture's own
// 640x480 coordinate space, so scene files stay a readable list of things.

export const PICTURE_WIDTH = 640;
export const PICTURE_HEIGHT = 480;

/** A vertical linear gradient filling the whole picture. */
export function skyGradient(ctx, stops) {
  const gradient = ctx.createLinearGradient(0, 0, 0, PICTURE_HEIGHT);
  for (const [at, colour] of stops) gradient.addColorStop(at, colour);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PICTURE_WIDTH, PICTURE_HEIGHT);
}

/** A soft vignette that darkens the picture corners, for depth. */
export function vignette(ctx, strength = 0.16) {
  const gradient = ctx.createRadialGradient(
    PICTURE_WIDTH / 2, PICTURE_HEIGHT / 2, PICTURE_HEIGHT * 0.42,
    PICTURE_WIDTH / 2, PICTURE_HEIGHT / 2, PICTURE_WIDTH * 0.72,
  );
  gradient.addColorStop(0, 'rgba(8, 24, 32, 0)');
  gradient.addColorStop(1, `rgba(8, 24, 32, ${strength})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PICTURE_WIDTH, PICTURE_HEIGHT);
}

/** A soft-edged ellipse, the building block for clouds and bushes. */
export function blob(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A puffy cartoon cloud made of overlapping blobs with a flat-ish base. */
export function cloud(ctx, x, y, scale, colour) {
  blob(ctx, x, y, 34 * scale, 15 * scale, colour);
  blob(ctx, x - 24 * scale, y + 4 * scale, 22 * scale, 11 * scale, colour);
  blob(ctx, x + 26 * scale, y + 4 * scale, 24 * scale, 12 * scale, colour);
  blob(ctx, x + 2 * scale, y - 9 * scale, 22 * scale, 13 * scale, colour);
}

/** The sun: a warm disc with short triangular rays. */
export function sun(ctx, x, y, radius, rayCount) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 190, 80, 0.35)';
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb703';
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (i / rayCount) * Math.PI * 2;
    const inner = radius * 1.25;
    const outer = radius * 1.75;
    const spread = 0.16;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle - spread) * inner, y + Math.sin(angle - spread) * inner);
    ctx.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
    ctx.lineTo(x + Math.cos(angle + spread) * inner, y + Math.sin(angle + spread) * inner);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath();
  ctx.arc(x - radius * 0.25, y - radius * 0.25, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A crescent or full moon. phase 1 is full, 0.35 a slim crescent. */
export function moon(ctx, x, y, radius, phase) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 240, 180, 0.25)';
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf0c0';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  if (phase < 1) {
    ctx.fillStyle = '#1d2a52';
    ctx.beginPath();
    ctx.arc(x + radius * (1.6 - phase * 1.6), y - radius * 0.25, radius * 0.92, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(210, 190, 130, 0.5)';
  ctx.beginPath();
  ctx.arc(x - radius * 0.3, y + radius * 0.2, radius * 0.16, 0, Math.PI * 2);
  ctx.arc(x + radius * 0.15, y - radius * 0.35, radius * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A four-point sparkle star. */
export function star(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

/** A flying gull: two arcs for wings. flap shifts the wing tips. */
export function flyingGull(ctx, x, y, size, flap) {
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - size, y + flap);
  ctx.quadraticCurveTo(x - size * 0.4, y - size * 0.55, x, y);
  ctx.quadraticCurveTo(x + size * 0.4, y - size * 0.55, x + size, y + flap);
  ctx.stroke();
}

/** A gull standing on a post: round body, head, beak and tail. */
export function standingGull(ctx, x, y) {
  ctx.fillStyle = '#f4f7f9';
  ctx.beginPath();
  ctx.ellipse(x, y, 15, 10, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 13, y - 9, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(x + 19, y - 9);
  ctx.lineTo(x + 27, y - 7);
  ctx.lineTo(x + 19, y - 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(x + 14.5, y - 10.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 9);
  ctx.lineTo(x - 2, y + 16);
  ctx.moveTo(x + 4, y + 9);
  ctx.lineTo(x + 4, y + 16);
  ctx.stroke();
  ctx.fillStyle = '#d7e3ea';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 2);
  ctx.lineTo(x - 24, y - 6);
  ctx.lineTo(x - 15, y + 3);
  ctx.closePath();
  ctx.fill();
}

/** A sitting cat silhouette with ears, tail and a collar. */
export function cat(ctx, x, y, colour, collarColour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, y - 13, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 19);
  ctx.lineTo(x - 4, y - 26);
  ctx.lineTo(x + 1, y - 20);
  ctx.moveTo(x + 5, y - 20);
  ctx.lineTo(x + 10, y - 26);
  ctx.lineTo(x + 11, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11, y + 7);
  ctx.quadraticCurveTo(x - 24, y + 10, x - 22, y - 4);
  ctx.stroke();
  ctx.strokeStyle = collarColour;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x + 2, y - 7, 7.5, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(x - 1, y - 14, 1.3, 0, Math.PI * 2);
  ctx.arc(x + 5.5, y - 14, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

/** A sailboat: hull, mast, two sails and an optional pennant flag. */
export function sailboat(ctx, x, y, scale, sailColour, hullColour, withFlag) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -62);
  ctx.stroke();
  ctx.fillStyle = sailColour;
  ctx.beginPath();
  ctx.moveTo(3, -60);
  ctx.lineTo(3, -6);
  ctx.lineTo(34, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(-3, -54);
  ctx.lineTo(-3, -6);
  ctx.lineTo(-26, -6);
  ctx.closePath();
  ctx.fill();
  if (withFlag) {
    ctx.fillStyle = '#ef476f';
    ctx.beginPath();
    ctx.moveTo(0, -62);
    ctx.lineTo(15, -58);
    ctx.lineTo(0, -54);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(38, 0);
  ctx.lineTo(29, 13);
  ctx.lineTo(-21, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-30, 0, 68, 3);
  ctx.restore();
}

/** A small rowing boat with a bench and an oar. */
export function rowboat(ctx, x, y, scale, hullColour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(19, 11);
  ctx.lineTo(-19, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(-14, -3, 28, 4);
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(6, -2);
  ctx.lineTo(20, 8);
  ctx.stroke();
  ctx.restore();
}

/** A striped lighthouse with a lamp room. stripes is the red band count. */
export function lighthouse(ctx, x, y, height, stripes, lampLit) {
  const width = 30;
  const top = y - height;
  ctx.fillStyle = '#f7f3ea';
  ctx.beginPath();
  ctx.moveTo(x - width / 2, y);
  ctx.lineTo(x - width * 0.36, top + 16);
  ctx.lineTo(x + width * 0.36, top + 16);
  ctx.lineTo(x + width / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e63946';
  const bandHeight = (height - 16) / (stripes * 2);
  for (let i = 0; i < stripes; i += 1) {
    const bandY = top + 16 + bandHeight * (i * 2 + 0.5);
    const t = (bandY - top) / height;
    const half = width * (0.36 + 0.14 * t);
    ctx.fillRect(x - half, bandY, half * 2, bandHeight);
  }
  ctx.fillStyle = '#33566b';
  ctx.fillRect(x - 13, top + 8, 26, 9);
  ctx.fillStyle = lampLit ? '#ffe66d' : '#9db4c0';
  ctx.fillRect(x - 8, top - 4, 16, 12);
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 8, top - 4, 16, 12);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(x - 12, top - 4);
  ctx.lineTo(x, top - 16);
  ctx.lineTo(x + 12, top - 4);
  ctx.closePath();
  ctx.fill();
  if (lampLit) {
    ctx.fillStyle = 'rgba(255, 230, 109, 0.30)';
    ctx.beginPath();
    ctx.moveTo(x - 8, top + 2);
    ctx.lineTo(x - 86, top - 14);
    ctx.lineTo(x - 86, top + 22);
    ctx.closePath();
    ctx.fill();
  }
}

/** A harbour house: walls, pitched roof, door and a grid of windows. */
export function house(ctx, x, y, w, h, wall, roof, litWindows) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(x, y - 6, w, 6);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - h);
  ctx.lineTo(x + w / 2, y - h - 20);
  ctx.lineTo(x + w + 5, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(x + w / 2 - 7, y - 26, 14, 26);
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(x + w / 2 + 4, y - 13, 1.8, 0, Math.PI * 2);
  ctx.fill();
  const cols = 2;
  const rows = 2;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const wx = x + 9 + c * (w - 30);
      const wy = y - h + 12 + r * 26;
      const lit = litWindows.includes(r * cols + c);
      ctx.fillStyle = lit ? '#ffe66d' : '#bfe3f2';
      ctx.fillRect(wx, wy, 13, 16);
      ctx.strokeStyle = 'rgba(51,86,107,0.7)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(wx, wy, 13, 16);
      ctx.beginPath();
      ctx.moveTo(wx + 6.5, wy);
      ctx.lineTo(wx + 6.5, wy + 16);
      ctx.stroke();
    }
  }
}

/** A clock face with hour and minute hands. */
export function clockFace(ctx, x, y, radius, hour, minute) {
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#33566b';
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.sin(a) * radius * 0.8, y - Math.cos(a) * radius * 0.8, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const hourAngle = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const minuteAngle = minute / 60 * Math.PI * 2;
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(hourAngle) * radius * 0.52, y - Math.cos(hourAngle) * radius * 0.52);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(minuteAngle) * radius * 0.78, y - Math.cos(minuteAngle) * radius * 0.78);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(x, y, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

/** A shop sign board with centred text. */
export function signBoard(ctx, x, y, w, h, text, board, ink) {
  ctx.fillStyle = board;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 4);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `bold ${Math.round(h * 0.58)}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

/** A striped café umbrella seen from the side. */
export function umbrella(ctx, x, y, radius, stripeA, stripeB) {
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 34);
  ctx.stroke();
  const segments = 6;
  for (let i = 0; i < segments; i += 1) {
    const a0 = Math.PI + (i / segments) * Math.PI;
    const a1 = Math.PI + ((i + 1) / segments) * Math.PI;
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, radius, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = stripeA;
  ctx.beginPath();
  ctx.arc(x, y - radius - 3, 3, 0, Math.PI * 2);
  ctx.fill();
}

/** A round café table with two chairs. */
export function cafeTable(ctx, x, y) {
  ctx.fillStyle = '#33566b';
  ctx.fillRect(x - 22, y - 4, 7, 16);
  ctx.fillRect(x + 15, y - 4, 7, 16);
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.ellipse(x, y, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x, y + 16);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(x - 7, y - 4, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath();
  ctx.arc(x + 6, y - 4, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

/** A pier lantern post; lit lanterns glow. */
export function lanternPost(ctx, x, y, lit) {
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 44);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 214, 90, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y - 50, 17, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffd60a' : '#8fa6b3';
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 58, 12, 15, 3);
  ctx.fill();
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 58, 12, 15, 3);
  ctx.stroke();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 58);
  ctx.lineTo(x, y - 65);
  ctx.lineTo(x + 8, y - 58);
  ctx.closePath();
  ctx.fill();
}

/** A wooden crate with cross braces. */
export function crate(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y - size, size, size);
  ctx.strokeStyle = 'rgba(91,70,54,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y - size + 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.moveTo(x + 2, y - size + 2);
  ctx.lineTo(x + size - 2, y - 2);
  ctx.moveTo(x + size - 2, y - size + 2);
  ctx.lineTo(x + 2, y - 2);
  ctx.stroke();
}

/** A barrel with metal hoops. */
export function barrel(ctx, x, y) {
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.roundRect(x - 11, y - 30, 22, 30, 6);
  ctx.fill();
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 22);
  ctx.lineTo(x + 11, y - 22);
  ctx.moveTo(x - 11, y - 8);
  ctx.lineTo(x + 11, y - 8);
  ctx.stroke();
}

/** A coiled rope: three stacked ellipses. */
export function ropeCoil(ctx, x, y) {
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y - i * 4, 13 - i * 2.4, 5 - i * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** A window flower box with a row of blooms. */
export function flowerBox(ctx, x, y, w, bloom) {
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(x, y, w, 9);
  ctx.fillStyle = '#2f9e44';
  for (let i = 0; i < 5; i += 1) {
    blob(ctx, x + 5 + i * (w - 10) / 4, y - 2, 5, 4, '#2f9e44');
  }
  ctx.fillStyle = bloom;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 5 + i * (w - 10) / 4, y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A chimney with drifting smoke puffs. phase animates the drift. */
export function chimneySmoke(ctx, x, y, phase) {
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(x - 5, y - 16, 10, 16);
  for (let i = 0; i < 3; i += 1) {
    const t = ((phase + i / 3) % 1);
    blob(ctx, x + 4 + t * 16, y - 22 - t * 22, 4 + t * 6, 3 + t * 4, `rgba(240,244,248,${0.85 - t * 0.6})`);
  }
}

/** Bunting: a sagging string with triangle flags. skipIndex omits one flag. */
export function bunting(ctx, x0, y0, x1, y1, colours, skipIndex) {
  const sag = 16;
  ctx.strokeStyle = 'rgba(51,86,107,0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  ctx.stroke();
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / count;
    const px = x0 + (x1 - x0) * t;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(px - 6, py);
    ctx.lineTo(px + 6, py);
    ctx.lineTo(px, py + 11);
    ctx.closePath();
    ctx.fill();
  }
}

/** A paper lantern with ribs and a tassel. */
export function paperLantern(ctx, x, y, radius, colour, lit) {
  if (lit) {
    ctx.fillStyle = 'rgba(255, 180, 90, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,30,0.45)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, radius * Math.abs(f) + 1.5, radius * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 5, y - radius * 0.82 - 4, 10, 5);
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + radius * 0.82);
  ctx.lineTo(x, y + radius * 0.82 + 9);
  ctx.stroke();
}

/** A string of glowing bulbs between two points. darkIndex leaves one bulb dark. */
export function stringLights(ctx, x0, y0, x1, y1, darkIndex) {
  const sag = 22;
  ctx.strokeStyle = 'rgba(20,26,48,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  ctx.stroke();
  const count = 11;
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const px = x0 + (x1 - x0) * t;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    if (i !== darkIndex) {
      ctx.fillStyle = 'rgba(255, 205, 100, 0.35)';
      ctx.beginPath();
      ctx.arc(px, py + 5, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd97a';
    } else {
      ctx.fillStyle = '#5a6480';
    }
    ctx.beginPath();
    ctx.arc(px, py + 5, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A pile of round fruit in a crate. count is how many fruits show. */
export function fruitPile(ctx, x, y, colour, count) {
  crate(ctx, x - 24, y + 16, 48, '#a9713f');
  const spots = [
    [-14, 0], [0, -2], [14, 0], [-7, -10], [7, -10], [0, -18],
  ];
  ctx.fillStyle = colour;
  for (let i = 0; i < Math.min(count, spots.length); i += 1) {
    ctx.beginPath();
    ctx.arc(x + spots[i][0], y + spots[i][1], 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(x + spots[i][0] - 2.5, y + spots[i][1] - 2.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colour;
  }
}

/** Rising steam curls over a hot pot. phase animates the curls. */
export function steam(ctx, x, y, phase) {
  ctx.strokeStyle = 'rgba(240,246,250,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const sway = Math.sin(phase * Math.PI * 2 + i * 2.1) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 10 + i * 10, y);
    ctx.bezierCurveTo(x - 14 + i * 10 + sway, y - 12, x - 6 + i * 10 - sway, y - 22, x - 10 + i * 10 + sway, y - 34);
    ctx.stroke();
  }
}

/** A simple standing figure: head, body, legs. hatColour null means no hat. */
export function person(ctx, x, y, scale, shirt, hatColour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f2c094';
  ctx.beginPath();
  ctx.arc(0, -34, 6, 0, Math.PI * 2);
  ctx.fill();
  if (hatColour) {
    ctx.fillStyle = hatColour;
    ctx.beginPath();
    ctx.arc(0, -36, 6.4, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-8.5, -37, 17, 2.6);
  }
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-6, -28, 12, 17, 4);
  ctx.fill();
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -11);
  ctx.lineTo(-4, 0);
  ctx.moveTo(3, -11);
  ctx.lineTo(4, 0);
  ctx.stroke();
  ctx.restore();
}

/** A bicycle leaning at rest: two wheels, frame and a basket. */
export function bicycle(ctx, x, y, colour) {
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 2.4;
  for (const wx of [x - 16, x + 16]) {
    ctx.beginPath();
    ctx.arc(wx, y - 9, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 9);
  ctx.lineTo(x - 3, y - 22);
  ctx.lineTo(x + 13, y - 21);
  ctx.lineTo(x + 16, y - 9);
  ctx.moveTo(x - 3, y - 22);
  ctx.lineTo(x + 2, y - 9);
  ctx.lineTo(x + 16, y - 9);
  ctx.moveTo(x + 13, y - 21);
  ctx.lineTo(x + 11, y - 27);
  ctx.stroke();
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(x + 12, y - 26, 11, 8);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(x + 16, y - 27, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(x + 20, y - 27, 2.6, 0, Math.PI * 2);
  ctx.fill();
}
