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

/** A puffy cartoon cloud: overlapping lobes over a flattened base, with
 * a soft shadow lobe underneath and a bright top where the sun hits. */
export function cloud(ctx, x, y, scale, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const lobes = [
    [0, 0, 34, 15], [-24, 4, 22, 11], [26, 4, 24, 12], [2, -9, 22, 13], [-12, -5, 16, 10],
  ];
  ctx.fillStyle = 'rgba(51, 86, 107, 0.14)';
  for (const [lx, ly, rx, ry] of lobes) {
    ctx.beginPath();
    ctx.ellipse(lx, ly + 4, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = colour;
  for (const [lx, ly, rx, ry] of lobes) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(-30, 2, 62, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(-2, -12, 15, 6, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The sun: layered glow, alternating long and short triangular rays,
 * a warm disc with a brighter core and a soft lower limb. */
export function sun(ctx, x, y, radius, rayCount) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, radius * 0.6, 0, 0, radius * 2.3);
  glow.addColorStop(0, 'rgba(255, 205, 90, 0.5)');
  glow.addColorStop(0.55, 'rgba(255, 190, 80, 0.22)');
  glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb703';
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (i / rayCount) * Math.PI * 2;
    const long = i % 2 === 0;
    const inner = radius * 1.22;
    const outer = radius * (long ? 1.82 : 1.55);
    const spread = long ? 0.15 : 0.11;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle - spread) * inner, Math.sin(angle - spread) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.lineTo(Math.cos(angle + spread) * inner, Math.sin(angle + spread) * inner);
    ctx.closePath();
    ctx.fill();
  }
  const disc = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.2, 0, 0, radius);
  disc.addColorStop(0, '#ffe66d');
  disc.addColorStop(0.7, '#ffd60a');
  disc.addColorStop(1, '#ffb703');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.32, -radius * 0.4, radius * 0.34, radius * 0.18, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The moon with a halo, shaded craters and a terminator shadow for
 * partial phases. phase 1 is full; 0.35 leaves a slim crescent. */
export function moon(ctx, x, y, radius, phase) {
  ctx.save();
  ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius * 2);
  halo.addColorStop(0, 'rgba(255, 240, 180, 0.32)');
  halo.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2, 0, Math.PI * 2);
  ctx.fill();
  // Clip everything lunar to the disc so craters and shadow stay inside.
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  const face = ctx.createRadialGradient(-radius * 0.35, -radius * 0.35, radius * 0.2, 0, 0, radius * 1.15);
  face.addColorStop(0, '#fff6d8');
  face.addColorStop(1, '#f2dfa8');
  ctx.fillStyle = face;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  // Craters: a darker bowl with a bright lower rim.
  const craters = [[-0.32, 0.18, 0.17], [0.18, -0.34, 0.12], [0.34, 0.3, 0.09], [-0.08, -0.12, 0.07]];
  for (const [cx, cy, cr] of craters) {
    ctx.fillStyle = 'rgba(205, 182, 120, 0.55)';
    ctx.beginPath();
    ctx.arc(cx * radius, cy * radius, cr * radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 250, 225, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx * radius, cy * radius, cr * radius, 0.4, Math.PI - 0.4);
    ctx.stroke();
  }
  if (phase < 1) {
    // Terminator: an offset shadow disc whose bite grows as phase falls.
    ctx.fillStyle = 'rgba(24, 34, 66, 0.92)';
    ctx.beginPath();
    ctx.arc(radius * (1.7 - phase * 1.7), -radius * 0.22, radius * 0.94, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(radius * (1.7 - phase * 1.7), -radius * 0.22, radius * 0.94, Math.PI * 0.75, Math.PI * 1.45);
    ctx.stroke();
  }
  ctx.restore();
  // Crisp limb over the clipped painting.
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

/** A four-point sparkle star with a bright core and faint cross glow. */
export function star(ctx, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 1.5, size * 0.32, 0, 0, Math.PI * 2);
  ctx.ellipse(0, 0, size * 0.32, size * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.quadraticCurveTo(0, 0, 0, size);
  ctx.quadraticCurveTo(0, 0, -size, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, size * 0.18), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A gull in flight: two swept wings with feather notches and a small
 * body; flap lifts or drops the wingtips as it beats. */
export function flyingGull(ctx, x, y, size, flap) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-size, flap);
  ctx.quadraticCurveTo(-size * 0.55, -size * 0.5, -size * 0.12, -size * 0.08);
  ctx.quadraticCurveTo(-size * 0.3, -size * 0.02, -size * 0.62, flap * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size, flap);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.5, size * 0.12, -size * 0.08);
  ctx.quadraticCurveTo(size * 0.3, -size * 0.02, size * 0.62, flap * 0.6);
  ctx.stroke();
  ctx.fillStyle = '#33566b';
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.22, size * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size * 0.2, -1);
  ctx.lineTo(size * 0.42, 0.5);
  ctx.lineTo(size * 0.2, 1.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A gull standing on a post: folded wing with feather lines, a grey
 * mantle, white head, orange beak with a red spot, and webbed feet. */
export function standingGull(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Tail fan behind the body.
  ctx.fillStyle = '#d7e3ea';
  ctx.beginPath();
  ctx.moveTo(-13, -3);
  ctx.lineTo(-25, -7);
  ctx.lineTo(-23, -1);
  ctx.lineTo(-25, 3);
  ctx.lineTo(-14, 3);
  ctx.closePath();
  ctx.fill();
  // Body and grey mantle.
  ctx.fillStyle = '#f4f7f9';
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 10, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9cbd6';
  ctx.beginPath();
  ctx.ellipse(-2, -3.5, 12, 6.5, -0.2, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  // Folded wing with two feather seams.
  ctx.strokeStyle = 'rgba(51, 86, 107, 0.45)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-11, -2);
  ctx.quadraticCurveTo(-2, 2, 7, 0);
  ctx.moveTo(-9, 2);
  ctx.quadraticCurveTo(-2, 5, 6, 3.4);
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = '#f4f7f9';
  ctx.beginPath();
  ctx.ellipse(11, -6, 5.5, 6.5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14, -10, 6.2, 0, Math.PI * 2);
  ctx.fill();
  // Beak with the red spot gulls are known for.
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(19.5, -11);
  ctx.lineTo(28, -8.6);
  ctx.lineTo(19.5, -6.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(24.5, -8.8, 1.1, 0, Math.PI * 2);
  ctx.fill();
  // Eye with a pale ring.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(15.5, -11.5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(15.5, -11.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
  // Legs and webbed feet gripping the post.
  ctx.strokeStyle = '#f4a261';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, 9);
  ctx.lineTo(-2, 15);
  ctx.moveTo(4, 9);
  ctx.lineTo(4, 15);
  ctx.stroke();
  ctx.fillStyle = '#f4a261';
  for (const fx of [-2, 4]) {
    ctx.beginPath();
    ctx.moveTo(fx - 3.4, 17.4);
    ctx.lineTo(fx, 15.2);
    ctx.lineTo(fx + 3.4, 17.4);
    ctx.lineTo(fx + 1.4, 17.8);
    ctx.lineTo(fx, 16.8);
    ctx.lineTo(fx - 1.4, 17.8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** A sitting cat: haunches, chest, head with ears and whiskers, a tail
 * curled around its feet, and a collar with a small bell. */
export function cat(ctx, x, y, colour, collarColour) {
  ctx.save();
  ctx.translate(x, y);
  // Tail curling from behind the haunch around to the front paws.
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.quadraticCurveTo(-24, 12, -23, -3);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-22.5, -1);
  ctx.lineTo(-19.5, 0.5);
  ctx.moveTo(-23, 3);
  ctx.lineTo(-20, 4.5);
  ctx.stroke();
  // Haunches and chest.
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 2, 13.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(3, -4, 8, 10, 0.12, 0, Math.PI * 2);
  ctx.fill();
  // Front paws side by side.
  ctx.beginPath();
  ctx.ellipse(1, 11, 3.4, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(7, 11, 3.4, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with triangular ears and pink inner ears.
  ctx.beginPath();
  ctx.moveTo(-5.5, -18);
  ctx.lineTo(-5, -27);
  ctx.lineTo(0.5, -20.5);
  ctx.moveTo(5, -20.5);
  ctx.lineTo(10, -27);
  ctx.lineTo(11, -17.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 143, 171, 0.75)';
  ctx.beginPath();
  ctx.moveTo(-4, -20);
  ctx.lineTo(-3.8, -24.4);
  ctx.lineTo(-0.6, -20.6);
  ctx.moveTo(6.4, -20.6);
  ctx.lineTo(9.4, -24.4);
  ctx.lineTo(9.8, -19.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(2.5, -13, 8.6, 0, Math.PI * 2);
  ctx.fill();
  // Collar with a bell.
  ctx.strokeStyle = collarColour;
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.arc(2.5, -7.5, 7.4, 0.3, Math.PI - 0.3);
  ctx.stroke();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(2.5, -0.5, 2, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, nose, mouth and whiskers.
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(-0.8, -14, 1.35, 0, Math.PI * 2);
  ctx.arc(5.8, -14, 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef476f';
  ctx.beginPath();
  ctx.moveTo(1.4, -11.4);
  ctx.lineTo(3.6, -11.4);
  ctx.lineTo(2.5, -10.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 48, 60, 0.55)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      ctx.moveTo(2.5 + side * 4, -11 + i * 1.3);
      ctx.lineTo(2.5 + side * 11, -12.2 + i * 1.7);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** A sailboat: hull with a waterline stripe, rigged mast, two sails, an
 * optional pennant, and a soft reflection shimmering under the hull. */
export function sailboat(ctx, x, y, scale, sailColour, hullColour, withFlag) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Reflection: a pale, broken mirror of hull and sails on the water.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.translate(0, 26);
  ctx.scale(1, -0.55);
  ctx.fillStyle = sailColour;
  ctx.beginPath();
  ctx.moveTo(3, -58);
  ctx.lineTo(3, -8);
  ctx.lineTo(32, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hullColour;
  ctx.fillRect(-28, -2, 64, 10);
  ctx.restore();
  // Rigging lines from masthead to bow and stern.
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -60);
  ctx.lineTo(36, -2);
  ctx.moveTo(0, -60);
  ctx.lineTo(-28, -2);
  ctx.stroke();
  // Mast and boom.
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -62);
  ctx.moveTo(0, -7);
  ctx.lineTo(35, -7);
  ctx.stroke();
  // Main sail with a curved leech and two seam lines.
  ctx.fillStyle = sailColour;
  ctx.beginPath();
  ctx.moveTo(3, -60);
  ctx.quadraticCurveTo(20, -34, 34, -8);
  ctx.lineTo(3, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(51, 86, 107, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(3, -42);
  ctx.quadraticCurveTo(14, -30, 24, -10);
  ctx.moveTo(3, -24);
  ctx.quadraticCurveTo(10, -18, 17, -9);
  ctx.stroke();
  // Headsail on the forestay.
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.moveTo(-3, -54);
  ctx.quadraticCurveTo(-14, -30, -26, -8);
  ctx.lineTo(-3, -8);
  ctx.closePath();
  ctx.fill();
  if (withFlag) {
    ctx.fillStyle = '#ef476f';
    ctx.beginPath();
    ctx.moveTo(0, -62);
    ctx.quadraticCurveTo(8, -61, 16, -58);
    ctx.quadraticCurveTo(8, -55, 0, -54);
    ctx.closePath();
    ctx.fill();
  }
  // Hull with a lighter gunwale stripe and a darker keel shadow.
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(38, 0);
  ctx.lineTo(29, 13);
  ctx.lineTo(-21, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(-30, 0, 68, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.moveTo(-24, 10);
  ctx.lineTo(31, 10);
  ctx.lineTo(29, 13);
  ctx.lineTo(-21, 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A small rowing boat: planked hull with a rub rail, two bench seats,
 * an oar shipped over the side, and a painter rope at the bow. */
export function rowboat(ctx, x, y, scale, hullColour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Hull with a slight sheer curve.
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(-27, -2);
  ctx.quadraticCurveTo(0, 2.5, 27, -2);
  ctx.lineTo(20, 11);
  ctx.lineTo(-20, 11);
  ctx.closePath();
  ctx.fill();
  // Plank seams following the hull.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-25, 3);
  ctx.quadraticCurveTo(0, 7, 25, 3);
  ctx.moveTo(-22.5, 7.5);
  ctx.quadraticCurveTo(0, 11, 22.5, 7.5);
  ctx.stroke();
  // Rub rail along the gunwale.
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-27, -2);
  ctx.quadraticCurveTo(0, 2.5, 27, -2);
  ctx.stroke();
  // Interior shadow and two bench seats.
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 21, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(-15, -3.4, 10, 3.2);
  ctx.fillRect(4, -3.4, 10, 3.2);
  // Oar: loom across the boat, blade in the water.
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(19, 7);
  ctx.stroke();
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.ellipse(21.5, 8.6, 4.6, 2, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Painter rope coiled at the bow.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(-19, -1.5, 4.4, 1.9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-19, -2.8, 3.2, 1.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** A striped lighthouse: tapered tower, gallery railing, lamp room with
 * glazing bars, a door, and a light beam when the lamp is lit. */
export function lighthouse(ctx, x, y, height, stripes, lampLit) {
  const width = 30;
  const top = y - height;
  // Tower body, slightly tapered, with a shaded eastern edge.
  ctx.fillStyle = '#f7f3ea';
  ctx.beginPath();
  ctx.moveTo(x - width / 2, y);
  ctx.lineTo(x - width * 0.36, top + 16);
  ctx.lineTo(x + width * 0.36, top + 16);
  ctx.lineTo(x + width / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(51, 86, 107, 0.13)';
  ctx.beginPath();
  ctx.moveTo(x + width * 0.18, top + 16);
  ctx.lineTo(x + width * 0.36, top + 16);
  ctx.lineTo(x + width / 2, y);
  ctx.lineTo(x + width * 0.3, y);
  ctx.closePath();
  ctx.fill();
  // Red bands, clipped to the taper by computing each band's half width.
  ctx.fillStyle = '#e63946';
  const bandHeight = (height - 16) / (stripes * 2);
  for (let i = 0; i < stripes; i += 1) {
    const bandY = top + 16 + bandHeight * (i * 2 + 0.5);
    const t = (bandY - top) / height;
    const half = width * (0.36 + 0.14 * t);
    ctx.fillRect(x - half, bandY, half * 2, bandHeight);
  }
  // Door and a small stair window.
  ctx.fillStyle = '#33566b';
  ctx.beginPath();
  ctx.roundRect(x - 4.5, y - 15, 9, 15, 4);
  ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.fillRect(x - 2.5, y - 34, 5, 7);
  // Gallery deck with railing posts.
  ctx.fillStyle = '#33566b';
  ctx.fillRect(x - 14, top + 8, 28, 4);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#33566b';
  ctx.beginPath();
  for (let i = 0; i < 7; i += 1) {
    const px = x - 12 + i * 4;
    ctx.moveTo(px, top + 8);
    ctx.lineTo(px, top + 2);
  }
  ctx.moveTo(x - 13, top + 2);
  ctx.lineTo(x + 13, top + 2);
  ctx.stroke();
  // Lamp room: glowing glass divided by glazing bars, capped by a roof.
  ctx.fillStyle = lampLit ? '#ffe66d' : '#9db4c0';
  ctx.fillRect(x - 8, top - 6, 16, 9);
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(x - 8, top - 6, 16, 9);
  ctx.beginPath();
  ctx.moveTo(x - 2.7, top - 6);
  ctx.lineTo(x - 2.7, top + 3);
  ctx.moveTo(x + 2.7, top - 6);
  ctx.lineTo(x + 2.7, top + 3);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(x - 12, top - 6);
  ctx.lineTo(x, top - 18);
  ctx.lineTo(x + 12, top - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33566b';
  ctx.beginPath();
  ctx.arc(x, top - 19, 2, 0, Math.PI * 2);
  ctx.fill();
  if (lampLit) {
    ctx.fillStyle = 'rgba(255, 230, 109, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x - 8, top - 2);
    ctx.lineTo(x - 88, top - 16);
    ctx.lineTo(x - 88, top + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 230, 109, 0.16)';
    ctx.beginPath();
    ctx.moveTo(x - 8, top - 2);
    ctx.lineTo(x - 88, top - 24);
    ctx.lineTo(x - 88, top + 28);
    ctx.closePath();
    ctx.fill();
  }
}

/** A harbour house: walls with a shaded side, a pitched roof with ridge
 * tiles, a chimney, a door with a step, and a 2x2 grid of windows whose
 * lit ones glow warm. litWindows lists window indexes 0..3, row-major. */
export function house(ctx, x, y, w, h, wall, roof, litWindows) {
  // Walls and a soft shadow strip along the base.
  ctx.fillStyle = wall;
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.07)';
  ctx.fillRect(x + w - 8, y - h, 8, h);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(x, y - 5, w, 5);
  // Roof: two slopes, a ridge cap, and tile ticks along the eaves.
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - h);
  ctx.lineTo(x + w / 2, y - h - 20);
  ctx.lineTo(x + w + 5, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(x - 5, y - h);
  ctx.lineTo(x + w / 2, y - h - 20);
  ctx.lineTo(x + w / 2, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 1; i < 5; i += 1) {
    const tx = x + (w / 5) * i;
    ctx.moveTo(tx, y - h - 2);
    ctx.lineTo(tx - 2, y - h + 3);
  }
  ctx.stroke();
  // Chimney on the right slope.
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(x + w - 16, y - h - 16, 8, 13);
  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(x + w - 17, y - h - 18, 10, 3);
  // Door with a knob, a step, and a tiny wall lamp.
  ctx.fillStyle = '#5b4636';
  ctx.beginPath();
  ctx.roundRect(x + w / 2 - 7, y - 26, 14, 26, 3);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(x + w / 2 + 4, y - 13, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(91, 70, 54, 0.5)';
  ctx.fillRect(x + w / 2 - 10, y - 2, 20, 3);
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath();
  ctx.arc(x + w / 2 + 12, y - 24, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Windows: frames, cross mullions, and a sill under each.
  const cols = 2;
  const rows = 2;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const wx = x + 9 + c * (w - 30);
      const wy = y - h + 12 + r * 26;
      const lit = litWindows.includes(r * cols + c);
      ctx.fillStyle = lit ? '#ffe66d' : '#bfe3f2';
      ctx.fillRect(wx, wy, 13, 16);
      ctx.strokeStyle = 'rgba(51,86,107,0.75)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(wx, wy, 13, 16);
      ctx.beginPath();
      ctx.moveTo(wx + 6.5, wy);
      ctx.lineTo(wx + 6.5, wy + 16);
      ctx.moveTo(wx, wy + 8);
      ctx.lineTo(wx + 13, wy + 8);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(wx - 1.5, wy + 16, 16, 2.4);
    }
  }
}

/** A clock face: rim with a highlight, minute ticks, twelve hour dots,
 * tapered hands with counterweights, and a red centre pin. */
export function clockFace(ctx, x, y, radius, hour, minute) {
  ctx.save();
  ctx.translate(x, y);
  // Outer rim and face.
  ctx.fillStyle = '#33566b';
  ctx.beginPath();
  ctx.arc(0, 0, radius + 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.34, -radius * 0.42, radius * 0.4, radius * 0.22, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // Minute ticks; every fifth is longer and darker.
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    const inner = radius * (major ? 0.76 : 0.84);
    ctx.strokeStyle = major ? '#33566b' : 'rgba(51, 86, 107, 0.45)';
    ctx.lineWidth = major ? 1.9 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * inner, -Math.cos(a) * inner);
    ctx.lineTo(Math.sin(a) * radius * 0.92, -Math.cos(a) * radius * 0.92);
    ctx.stroke();
  }
  // Numerals at 12, 3, 6 and 9.
  ctx.fillStyle = '#22303c';
  ctx.font = `bold ${Math.round(radius * 0.42)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', 0, -radius * 0.6);
  ctx.fillText('3', radius * 0.62, 0);
  ctx.fillText('6', 0, radius * 0.62);
  ctx.fillText('9', -radius * 0.62, 0);
  // Hands: hour shorter and wider, minute longer, both with tails.
  const hourAngle = (((hour % 12) + minute / 60) / 12) * Math.PI * 2;
  const minuteAngle = (minute / 60) * Math.PI * 2;
  function hand(angle, length, width) {
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = '#22303c';
    ctx.beginPath();
    ctx.moveTo(-width / 2, radius * 0.16);
    ctx.lineTo(0, -length);
    ctx.lineTo(width / 2, radius * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  hand(hourAngle, radius * 0.52, radius * 0.17);
  hand(minuteAngle, radius * 0.78, radius * 0.12);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A shop sign board: a painted board with a bevelled edge, corner
 * screws, an inner pinstripe, and centred serif lettering. */
export function signBoard(ctx, x, y, w, h, text, board, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 1.5, -h / 2 + 2, w, h, 5);
  ctx.fill();
  ctx.fillStyle = board;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(-w / 2 + 3, -h / 2 + 2.5, w - 6, 2.4);
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 3.5, -h / 2 + 3.5, w - 7, h - 7, 3.5);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [sx, sy] of [[-w / 2 + 5.5, -h / 2 + 5.5], [w / 2 - 5.5, -h / 2 + 5.5], [-w / 2 + 5.5, h / 2 - 5.5], [w / 2 - 5.5, h / 2 - 5.5]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = ink;
  ctx.font = `bold ${Math.round(h * 0.56)}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

/** A striped café umbrella: eight alternating gores with scalloped
 * edges, rib tips, a finial, and a pole planted in a round base. */
export function umbrella(ctx, x, y, radius, stripeA, stripeB) {
  ctx.save();
  ctx.translate(x, y);
  // Base and pole behind the canopy.
  ctx.fillStyle = '#5b4636';
  ctx.beginPath();
  ctx.ellipse(0, 36, 9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, 35);
  ctx.stroke();
  // Gores: wedge segments whose outer edge scallops between rib tips.
  const gores = 8;
  for (let i = 0; i < gores; i += 1) {
    const a0 = Math.PI + (i / gores) * Math.PI;
    const a1 = Math.PI + ((i + 1) / gores) * Math.PI;
    const mid = (a0 + a1) / 2;
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
    ctx.quadraticCurveTo(
      Math.cos(mid) * radius * 0.88,
      Math.sin(mid) * radius * 0.88,
      Math.cos(a1) * radius,
      Math.sin(a1) * radius,
    );
    ctx.closePath();
    ctx.fill();
  }
  // Ribs and their tips.
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.5)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = 0; i <= gores; i += 1) {
    const a = Math.PI + (i / gores) * Math.PI;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  ctx.stroke();
  ctx.fillStyle = '#5b4636';
  for (let i = 0; i <= gores; i += 1) {
    const a = Math.PI + (i / gores) * Math.PI;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius, Math.sin(a) * radius, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crown cap and finial.
  ctx.fillStyle = stripeA;
  ctx.beginPath();
  ctx.arc(0, -1, 4.5, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -radius - 3, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, -radius - 1);
  ctx.stroke();
  ctx.restore();
}

/** A round café table between two chairs: tabletop with a rim, two
 * cups with steam wisps, a small vase, and chair backs with slats. */
export function cafeTable(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Chairs: seat, legs and a two-slat back on each side.
  for (const side of [-1, 1]) {
    const cx = side * 19;
    ctx.fillStyle = '#33566b';
    ctx.fillRect(cx - 3.5, -3, 7, 15);
    ctx.fillRect(cx - 4.5, -14, 2.2, 12);
    ctx.fillRect(cx + 2.3, -14, 2.2, 12);
    ctx.fillRect(cx - 4.5, -14, 9, 2.6);
    ctx.fillRect(cx - 4.5, -9.5, 9, 2.2);
  }
  // Pedestal and foot.
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.lineTo(0, 15);
  ctx.stroke();
  ctx.fillStyle = '#33566b';
  ctx.beginPath();
  ctx.ellipse(0, 16, 9, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tabletop with rim shading.
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(51, 86, 107, 0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0.8, 19, 5.4, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // Two cups on saucers.
  for (const [cx, colour] of [[-7, '#e63946'], [7, '#2ec4b6']]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, -2.4, 4.6, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(cx - 3, -6.4, 6, 4.4, 1.6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 246, 250, 0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 1, -8);
    ctx.quadraticCurveTo(cx - 2.4, -10.5, cx - 0.6, -13);
    ctx.moveTo(cx + 1.4, -8);
    ctx.quadraticCurveTo(cx + 0.2, -10.5, cx + 1.8, -13);
    ctx.stroke();
  }
  // A tiny vase with one flower between the cups.
  ctx.fillStyle = '#4ea8de';
  ctx.beginPath();
  ctx.moveTo(-1.8, -2.5);
  ctx.lineTo(1.8, -2.5);
  ctx.lineTo(1.2, -7);
  ctx.lineTo(-1.2, -7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f9e44';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(0, -10.5);
  ctx.stroke();
  ctx.fillStyle = '#ef476f';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 2.2, -11.5 + Math.sin(a) * 2.2, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(0, -11.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A pier lantern post: fluted pole on a bolted base, a crossbar finial,
 * and a glazed lantern whose lit pane throws a warm halo. */
export function lanternPost(ctx, x, y, lit) {
  ctx.save();
  ctx.translate(x, y);
  // Base plate with four bolt heads.
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fa6b3';
  for (const dx of [-5.5, 5.5]) {
    ctx.beginPath();
    ctx.arc(dx, -0.6, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pole with a collar ring partway up.
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -44);
  ctx.stroke();
  ctx.fillStyle = '#33566b';
  ctx.fillRect(-3, -24, 6, 3);
  if (lit) {
    const halo = ctx.createRadialGradient(0, -50, 2, 0, -50, 22);
    halo.addColorStop(0, 'rgba(255, 220, 120, 0.5)');
    halo.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -50, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lantern: tapered glass, frame bars, cap and finial ball.
  ctx.fillStyle = lit ? '#ffd60a' : '#8fa6b3';
  ctx.beginPath();
  ctx.moveTo(-5, -44);
  ctx.lineTo(-6.5, -57);
  ctx.lineTo(6.5, -57);
  ctx.lineTo(5, -44);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 246, 200, 0.9)';
    ctx.beginPath();
    ctx.arc(0, -50.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-5, -44);
  ctx.lineTo(-6.5, -57);
  ctx.lineTo(6.5, -57);
  ctx.lineTo(5, -44);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(0, -57);
  ctx.stroke();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.moveTo(-9, -57);
  ctx.lineTo(0, -65);
  ctx.lineTo(9, -57);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -66.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A wooden crate: horizontal planks with grain ticks, corner battens,
 * a diagonal brace, and nail heads where the battens meet. */
export function crate(ctx, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y - size);
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, size, size);
  // Plank seams and a few grain strokes per plank.
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  const planks = 3;
  for (let i = 1; i < planks; i += 1) {
    ctx.moveTo(1, (size / planks) * i);
    ctx.lineTo(size - 1, (size / planks) * i);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.28)';
  ctx.beginPath();
  for (let i = 0; i < planks; i += 1) {
    const py = (size / planks) * i + size / (planks * 2);
    ctx.moveTo(size * 0.14, py);
    ctx.quadraticCurveTo(size * 0.4, py - 1.4, size * 0.62, py);
    ctx.moveTo(size * 0.3, py + 2.2);
    ctx.quadraticCurveTo(size * 0.55, py + 1, size * 0.84, py + 2.2);
  }
  ctx.stroke();
  // Diagonal brace under the frame battens.
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.65)';
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.beginPath();
  ctx.moveTo(2, size - 2);
  ctx.lineTo(size - 2, 2);
  ctx.stroke();
  // Frame battens on all four edges.
  ctx.fillStyle = 'rgba(91, 70, 54, 0.32)';
  const batten = Math.max(3, size * 0.13);
  ctx.fillRect(0, 0, size, batten);
  ctx.fillRect(0, size - batten, size, batten);
  ctx.fillRect(0, 0, batten, size);
  ctx.fillRect(size - batten, 0, batten, size);
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(0.9, 0.9, size - 1.8, size - 1.8);
  // Nail heads at the batten corners.
  ctx.fillStyle = '#4a3828';
  const inset = batten / 2;
  for (const [nx, ny] of [[inset, inset], [size - inset, inset], [inset, size - inset], [size - inset, size - inset]]) {
    ctx.beginPath();
    ctx.arc(nx, ny, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A barrel: bulged staves with grain lines, three iron hoops with
 * rivets, and a lid ellipse catching the light. */
export function barrel(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Staved body, widest at the middle hoop.
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.moveTo(-10, -29);
  ctx.quadraticCurveTo(-13.5, -15, -10.5, -1);
  ctx.lineTo(10.5, -1);
  ctx.quadraticCurveTo(13.5, -15, 10, -29);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath();
  ctx.moveTo(-9, -29);
  ctx.quadraticCurveTo(-12, -15, -9.5, -1);
  ctx.lineTo(-5.5, -1);
  ctx.quadraticCurveTo(-7.5, -15, -5, -29);
  ctx.closePath();
  ctx.fill();
  // Stave seams.
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (const sx of [-6, -2, 2, 6]) {
    ctx.moveTo(sx * 0.82, -28.5);
    ctx.quadraticCurveTo(sx * 1.18, -15, sx * 0.88, -1.5);
  }
  ctx.stroke();
  // Hoops with rivets.
  for (const hy of [-25, -15, -5]) {
    const half = hy === -15 ? 13 : 11.4;
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(-half, hy - 1.8, half * 2, 3.6);
    ctx.fillStyle = '#8fa6b3';
    for (const rx of [-half + 2.5, 0, half - 2.5]) {
      ctx.beginPath();
      ctx.arc(rx, hy, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lid.
  ctx.fillStyle = '#c08d5a';
  ctx.beginPath();
  ctx.ellipse(0, -29, 10.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(91, 70, 54, 0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, -29, 10.5, 2.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-7, -29.8);
  ctx.lineTo(7, -28.2);
  ctx.stroke();
  ctx.restore();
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

/** Bunting on a sagging string: stitched triangle flags in rotation,
 * each with a lighter inner triangle. skipIndex omits one flag. */
export function bunting(ctx, x0, y0, x1, y1, colours, skipIndex) {
  const sag = 16;
  const controlX = (x0 + x1) / 2;
  const controlY = Math.max(y0, y1) + sag;
  function pointAt(t) {
    return [
      (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * controlX + t * t * x1,
      (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * controlY + t * t * y1,
    ];
  }
  ctx.strokeStyle = 'rgba(51, 86, 107, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(controlX, controlY, x1, y1);
  ctx.stroke();
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / count;
    const [px, py] = pointAt(t);
    const [nextX, nextY] = pointAt(Math.min(1, t + 0.03));
    const tilt = Math.atan2(nextY - py, nextX - px) * 0.35;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(tilt);
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(-6.5, 0);
    ctx.lineTo(6.5, 0);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(-3.6, 1.6);
    ctx.lineTo(3.6, 1.6);
    ctx.lineTo(0, 8.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** A paper lantern: ribbed ellipsoid with a warm core glow, top and
 * bottom caps, and a beaded tassel. Unlit lanterns stay matte. */
export function paperLantern(ctx, x, y, radius, colour, lit) {
  ctx.save();
  ctx.translate(x, y);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius * 2.1);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.4)');
    glow.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body with a brighter heart where the candle sits.
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius, radius * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const core = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.75);
    core.addColorStop(0, 'rgba(255, 246, 200, 0.85)');
    core.addColorStop(1, 'rgba(255, 246, 200, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.75, radius * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Vertical ribs following the ellipsoid's curve.
  ctx.strokeStyle = 'rgba(120, 40, 30, 0.4)';
  ctx.lineWidth = 1.3;
  for (const f of [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1.4, radius * Math.abs(f)), radius * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Two horizontal seam rings.
  ctx.strokeStyle = 'rgba(120, 40, 30, 0.3)';
  for (const f of [-0.42, 0.42]) {
    ctx.beginPath();
    ctx.ellipse(0, radius * f, radius * 0.9, radius * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Caps and tassel.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-5, -radius * 0.82 - 4.5, 10, 5);
  ctx.fillRect(-5, radius * 0.82 - 0.5, 10, 5);
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, radius * 0.82 + 4);
  ctx.lineTo(0, radius * 0.82 + 11);
  ctx.stroke();
  ctx.fillStyle = '#e8b84b';
  for (const dx of [-3, 0, 3]) {
    ctx.beginPath();
    ctx.arc(dx, radius * 0.82 + 13, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A string of festoon bulbs on a sagging catenary-ish curve. Each bulb
 * hangs from a short drop with a socket; lit bulbs get a halo and a
 * bright filament dot. darkIndex leaves one bulb cold and grey. */
export function stringLights(ctx, x0, y0, x1, y1, darkIndex) {
  const sag = 22;
  const controlY = Math.max(y0, y1) + sag;
  function pointAt(t) {
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * controlY + t * t * y1;
    return [px, py];
  }
  ctx.strokeStyle = 'rgba(20, 26, 48, 0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, controlY, x1, y1);
  ctx.stroke();
  const count = 11;
  for (let i = 0; i < count; i += 1) {
    const [px, py] = pointAt((i + 0.5) / count);
    const bulbY = py + 7;
    // Drop cord and socket.
    ctx.strokeStyle = 'rgba(20, 26, 48, 0.9)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, bulbY - 3);
    ctx.stroke();
    ctx.fillStyle = '#2c3464';
    ctx.fillRect(px - 2, bulbY - 4.5, 4, 3.5);
    if (i === darkIndex) {
      ctx.fillStyle = '#5a6480';
      ctx.beginPath();
      ctx.arc(px, bulbY + 1, 3.4, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    const halo = ctx.createRadialGradient(px, bulbY + 1, 1, px, bulbY + 1, 10);
    halo.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    halo.addColorStop(1, 'rgba(255, 205, 100, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, bulbY + 1, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(px, bulbY + 1, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(px - 0.8, bulbY, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A crate of round fruit: shaded spheres with a leaf and stem each,
 * stacked in a pyramid. count is how many fruits show (up to six). */
export function fruitPile(ctx, x, y, colour, count) {
  crate(ctx, x - 24, y + 16, 48, '#a9713f');
  const spots = [
    [-14, 0], [0, -2], [14, 0], [-7, -10], [7, -10], [0, -18],
  ];
  for (let i = 0; i < Math.min(count, spots.length); i += 1) {
    const fx = x + spots[i][0];
    const fy = y + spots[i][1];
    // Sphere shading: lit upper-left, darker lower-right.
    const shade = ctx.createRadialGradient(fx - 3, fy - 3.5, 1.5, fx, fy, 8.5);
    shade.addColorStop(0, '#ffffff');
    shade.addColorStop(0.25, colour);
    shade.addColorStop(1, colour);
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(fx, fy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    ctx.beginPath();
    ctx.arc(fx, fy, 8, 0.5, Math.PI * 0.95);
    ctx.lineTo(fx, fy);
    ctx.closePath();
    ctx.fill();
    // Stem and leaf.
    ctx.strokeStyle = '#5b4636';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 7.4);
    ctx.quadraticCurveTo(fx + 1, fy - 9.4, fx + 2.4, fy - 10.4);
    ctx.stroke();
    ctx.fillStyle = '#2f9e44';
    ctx.beginPath();
    ctx.ellipse(fx + 4.4, fy - 9.6, 3.2, 1.7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Specular dot.
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(fx - 2.8, fy - 3, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Rising steam over a hot pot: three curling wisps that sway and thin
 * as they climb, plus a soft cloud where they gather. phase animates. */
export function steam(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const baseX = -10 + i * 10;
    const sway = Math.sin(phase * Math.PI * 2 + i * 2.1) * 4.5;
    const drift = Math.cos(phase * Math.PI * 2 + i * 1.3) * 2.5;
    // Two passes: a wide faint stroke under a narrower brighter one.
    for (const [width, alpha] of [[5.5, 0.22], [2.8, 0.8]]) {
      ctx.strokeStyle = `rgba(240, 246, 250, ${alpha})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(baseX, 0);
      ctx.bezierCurveTo(
        baseX - 5 + sway, -11,
        baseX + 5 - sway, -21,
        baseX + sway * 0.6 + drift, -33,
      );
      ctx.stroke();
    }
  }
  // Gathering cloud at the top of the wisps.
  const puff = 0.75 + 0.25 * Math.sin(phase * Math.PI * 2);
  ctx.fillStyle = 'rgba(240, 246, 250, 0.3)';
  ctx.beginPath();
  ctx.ellipse(2, -37, 13 * puff, 5 * puff, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-6, -34, 8 * puff, 3.6 * puff, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A standing figure with arms, shoes and an optional hat. The fisher on
 * the pier and the market shoppers share this build; hatColour null
 * leaves the head bare, and the shirt colour is the caller's choice. */
export function person(ctx, x, y, scale, shirt, hatColour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Legs and shoes first, so the shirt overlaps their tops.
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -12);
  ctx.lineTo(-4.5, -1);
  ctx.moveTo(3, -12);
  ctx.lineTo(4.5, -1);
  ctx.stroke();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.ellipse(-5.5, -0.5, 3.4, 1.6, 0, 0, Math.PI * 2);
  ctx.ellipse(5.5, -0.5, 3.4, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Torso with a collar notch.
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-6.5, -29, 13, 18, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(-2.5, -29);
  ctx.lineTo(0, -25.5);
  ctx.lineTo(2.5, -29);
  ctx.closePath();
  ctx.fill();
  // Arms hanging at a slight angle, hands as skin dots.
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(-9.5, -15);
  ctx.moveTo(6, -26);
  ctx.lineTo(9.5, -15);
  ctx.stroke();
  ctx.fillStyle = '#f2c094';
  ctx.beginPath();
  ctx.arc(-9.5, -14, 1.9, 0, Math.PI * 2);
  ctx.arc(9.5, -14, 1.9, 0, Math.PI * 2);
  ctx.fill();
  // Head, ears, and a simple two-eye face.
  ctx.beginPath();
  ctx.arc(0, -35, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(-2, -35.5, 0.85, 0, Math.PI * 2);
  ctx.arc(2, -35.5, 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b07d4f';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -33.4, 2.2, 0.3, Math.PI - 0.3);
  ctx.stroke();
  if (hatColour) {
    ctx.fillStyle = hatColour;
    ctx.beginPath();
    ctx.arc(0, -37.5, 6.6, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -37.5, 9.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(-6.6, -38.6, 13.2, 2);
  } else {
    ctx.fillStyle = '#5b4636';
    ctx.beginPath();
    ctx.arc(0, -37.8, 5.6, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
  }
  ctx.restore();
}

/** A bicycle at rest: spoked wheels with hubs, a diamond frame, curved
 * handlebars, a saddle, mudguards, and a front basket with two flowers. */
export function bicycle(ctx, x, y, colour) {
  const wheelY = y - 9;
  const rearX = x - 16;
  const frontX = x + 16;
  // Wheels: tyre, rim, six spokes each, and a hub dot.
  for (const wx of [rearX, frontX]) {
    ctx.strokeStyle = '#22303c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(wx, wheelY, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(143, 166, 179, 0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2 + 0.3;
      ctx.moveTo(wx, wheelY);
      ctx.lineTo(wx + Math.cos(angle) * 8.4, wheelY + Math.sin(angle) * 8.4);
    }
    ctx.stroke();
    ctx.fillStyle = '#22303c';
    ctx.beginPath();
    ctx.arc(wx, wheelY, 1.7, 0, Math.PI * 2);
    ctx.fill();
    // Mudguard arc over the top of each wheel.
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wheelY, 10.6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // Diamond frame: down tube, top tube, seat tube, chain stays, fork.
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rearX, wheelY);
  ctx.lineTo(x - 3, y - 23);
  ctx.lineTo(x + 12, y - 22);
  ctx.lineTo(frontX, wheelY);
  ctx.moveTo(x - 3, y - 23);
  ctx.lineTo(x + 1, wheelY);
  ctx.lineTo(frontX, wheelY);
  ctx.moveTo(x + 1, wheelY);
  ctx.lineTo(rearX, wheelY);
  ctx.stroke();
  // Chainring and crank at the bottom bracket.
  ctx.fillStyle = '#8fa6b3';
  ctx.beginPath();
  ctx.arc(x + 1, wheelY, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 1, wheelY);
  ctx.lineTo(x + 4.5, wheelY + 3.5);
  ctx.stroke();
  // Seat post, saddle, stem and swept handlebars with grips.
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 23);
  ctx.lineTo(x - 4, y - 27);
  ctx.moveTo(x + 12, y - 22);
  ctx.lineTo(x + 11, y - 27);
  ctx.stroke();
  ctx.fillStyle = '#5b4636';
  ctx.beginPath();
  ctx.ellipse(x - 4.5, y - 28, 5, 1.9, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22303c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x + 11, y - 27);
  ctx.quadraticCurveTo(x + 15, y - 29, x + 17, y - 26);
  ctx.stroke();
  // Basket on the handlebars with two flowers poking out.
  ctx.fillStyle = '#8a5a3b';
  ctx.beginPath();
  ctx.moveTo(x + 13, y - 26);
  ctx.lineTo(x + 24, y - 26);
  ctx.lineTo(x + 22.5, y - 18);
  ctx.lineTo(x + 14.5, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 13.6, y - 22);
  ctx.lineTo(x + 23.4, y - 22);
  ctx.stroke();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(x + 16.5, y - 27.5, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(x + 20.5, y - 27.5, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f9e44';
  ctx.beginPath();
  ctx.arc(x + 18.5, y - 26, 2, 0, Math.PI * 2);
  ctx.fill();
}
