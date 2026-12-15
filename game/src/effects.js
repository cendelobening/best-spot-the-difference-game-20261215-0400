// Markers, paper-confetti bursts, wrong-click crosses and the hint halo.
import { GOLD, GOLD_DARK, RED, circle, line } from './palette.js';
import { PANEL, panelOrigin } from './config.js';

const CONFETTI_COLORS = ['#ffc94d', '#e4572e', '#1b998b', '#f28bb4', '#fff3da'];

export function spawnConfettiBurst(particles, panelIndex, x, y, count = 26) {
  const origin = panelOrigin(panelIndex);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 5) * 0.13;
    const speed = 46 + (i % 7) * 17;
    particles.push({
      x: origin.x + x,
      y: origin.y + y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 52,
      size: 3 + (i % 4),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      life: 0.95,
      spin: (i % 9) - 4,
      angle,
    });
  }
}

export function updateParticles(particles, dt) {
  for (const p of particles) {
    p.life -= dt;
    p.vy += 210 * dt;
    p.vx *= 1 - 1.6 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
  }
  return particles.filter((p) => p.life > 0);
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = Math.min(1, p.life * 1.8);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// The satisfying gold ring stamped on both postcards for every find.
export function drawFoundMarker(ctx, cx, cy, radius, phase, fresh) {
  const pulse = fresh ? 1 + Math.sin(phase * 6) * 0.05 : 1 + Math.sin(phase * 2.2) * 0.02;
  const r = radius * pulse;
  ctx.strokeStyle = 'rgba(60,36,8,0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy + 2, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,220,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
  ctx.stroke();
  // Check badge at the ring's shoulder.
  const bx = cx + r * 0.72;
  const by = cy - r * 0.72;
  circle(ctx, bx, by, 11, GOLD);
  ctx.strokeStyle = GOLD_DARK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, bx - 5, by, bx - 1.4, by + 4, '#5e3c08', 3);
  line(ctx, bx - 1.4, by + 4, bx + 5.6, by - 4.4, '#5e3c08', 3);
}

export function drawWrongCross(ctx, cx, cy, age) {
  const alpha = Math.max(0, 1 - age / 0.85);
  const s = 15 + age * 10;
  ctx.strokeStyle = `rgba(228,64,42,${alpha})`;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - s, cy - s);
  ctx.lineTo(cx + s, cy + s);
  ctx.moveTo(cx + s, cy - s);
  ctx.lineTo(cx - s, cy + s);
  ctx.stroke();
}

// A soft, wide halo: it says "somewhere in here", never exactly where.
export function drawHintHalo(ctx, cx, cy, phase) {
  const r = 74 + Math.sin(phase * 3.4) * 9;
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
  glow.addColorStop(0, 'rgba(255,201,77,0.34)');
  glow.addColorStop(0.72, 'rgba(255,201,77,0.13)');
  glow.addColorStop(1, 'rgba(255,201,77,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,201,77,0.85)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -phase * 26;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawCrosshair(ctx, cx, cy, phase) {
  const r = 21 + Math.sin(phase * 4) * 2;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = RED;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    line(ctx, cx + dx * (r + 3), cy + dy * (r + 3), cx + dx * (r + 13), cy + dy * (r + 13), RED, 3);
  }
  circle(ctx, cx, cy, 2.8, RED);
}

// A mirrored hover ring on both cards, so eyes can compare the same spot.
export function drawHoverRing(ctx, cx, cy) {
  ctx.strokeStyle = 'rgba(20,24,48,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, cx, cy, 2.2, 'rgba(255,255,255,0.92)');
}

export function clampToPanel(x, y) {
  return {
    x: Math.max(14, Math.min(PANEL.width - 14, x)),
    y: Math.max(14, Math.min(PANEL.height - 14, y)),
  };
}
