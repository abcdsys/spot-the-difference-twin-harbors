// Transient picture-space effects: find bursts, miss ripples, score labels.
//
// main.js calls the spawn functions when something happens, then calls
// drawEffects(ctx, dt) once per frame after the scene is painted. Each
// effect ages by dt seconds and removes itself when its life runs out,
// so effectsActive() is the only bookkeeping the caller ever needs.

const SPARK_COLOURS = ['#ffd60a', '#2ec4b6', '#ff8c69', '#ffffff', '#8ce99a', '#74c0fc'];
const GRAVITY = 340; // picture units per second squared
const MAX_SPARKS = 240;

let sparks = [];
let ripples = [];
let labels = [];

/** A celebratory spray of sparks plus one expanding ring at (x, y). */
export function burstAt(x, y, strength = 1) {
  const count = Math.round(16 * strength);
  for (let i = 0; i < count && sparks.length < MAX_SPARKS; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130 * strength;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 46,
      age: 0,
      life: 0.45 + Math.random() * 0.45,
      size: 2 + Math.random() * 3.2,
      colour: SPARK_COLOURS[i % SPARK_COLOURS.length],
    });
  }
  ripples.push({ x, y, age: 0, life: 0.42, reach: 30 * strength, colour: '#ffd60a' });
}

/** A quiet pink ring where a guess missed. */
export function missRippleAt(x, y) {
  ripples.push({ x, y, age: 0, life: 0.5, reach: 22, colour: '#ef476f' });
}

/** Floating text (score popups, combo callouts) that rises and fades. */
export function floatLabel(x, y, text, colour = '#ffd60a') {
  labels.push({ x, y, text, colour, age: 0, life: 1.15 });
}

/** Drop every live effect — used when a fresh round starts. */
export function clearEffects() {
  sparks = [];
  ripples = [];
  labels = [];
}

/** True while anything is still animating. */
export function effectsActive() {
  return sparks.length > 0 || ripples.length > 0 || labels.length > 0;
}

function ageAll(list, dt) {
  for (const item of list) item.age += dt;
  return list.filter((item) => item.age < item.life);
}

function drawSparks(ctx) {
  for (const spark of sparks) {
    const fade = 1 - spark.age / spark.life;
    ctx.globalAlpha = fade;
    ctx.fillStyle = spark.colour;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size * (0.5 + fade * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRipples(ctx) {
  for (const ripple of ripples) {
    const t = ripple.age / ripple.life;
    const eased = 1 - (1 - t) * (1 - t);
    ctx.globalAlpha = (1 - t) * 0.85;
    ctx.strokeStyle = ripple.colour;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, 4 + ripple.reach * eased, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawLabels(ctx) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 15px system-ui, -apple-system, "Segoe UI", sans-serif';
  for (const label of labels) {
    const t = label.age / label.life;
    const pop = t < 0.18 ? 0.7 + (t / 0.18) * 0.3 : 1;
    ctx.globalAlpha = t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35;
    ctx.save();
    ctx.translate(label.x, label.y - 30 * t);
    ctx.scale(pop, pop);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(20, 24, 40, 0.75)';
    ctx.strokeText(label.text, 0, 0);
    ctx.fillStyle = label.colour;
    ctx.fillText(label.text, 0, 0);
    ctx.restore();
  }
}

/** Advance every effect by dt seconds and paint what is still alive. */
export function drawEffects(ctx, dt) {
  if (!effectsActive()) return;
  sparks = ageAll(sparks, dt);
  ripples = ageAll(ripples, dt);
  labels = ageAll(labels, dt);
  for (const spark of sparks) {
    spark.vy += GRAVITY * dt;
    spark.vx *= 1 - 1.6 * dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
  }
  ctx.save();
  drawRipples(ctx);
  drawSparks(ctx);
  drawLabels(ctx);
  ctx.restore();
}
