// Shared palette plus tiny deterministic drawing helpers used by every scene painter.
export const INK = '#26324a';
export const PAPER = '#fff6e3';
export const GOLD = '#ffc94d';
export const GOLD_DARK = '#c9861b';
export const RED = '#e4572e';
export const TEAL = '#1b998b';
export const NAVY = '#14213d';

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// A paper lantern: glowing body, cap, ribs and a tassel.
export function drawLantern(ctx, x, y, r, body, glow = true) {
  if (glow) {
    const halo = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
    halo.addColorStop(0, 'rgba(255,201,77,0.42)');
    halo.addColorStop(1, 'rgba(255,201,77,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = 'rgba(38,50,74,0.35)';
  ctx.lineWidth = 1.2;
  for (const t of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * Math.sqrt(1 - t * t) * 0.98), r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRound(ctx, x - r * 0.42, y - r * 0.98, r * 0.84, r * 0.24, 2, '#8a5a2b');
  fillRound(ctx, x - r * 0.42, y + r * 0.76, r * 0.84, r * 0.22, 2, '#8a5a2b');
  line(ctx, x, y + r * 0.98, x, y + r * 1.45, GOLD_DARK, 2);
  circle(ctx, x, y + r * 1.5, r * 0.13, GOLD);
}

// A lit or dark window with a cross frame.
export function drawWindow(ctx, x, y, w, h, lit, frame = 'rgba(38,50,74,0.55)') {
  fillRound(ctx, x, y, w, h, 2, lit ? '#ffd97a' : '#39506e');
  ctx.strokeStyle = frame;
  ctx.lineWidth = 1.4;
  roundedRect(ctx, x, y, w, h, 2);
  ctx.stroke();
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 1);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 1);
  if (lit) {
    ctx.fillStyle = 'rgba(255,240,190,0.5)';
    ctx.fillRect(x + 1.5, y + 1.5, w - 3, h * 0.36);
  }
}

// Deterministic paper grain + soft vignette over a finished panel.
export function paperGrain(ctx, ox, oy, w, h, seed, alpha = 0.05) {
  const rnd = seededRandom(seed);
  ctx.fillStyle = `rgba(90,64,32,${alpha})`;
  for (let i = 0; i < 420; i++) {
    ctx.fillRect(ox + rnd() * w, oy + rnd() * h, 1.6, 1.6);
  }
  const v = ctx.createRadialGradient(ox + w / 2, oy + h / 2, h * 0.34, ox + w / 2, oy + h / 2, h * 0.86);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,16,40,0.20)');
  ctx.fillStyle = v;
  ctx.fillRect(ox, oy, w, h);
}

export function drawBird(ctx, x, y, s, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, s * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - s * 0.55, y, s * 0.55, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.55, y, s * 0.55, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

export function drawCloud(ctx, x, y, s, color) {
  ellipse(ctx, x, y, s * 1.5, s * 0.52, color);
  ellipse(ctx, x - s * 0.8, y + s * 0.14, s * 0.9, s * 0.4, color);
  ellipse(ctx, x + s * 0.85, y + s * 0.12, s, s * 0.42, color);
  ellipse(ctx, x + s * 0.1, y - s * 0.34, s * 0.85, s * 0.5, color);
}

export function drawFlag(ctx, x, y, w, h, color, wave = 4) {
  line(ctx, x, y - 4, x, y + h + 16, '#5b4632', 3);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w * 0.55, y - wave, x + w, y + h * 0.18);
  ctx.quadraticCurveTo(x + w * 0.55, y + h * 0.62, x, y + h);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, y - 6, 3.4, GOLD);
}
