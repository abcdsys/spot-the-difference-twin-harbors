// Celebration effects for Twin Harbors: particle bursts when a difference
// is found, expanding ripples on a miss, and floating score labels that
// drift up and fade. Pure canvas, no assets; main.js owns the frame loop
// and hands each effect the 2d context of the picture being drawn.

const BURST_COLOURS = ['#ffd60a', '#ef476f', '#2ec4b6', '#ffffff', '#ff8c69'];
const GRAVITY = 340;
const MAX_PARTICLES = 240;

let particles = [];
let ripples = [];
let labels = [];

/** One spark of a found-burst: a small rotated rectangle with drag. */
function makeSpark(x, y, angle, speed) {
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 60,
    size: 3 + Math.random() * 4.5,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 14,
    life: 0,
    span: 0.55 + Math.random() * 0.5,
    colour: BURST_COLOURS[Math.floor(Math.random() * BURST_COLOURS.length)],
  };
}

/** Burst of sparks from a found difference, ringed by a quick shockwave. */
export function burstAt(x, y, strength = 1) {
  const count = Math.round(22 * strength);
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.35;
    const speed = 70 + Math.random() * 190 * strength;
    particles.push(makeSpark(x, y, angle, speed));
  }
  if (particles.length > MAX_PARTICLES) {
    particles.splice(0, particles.length - MAX_PARTICLES);
  }
  ripples.push({ x, y, life: 0, span: 0.5, colour: 'rgba(46, 196, 182, 0.85)', width: 3.4 });
}

/** A muted grey ripple where a guess missed, so the eye can move on. */
export function missRippleAt(x, y) {
  ripples.push({ x, y, life: 0, span: 0.42, colour: 'rgba(255, 255, 255, 0.75)', width: 2.4 });
  ripples.push({ x, y, life: -0.08, span: 0.42, colour: 'rgba(239, 71, 111, 0.55)', width: 2 });
}

/** A rising "+100" style label that eases out as it climbs. */
export function floatLabel(x, y, text, colour = '#ffd60a') {
  labels.push({ x, y, text, colour, life: 0, span: 1.05 });
}

/** Drop every live effect; used when a new round starts. */
export function clearEffects() {
  particles = [];
  ripples = [];
  labels = [];
}

/** Whether anything is still animating (lets the frame loop skip work). */
export function effectsActive() {
  return particles.length > 0 || ripples.length > 0 || labels.length > 0;
}

function stepParticles(ctx, dt) {
  particles = particles.filter((spark) => spark.life < spark.span);
  for (const spark of particles) {
    spark.life += dt;
    spark.vy += GRAVITY * dt;
    spark.vx *= 1 - 1.6 * dt;
    spark.vy *= 1 - 0.7 * dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.rotation += spark.spin * dt;
    const fade = 1 - spark.life / spark.span;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    ctx.translate(spark.x, spark.y);
    ctx.rotate(spark.rotation);
    ctx.fillStyle = spark.colour;
    ctx.fillRect(-spark.size / 2, -spark.size / 4, spark.size, spark.size / 2);
    ctx.restore();
  }
}

function stepRipples(ctx, dt) {
  ripples = ripples.filter((ripple) => ripple.life < ripple.span);
  for (const ripple of ripples) {
    ripple.life += dt;
    if (ripple.life < 0) continue;
    const t = ripple.life / ripple.span;
    const radius = 6 + t * 46;
    ctx.save();
    ctx.globalAlpha = (1 - t) * 0.9;
    ctx.strokeStyle = ripple.colour;
    ctx.lineWidth = ripple.width * (1 - t * 0.5);
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function stepLabels(ctx, dt) {
  labels = labels.filter((label) => label.life < label.span);
  for (const label of labels) {
    label.life += dt;
    const t = label.life / label.span;
    const rise = easeOutCubic(t) * 44;
    const pop = 1 + 0.35 * Math.sin(Math.min(1, t * 3) * Math.PI * 0.5) * (1 - t);
    ctx.save();
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.translate(label.x, label.y - rise);
    ctx.scale(pop, pop);
    ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(13, 43, 51, 0.75)';
    ctx.strokeText(label.text, 0, 0);
    ctx.fillStyle = label.colour;
    ctx.fillText(label.text, 0, 0);
    ctx.restore();
  }
}

/** Advance and draw every effect on one picture for this frame. */
export function drawEffects(ctx, dt) {
  if (!effectsActive()) return;
  stepRipples(ctx, dt);
  stepParticles(ctx, dt);
  stepLabels(ctx, dt);
}
