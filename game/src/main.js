// main.js — Twin Postcards: The Lantern Atlas (v2)
// A spot-the-difference game across four painted postcards. Gallery title
// screen, magnifier lens, combo meter, atlas progress strip, celebration
// stamps, synthesized WebAudio. No assets, no network.
import { SCENES, PW, PH, rng } from './paint.js';

const W = 1280, H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const PANEL_Y = 122;
const PANELS = [{ x: 34, y: PANEL_Y }, { x: 674, y: PANEL_Y }];
const FRAME = 10;

// ------------------------------------------------------------ persistent state
const store = {
  get stars() { try { return JSON.parse(localStorage.getItem('atlas-stars') || '[0,0,0,0]'); } catch { return [0, 0, 0, 0]; } },
  set stars(v) { try { localStorage.setItem('atlas-stars', JSON.stringify(v)); } catch {} },
  get best() { try { return +localStorage.getItem('atlas-best') || 0; } catch { return 0; } },
  set best(v) { try { localStorage.setItem('atlas-best', String(v)); } catch {} },
};

// ------------------------------------------------------------ game state
const G = {
  mode: 'gallery',           // gallery | play | complete | timeup
  scene: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  timeLeft: 0,
  hints: 3,
  hintAt: -1, hintUntil: 0,
  message: '',
  messageUntil: 0,
  particles: [],
  floaters: [],
  wrongMarks: [],
  shake: 0,
  lens: false,
  mouse: { x: -99, y: -99, panel: -1 },
  cursor: { panel: 0, x: PW / 2, y: PH / 2, active: false },
  muted: false,
  completeAt: 0,
  starsEarned: 0,
  hoverCard: -1,
  t: 0,
};

// offscreen renders of both postcards (repainted when scene/time bucket changes)
const offA = document.createElement('canvas'); offA.width = PW; offA.height = PH;
const offB = document.createElement('canvas'); offB.width = PW; offB.height = PH;
let offKey = '';
function renderOffscreens() {
  const key = G.scene + ':' + Math.floor(G.t * 12);
  if (key === offKey) return;
  offKey = key;
  const sc = SCENES[G.scene];
  for (const [off, v] of [[offA, 0], [offB, 1]]) {
    const c = off.getContext('2d');
    c.clearRect(0, 0, PW, PH);
    c.save();
    c.beginPath(); c.roundRect(0, 0, PW, PH, 14); c.clip();
    sc.paint(c, v, G.t);
    c.restore();
  }
}

// ------------------------------------------------------------ audio (synth)
let AC = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(freq, dur = 0.18, type = 'sine', vol = 0.16, when = 0, slide = 0) {
  if (G.muted) return;
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + when;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ac.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
const sfx = {
  find(streak) {
    const base = 523 * Math.pow(1.0595, Math.min(streak, 12));
    tone(base, 0.22, 'sine', 0.18); tone(base * 1.5, 0.3, 'sine', 0.12, 0.07);
    tone(base * 2, 0.34, 'triangle', 0.08, 0.14);
  },
  wrong() { tone(160, 0.22, 'sawtooth', 0.07, 0, -70); },
  hint() { tone(880, 0.4, 'sine', 0.1); tone(1174, 0.5, 'sine', 0.08, 0.12); },
  click() { tone(660, 0.07, 'triangle', 0.08); },
  stamp() { tone(196, 0.16, 'sine', 0.3, 0, -60); tone(392, 0.4, 'triangle', 0.16, 0.1); },
  fanfare() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.15, i * 0.13)); },
  tick() { tone(1046, 0.05, 'square', 0.04); },
};

// ------------------------------------------------------------ flow
function startScene(i, keepScore = false) {
  G.scene = i;
  G.mode = 'play';
  G.found = new Set();
  G.streak = 0;
  G.hints = 3;
  G.hintAt = -1;
  G.timeLeft = SCENES[i].time;
  G.particles = []; G.floaters = []; G.wrongMarks = [];
  if (!keepScore) G.score = 0;
  G.message = `Find ${SCENES[i].diffs.length} differences`;
  G.messageUntil = G.t + 3;
  offKey = '';
}
function completeScene() {
  G.mode = 'complete';
  G.completeAt = G.t;
  const frac = G.timeLeft / SCENES[G.scene].time;
  G.starsEarned = frac > 0.45 ? 3 : frac > 0.2 ? 2 : 1;
  const bonus = Math.round(G.timeLeft) * 5;
  G.score += bonus;
  const stars = store.stars;
  stars[G.scene] = Math.max(stars[G.scene] || 0, G.starsEarned);
  store.stars = stars;
  if (G.score > store.best) store.best = G.score;
  sfx.stamp(); sfx.fanfare();
  burst(W / 2, 300, 130, 1.6);
  G.floaters.push({ x: W / 2, y: 470, text: `time bonus +${bonus}`, col: '#ffd97a', born: G.t, big: true });
}
function burst(x, y, n = 42, power = 1) {
  const cols = ['#f2b13c', '#e86a4a', '#2ee8c8', '#e86a8a', '#fdf3e0', '#8ab8ff'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = (60 + Math.random() * 260) * power;
    G.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90 * power,
      life: 0, ttl: 0.8 + Math.random() * 0.9, size: 3 + Math.random() * 6,
      col: cols[i % cols.length], rot: Math.random() * 7, vr: (Math.random() - 0.5) * 12,
      shape: i % 3,
    });
  }
}
function guess(panel, lx, ly) {
  if (G.mode !== 'play') return;
  const sc = SCENES[G.scene];
  let best = -1, bestD = 1e9;
  sc.diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const dist = Math.hypot(d.x - lx, d.y - ly);
    if (dist < d.r && dist < bestD) { bestD = dist; best = i; }
  });
  const px = PANELS[panel].x + lx, py = PANELS[panel].y + ly;
  if (best >= 0) {
    G.found.add(best);
    G.streak++;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    const pts = 100 + (G.streak - 1) * 25;
    G.score += pts;
    if (G.hintAt === best) G.hintAt = -1;
    G.message = `Found: ${sc.diffs[best].label}`;
    G.messageUntil = G.t + 3.2;
    burst(px, py, 46);
    burst(PANELS[1 - panel].x + sc.diffs[best].x, PANELS[1 - panel].y + sc.diffs[best].y, 26, 0.7);
    G.floaters.push({
      x: px, y: py - 44,
      text: G.streak >= 3 ? `+${pts}  COMBO ×${G.streak}` : `+${pts}`,
      col: G.streak >= 3 ? '#ffb13c' : '#fdf3e0', born: G.t, big: G.streak >= 3,
    });
    sfx.find(G.streak);
    if (G.found.size === sc.diffs.length) completeScene();
  } else {
    G.streak = 0;
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.shake = 0.35;
    G.wrongMarks.push({ panel, x: lx, y: ly, born: G.t });
    G.floaters.push({ x: px, y: py - 34, text: '−5s', col: '#ff7a6e', born: G.t, big: false });
    G.message = 'Not a difference — the clock steals 5 seconds';
    G.messageUntil = G.t + 2.2;
    sfx.wrong();
  }
}
function useHint() {
  if (G.mode !== 'play' || G.hints <= 0) return;
  const sc = SCENES[G.scene];
  const left = sc.diffs.map((d, i) => i).filter((i) => !G.found.has(i));
  if (!left.length) return;
  G.hints--;
  G.score = Math.max(0, G.score - 75);
  G.hintAt = left[Math.floor(Math.random() * left.length)];
  G.hintUntil = G.t + 3.4;
  G.message = 'The hint lantern glows near a secret… (−75)';
  G.messageUntil = G.t + 2.6;
  sfx.hint();
}

// ------------------------------------------------------------ drawing helpers
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, font, col, align = 'center') {
  ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function star(x, y, r, col, filled = true) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) { ctx.fillStyle = col; ctx.fill(); }
  else { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); }
}
function deskBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#16203c'); g.addColorStop(0.6, '#101a30'); g.addColorStop(1, '#0b1224');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(4242);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = `rgba(255,244,214,${0.10 + r() * 0.4})`;
    ctx.beginPath(); ctx.arc(r() * W, r() * H, r() * 1.4 + 0.4, 0, 7); ctx.fill();
  }
  for (const [x, y, rad, col] of [[90, 40, 420, 'rgba(255,176,84,0.16)'], [1210, 700, 460, 'rgba(70,130,220,0.13)']]) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }
}
function drawPostcard(panel) {
  const p = PANELS[panel];
  const shakeX = G.shake > 0 ? Math.sin(G.t * 70) * 5 * G.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  rr(p.x - FRAME + 4, p.y - FRAME + 8, PW + FRAME * 2, PH + FRAME * 2 + 30, 18);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  rr(p.x - FRAME, p.y - FRAME, PW + FRAME * 2, PH + FRAME * 2 + 30, 18);
  const pg = ctx.createLinearGradient(0, p.y - FRAME, 0, p.y + PH + 40);
  pg.addColorStop(0, '#fdf6e3'); pg.addColorStop(1, '#f0dfba');
  ctx.fillStyle = pg; ctx.fill();
  ctx.save();
  ctx.translate(p.x - FRAME + 34, p.y - FRAME + 2); ctx.rotate(-0.6);
  ctx.fillStyle = panel === 0 ? 'rgba(232,106,74,0.75)' : 'rgba(46,168,154,0.75)';
  ctx.fillRect(-34, -9, 68, 18);
  ctx.restore();
  ctx.save();
  ctx.translate(p.x + PW + FRAME - 34, p.y - FRAME + 2); ctx.rotate(0.6);
  ctx.fillStyle = panel === 0 ? 'rgba(46,168,154,0.75)' : 'rgba(232,106,74,0.75)';
  ctx.fillRect(-34, -9, 68, 18);
  ctx.restore();
  ctx.drawImage(panel === 0 ? offA : offB, p.x, p.y);
  const sc = SCENES[G.scene];
  for (const i of G.found) {
    const d = sc.diffs[i];
    const x = p.x + d.x, y = p.y + d.y;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, 7);
    ctx.strokeStyle = 'rgba(90,50,10,0.55)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 30, 0, 7);
    ctx.strokeStyle = '#f2b13c'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 22, y - 22, 12, 0, 7);
    ctx.fillStyle = '#f2b13c'; ctx.fill();
    ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 16, y - 22); ctx.lineTo(x + 21, y - 17); ctx.lineTo(x + 29, y - 28); ctx.stroke();
  }
  if (G.hintAt >= 0 && G.t < G.hintUntil) {
    const d = sc.diffs[G.hintAt];
    const pulse = 52 + Math.sin(G.t * 6) * 10;
    const hg = ctx.createRadialGradient(p.x + d.x, p.y + d.y, 4, p.x + d.x, p.y + d.y, pulse + 30);
    hg.addColorStop(0, 'rgba(255,220,120,0.0)');
    hg.addColorStop(0.75, 'rgba(255,200,80,0.30)');
    hg.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, pulse + 30, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, pulse, 0, 7);
    ctx.strokeStyle = 'rgba(255,214,110,0.9)'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const m of G.wrongMarks) {
    if (m.panel !== panel) continue;
    const age = G.t - m.born;
    if (age > 0.9) continue;
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const x = p.x + m.x, y = p.y + m.y, s = 15;
    ctx.beginPath();
    ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  text(`Postcard ${panel === 0 ? 'A' : 'B'} — ${sc.name}`, p.x + PW / 2, p.y + PH + 15,
    'italic 17px Georgia, serif', '#6e5638');
  ctx.save();
  ctx.translate(p.x + PW - 26, p.y + PH + 14); ctx.rotate(0.08);
  ctx.fillStyle = panel === 0 ? '#2ea89a' : '#e86a4a';
  ctx.fillRect(-20, -13, 40, 26);
  ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
  ctx.strokeRect(-20, -13, 40, 26); ctx.setLineDash([]);
  star(0, 0, 8, '#fdf6e3');
  ctx.restore();
  ctx.restore();
}
function drawLens() {
  if (!G.lens || G.mouse.panel < 0 || G.mode !== 'play') return;
  const p = PANELS[G.mouse.panel];
  const lx = G.mouse.x - p.x, ly = G.mouse.y - p.y;
  const R = 96, ZOOM = 2.1;
  ctx.save();
  ctx.beginPath(); ctx.arc(G.mouse.x, G.mouse.y, R, 0, 7); ctx.clip();
  ctx.fillStyle = '#101a30'; ctx.fillRect(G.mouse.x - R, G.mouse.y - R, R * 2, R * 2);
  ctx.drawImage(G.mouse.panel === 0 ? offA : offB,
    lx - R / ZOOM, ly - R / ZOOM, (R * 2) / ZOOM, (R * 2) / ZOOM,
    G.mouse.x - R, G.mouse.y - R, R * 2, R * 2);
  const sc = SCENES[G.scene];
  for (const i of G.found) {
    const d = sc.diffs[i];
    ctx.beginPath();
    ctx.arc(G.mouse.x + (d.x - lx) * ZOOM, G.mouse.y + (d.y - ly) * ZOOM, 30 * ZOOM, 0, 7);
    ctx.strokeStyle = '#f2b13c'; ctx.lineWidth = 5; ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(G.mouse.x - R, G.mouse.y - R, G.mouse.x + R, G.mouse.y + R);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(G.mouse.x - R, G.mouse.y - R, R * 2, R * 2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(G.mouse.x, G.mouse.y, R, 0, 7);
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(G.mouse.x, G.mouse.y, R + 5, 0, 7);
  ctx.strokeStyle = '#7a5a20'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(G.mouse.x + R * 0.72, G.mouse.y + R * 0.72);
  ctx.lineTo(G.mouse.x + R * 1.18, G.mouse.y + R * 1.18); ctx.stroke();
  ctx.strokeStyle = '#a8743f'; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(G.mouse.x + R * 0.72, G.mouse.y + R * 0.72);
  ctx.lineTo(G.mouse.x + R * 1.14, G.mouse.y + R * 1.14); ctx.stroke();
  text('×2.1', G.mouse.x, G.mouse.y + R - 18, 'bold 15px Georgia, serif', 'rgba(253,246,227,0.9)');
}

// ------------------------------------------------------------ HUD
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function drawHUD() {
  const sc = SCENES[G.scene];
  const left = sc.diffs.length - G.found.size;
  // title block
  text('TWIN POSTCARDS', 34, 34, 'bold 33px Georgia, serif', '#fdf3e0', 'left');
  text('the lantern atlas · spot every difference', 36, 64, 'italic 16px Georgia, serif', '#f2c98a', 'left');
  // atlas progress strip: 4 stops on a dotted route
  const ax0 = 448, ax1 = 714, ay = 46;
  ctx.strokeStyle = 'rgba(242,201,138,0.55)'; ctx.lineWidth = 2.4; ctx.setLineDash([2, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax0, ay);
  ctx.quadraticCurveTo((ax0 + ax1) / 2, ay - 26, ax1, ay); ctx.stroke();
  ctx.setLineDash([]);
  const stars = store.stars;
  SCENES.forEach((s, i) => {
    const x = ax0 + (ax1 - ax0) * (i / 3);
    const y = ay - Math.sin((i / 3) * Math.PI) * 13;
    const active = i === G.scene;
    ctx.beginPath(); ctx.arc(x, y, active ? 17 : 13, 0, 7);
    ctx.fillStyle = active ? '#f2b13c' : (stars[i] ? '#2ea89a' : '#26355a'); ctx.fill();
    ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(253,243,224,0.5)'; ctx.lineWidth = 2.4; ctx.stroke();
    text(String(i + 1), x, y + 1, `bold ${active ? 17 : 14}px Georgia, serif`, active ? '#4a2c08' : '#fdf3e0');
    for (let k = 0; k < 3; k++)
      star(x - 14 + k * 14, y + 26, 6, '#f2b13c', (stars[i] || 0) > k);
  });
  text(`SCENE ${G.scene + 1} OF 4 · ${sc.name.toUpperCase()}`, 581, 96,
    'bold 16px Georgia, serif', '#cfe0f4');
  // timer
  const frac = Math.max(0, G.timeLeft / sc.time);
  text('TIME', 806, 24, 'bold 13px Georgia, serif', '#9fb4d8');
  text(fmtTime(G.timeLeft), 806, 56, 'bold 40px Georgia, serif',
    G.timeLeft < 20 && G.mode === 'play' ? '#ff7a6e' : '#fdf3e0');
  rr(762, 82, 88, 9, 5); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  rr(762, 82, 88 * frac, 9, 5);
  ctx.fillStyle = frac > 0.4 ? '#2ee8c8' : frac > 0.18 ? '#f2b13c' : '#ff5a4a'; ctx.fill();
  // N LEFT badge
  rr(862, 14, 168, 80, 16);
  const bg = ctx.createLinearGradient(0, 14, 0, 94);
  bg.addColorStop(0, '#ffd97a'); bg.addColorStop(1, '#f2a83c');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = 3; ctx.stroke();
  text(`${left} LEFT`, 946, 46, 'bold 42px Georgia, serif', '#4a2c08');
  text(`of ${sc.diffs.length} differences`, 946, 76, 'italic 15px Georgia, serif', '#6e4a10');
  // score + hint + lens buttons
  text('SCORE', 1196, 22, 'bold 13px Georgia, serif', '#9fb4d8');
  text(String(G.score), 1196, 48, 'bold 32px Georgia, serif', '#fdf3e0');
  drawButton(1052, 66, 92, 34, `✦ HINT ×${G.hints}`, G.hints > 0 ? '#1f8a80' : '#3a4a6a');
  drawButton(1154, 66, 92, 34, G.lens ? '◉ LENS ON' : '◎ LENS (Z)', G.lens ? '#c9852e' : '#3a5a8e');
  // combo meter is drawn after the postcards (see drawCombo) so it is never clipped
  // bottom bar: found pips + message + controls
  const by = 662;
  text(`${G.found.size} of ${sc.diffs.length} found`, 34, by - 14, 'bold 18px Georgia, serif', '#fdf3e0', 'left');
  sc.diffs.forEach((d, i) => {
    const x = 44 + i * 27;
    ctx.beginPath(); ctx.arc(x, by + 16, 11, 0, 7);
    ctx.fillStyle = G.found.has(i) ? '#f2b13c' : 'rgba(255,255,255,0.14)'; ctx.fill();
    if (G.found.has(i)) {
      ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 5, by + 16); ctx.lineTo(x - 1, by + 20); ctx.lineTo(x + 6, by + 11); ctx.stroke();
    }
  });
  if (G.t < G.messageUntil)
    text(G.message, 688, by + 2, 'italic 21px Georgia, serif', '#ffe9a8');
  text('Click either postcard · Z lens · H hint · R restart · 1–4 scenes · G gallery · M mute',
    1246, by + 16, '14px Georgia, serif', '#8fa4c8', 'right');
  if (G.bestStreak >= 3)
    text(`best streak ×${G.bestStreak}`, 1246, by - 14, 'italic 15px Georgia, serif', '#f2c98a', 'right');
}
function drawButton(x, y, w, h, label, col) {
  rr(x, y, w, h, 10);
  ctx.fillStyle = col; ctx.fill();
  ctx.strokeStyle = 'rgba(253,243,224,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 'bold 15px Georgia, serif', '#fdf6e3');
  return { x, y, w, h };
}
const buttons = { hint: { x: 1052, y: 66, w: 92, h: 34 }, lens: { x: 1154, y: 66, w: 92, h: 34 } };

// ------------------------------------------------------------ gallery
const CARD = { w: 284, h: 356, y: 238, gap: 22 };
function cardX(i) { return (W - (CARD.w * 4 + CARD.gap * 3)) / 2 + i * (CARD.w + CARD.gap); }
const miniCache = {};
function miniScene(i) {
  if (miniCache[i]) return miniCache[i];
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const g = c.getContext('2d');
  g.beginPath(); g.roundRect(0, 0, PW, PH, 14); g.clip();
  SCENES[i].paint(g, 0, 2.2);
  miniCache[i] = c;
  return c;
}
function drawGallery() {
  text('TWIN POSTCARDS', W / 2, 86, 'bold 64px Georgia, serif', '#fdf3e0');
  text('— the lantern atlas —', W / 2, 132, 'italic 26px Georgia, serif', '#f2c98a');
  text('Four painted postcards, each hiding a twin that almost matches. Spot every difference before the clock runs out.',
    W / 2, 172, '18px Georgia, serif', '#cfe0f4');
  const stars = store.stars;
  const totalStars = stars.reduce((a, b) => a + (b || 0), 0);
  SCENES.forEach((sc, i) => {
    const x = cardX(i), hover = G.hoverCard === i;
    const y = CARD.y - (hover ? 10 : 0);
    ctx.save();
    ctx.translate(x + CARD.w / 2, y + CARD.h / 2);
    ctx.rotate((i - 1.5) * 0.012);
    ctx.translate(-CARD.w / 2, -CARD.h / 2);
    rr(4, 8, CARD.w, CARD.h, 16); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
    rr(0, 0, CARD.w, CARD.h, 16);
    const pg = ctx.createLinearGradient(0, 0, 0, CARD.h);
    pg.addColorStop(0, '#fdf6e3'); pg.addColorStop(1, '#eedcae');
    ctx.fillStyle = pg; ctx.fill();
    if (hover) { ctx.strokeStyle = '#f2b13c'; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.drawImage(miniScene(i), 12, 12, CARD.w - 24, (CARD.w - 24) * PH / PW);
    // diff-count badge
    ctx.beginPath(); ctx.arc(CARD.w - 34, 40, 27, 0, 7);
    ctx.fillStyle = '#c93a5e'; ctx.fill();
    ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 3; ctx.stroke();
    text(String(sc.diffs.length), CARD.w - 34, 34, 'bold 24px Georgia, serif', '#fdf6e3');
    text('diffs', CARD.w - 34, 54, '11px Georgia, serif', '#ffe9a8');
    text(sc.name, CARD.w / 2, 262, 'bold 21px Georgia, serif', '#4a3421');
    text(sc.sub, CARD.w / 2, 286, 'italic 15px Georgia, serif', '#8a6a44');
    for (let k = 0; k < 3; k++)
      star(CARD.w / 2 - 30 + k * 30, 316, 12, '#e8a13c', (stars[i] || 0) > k);
    text(hover ? '▶  PLAY' : `${fmtTime(sc.time)} on the clock`, CARD.w / 2, 342,
      'bold 15px Georgia, serif', hover ? '#1f8a80' : '#8a6a44');
    ctx.restore();
  });
  text(`★ ${totalStars} / 12 atlas stars    ·    best score ${store.best}    ·    click a postcard to play · Z magnifier · H hint`,
    W / 2, 652, '17px Georgia, serif', '#9fb4d8');
  text('Wrong clicks cost 5 seconds. Streaks build combos. Finish fast to earn three stars.',
    W / 2, 684, 'italic 16px Georgia, serif', '#7288ae');
}

// ------------------------------------------------------------ overlays
function drawComplete() {
  ctx.fillStyle = 'rgba(8,12,28,0.55)'; ctx.fillRect(0, 0, W, H);
  const age = G.t - G.completeAt;
  const scale = Math.min(1, age * 3.2);
  const ease = 1 - Math.pow(1 - scale, 3);
  ctx.save();
  ctx.translate(W / 2, 330); ctx.rotate(-0.045); ctx.scale(ease, ease);
  rr(-300, -150, 600, 300, 22);
  const pg = ctx.createLinearGradient(0, -150, 0, 150);
  pg.addColorStop(0, '#fdf6e3'); pg.addColorStop(1, '#f0dfba');
  ctx.fillStyle = pg; ctx.fill();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 4; ctx.stroke();
  // rubber stamp
  ctx.save(); ctx.translate(208, -38); ctx.rotate(0.22);
  ctx.strokeStyle = 'rgba(201,58,94,0.85)'; ctx.lineWidth = 4;
  rr(-86, -30, 172, 60, 10); ctx.stroke();
  text('COMPLETE!', 0, 1, 'bold 30px Georgia, serif', 'rgba(201,58,94,0.9)');
  ctx.restore();
  text('POSTCARD COMPLETE', 0, -102, 'bold 40px Georgia, serif', '#4a3421');
  text(`${SCENES[G.scene].name} — every difference found`, -62, -62, 'italic 19px Georgia, serif', '#8a6a44');
  for (let k = 0; k < 3; k++) {
    const pop = Math.max(0, Math.min(1, (age - 0.35 - k * 0.28) * 4));
    star(-72 + k * 72, -6, 34 * (0.4 + 0.6 * pop), '#e8a13c', pop > 0.5 && k < G.starsEarned);
  }
  text(`score ${G.score}   ·   ${fmtTime(G.timeLeft)} to spare   ·   best streak ×${G.bestStreak}`,
    0, 52, 'bold 20px Georgia, serif', '#4a3421');
  const last = G.scene === SCENES.length - 1;
  text(last ? 'The atlas is complete — press G for the gallery, R to replay'
            : `Press ENTER for ${SCENES[G.scene + 1].name}  ·  G gallery  ·  R replay`,
    0, 96, '17px Georgia, serif', '#1f8a80');
  ctx.restore();
}
function drawTimeUp() {
  ctx.fillStyle = 'rgba(8,12,28,0.6)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 290, 220, 580, 250, 22);
  ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 4; ctx.stroke();
  text('THE CLOCK WON', W / 2, 292, 'bold 42px Georgia, serif', '#4a3421');
  const left = SCENES[G.scene].diffs.length - G.found.size;
  text(`${left} difference${left === 1 ? '' : 's'} still hiding in ${SCENES[G.scene].name}.`,
    W / 2, 340, 'italic 19px Georgia, serif', '#8a6a44');
  text(`score ${G.score}`, W / 2, 384, 'bold 22px Georgia, serif', '#4a3421');
  text('Press R to try again  ·  G for the gallery', W / 2, 428, '17px Georgia, serif', '#1f8a80');
}
function drawParticles(dt) {
  for (const p of G.particles) {
    p.life += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 340 * dt; p.vx *= 0.985; p.rot += p.vr * dt;
  }
  G.particles = G.particles.filter((p) => p.life < p.ttl);
  for (const p of G.particles) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
    ctx.fillStyle = p.col;
    if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    else if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, 7); ctx.fill(); }
    else star(0, 0, p.size * 0.62, p.col);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function drawFloaters() {
  for (const f of G.floaters) {
    const age = G.t - f.born;
    if (age > 1.5) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.5);
    const y = f.y - age * 46;
    ctx.font = f.big ? 'bold 27px Georgia, serif' : 'bold 20px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,16,40,0.75)';
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
  G.floaters = G.floaters.filter((f) => G.t - f.born < 1.5);
}
function drawCombo() {
  if (G.streak < 2 || G.mode !== 'play') return;
  const pulse = 1 + Math.sin(G.t * 9) * 0.045;
  ctx.save();
  ctx.translate(946, 108); ctx.scale(pulse, pulse);
  rr(-110, -17, 220, 34, 17);
  const g = ctx.createLinearGradient(0, -17, 0, 17);
  g.addColorStop(0, '#e86a2e'); g.addColorStop(1, '#c93a2e');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.4; ctx.stroke();
  text(`🔥 COMBO ×${G.streak}  +${100 + G.streak * 25} next`, 0, 1,
    'bold 17px Georgia, serif', '#fff3d0');
  ctx.restore();
}
function drawCursor() {
  if (!G.cursor.active || G.mode !== 'play') return;
  const p = PANELS[G.cursor.panel];
  const x = p.x + G.cursor.x, y = p.y + G.cursor.y;
  ctx.strokeStyle = '#fdf3e0'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y); ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
  ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9); ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#f2b13c';
  ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
}

// ------------------------------------------------------------ input
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * W / rect.width,
    y: (e.clientY - rect.top) * H / rect.height,
  };
}
function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PW && y >= p.y && y <= p.y + PH) return i;
  }
  return -1;
}
canvas.addEventListener('pointermove', (e) => {
  const { x, y } = toGame(e);
  G.mouse = { x, y, panel: panelAt(x, y) };
  G.cursor.active = false;
  if (G.mode === 'gallery') {
    G.hoverCard = -1;
    SCENES.forEach((s, i) => {
      if (x >= cardX(i) && x <= cardX(i) + CARD.w && y >= CARD.y - 12 && y <= CARD.y + CARD.h)
        G.hoverCard = i;
    });
  }
});
canvas.addEventListener('pointerdown', (e) => {
  audio();
  const { x, y } = toGame(e);
  if (G.mode === 'gallery') {
    SCENES.forEach((s, i) => {
      if (x >= cardX(i) && x <= cardX(i) + CARD.w && y >= CARD.y - 12 && y <= CARD.y + CARD.h) {
        sfx.click(); startScene(i);
      }
    });
    return;
  }
  if (G.mode === 'complete') {
    if (G.scene < SCENES.length - 1) startScene(G.scene + 1, true);
    else G.mode = 'gallery';
    return;
  }
  if (G.mode === 'timeup') { startScene(G.scene); return; }
  for (const [name, b] of Object.entries(buttons)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (name === 'hint') useHint();
      else { G.lens = !G.lens; sfx.click(); }
      return;
    }
  }
  const panel = panelAt(x, y);
  if (panel >= 0) guess(panel, x - PANELS[panel].x, y - PANELS[panel].y);
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  audio();
  if (k === 'm') { G.muted = !G.muted; return; }
  if (k === 'g') { G.mode = 'gallery'; return; }
  if (G.mode === 'gallery') {
    if (['1', '2', '3', '4'].includes(k)) startScene(+k - 1);
    if (k === 'enter') startScene(0);
    return;
  }
  if (k === 'r') { startScene(G.scene); return; }
  if (['1', '2', '3', '4'].includes(k)) { startScene(+k - 1); return; }
  if (G.mode === 'complete' && k === 'enter') {
    if (G.scene < SCENES.length - 1) startScene(G.scene + 1, true); else G.mode = 'gallery';
    return;
  }
  if (G.mode !== 'play') return;
  if (k === 'h') useHint();
  else if (k === 'z' || k === 'l') G.lens = !G.lens;
  else if (k === 'tab') { e.preventDefault(); G.cursor.panel = 1 - G.cursor.panel; G.cursor.active = true; }
  else if (k.startsWith('arrow')) {
    G.cursor.active = true;
    const step = e.shiftKey ? 42 : 16;
    if (k === 'arrowleft') G.cursor.x -= step;
    if (k === 'arrowright') G.cursor.x += step;
    if (k === 'arrowup') G.cursor.y -= step;
    if (k === 'arrowdown') G.cursor.y += step;
    G.cursor.x = Math.max(8, Math.min(PW - 8, G.cursor.x));
    G.cursor.y = Math.max(8, Math.min(PH - 8, G.cursor.y));
  } else if (k === 'enter' || k === ' ') {
    if (G.cursor.active) guess(G.cursor.panel, G.cursor.x, G.cursor.y);
  }
});

// ------------------------------------------------------------ shot presets
function applyShot() {
  if (!SHOT) return;
  G.muted = true;
  const seedFound = (n) => { for (let i = 0; i < n; i++) G.found.add(i); };
  if (SHOT === 'cover') {
    G.mode = 'gallery';
    try { localStorage.setItem('atlas-stars', '[3,2,1,0]'); localStorage.setItem('atlas-best', '2840'); } catch {}
    G.hoverCard = 3;
  } else if (SHOT === 'harbor') {
    startScene(0); seedFound(4); G.score = 640; G.streak = 3; G.bestStreak = 3;
    G.timeLeft = 107; G.message = 'Found: the tower clock tells another time'; G.messageUntil = 1e9;
  } else if (SHOT === 'market') {
    startScene(1); seedFound(5); G.score = 1580; G.streak = 4; G.bestStreak = 4;
    G.timeLeft = 141; G.message = 'Found: the parasol lost its golden dots'; G.messageUntil = 1e9;
  } else if (SHOT === 'night') {
    startScene(2); seedFound(6); G.score = 2210; G.streak = 5; G.bestStreak = 5;
    G.timeLeft = 128; G.message = 'Found: the comet streaked away'; G.messageUntil = 1e9;
    G.hintAt = 11; G.hintUntil = 1e9;
  } else if (SHOT === 'festival') {
    startScene(3); seedFound(7); G.score = 3120; G.streak = 6; G.bestStreak = 6;
    G.timeLeft = 164; G.message = 'Found: the big firework changed colour'; G.messageUntil = 1e9;
    G.lens = true;
    G.mouse = { x: PANELS[1].x + 418, y: PANELS[1].y + 328, panel: 1 };
    G.floaters.push({ x: PANELS[0].x + 440, y: PANELS[0].y + 66, text: '+225  COMBO ×6', col: '#ffb13c', born: 1.7, big: true });
  } else if (SHOT === 'finale') {
    startScene(3); seedFound(SCENES[3].diffs.length);
    G.score = 4280; G.bestStreak = 9; G.timeLeft = 96;
    G.mode = 'complete'; G.completeAt = -2; G.starsEarned = 3;
    try { localStorage.setItem('atlas-stars', '[3,3,2,3]'); } catch {}
    // frozen confetti rain for the still
    const r = rng(777);
    const cols = ['#f2b13c', '#e86a4a', '#2ee8c8', '#e86a8a', '#fdf3e0', '#8ab8ff'];
    for (let i = 0; i < 170; i++) {
      G.particles.push({
        x: r() * W, y: r() * 560, vx: 0, vy: 0, life: 0, ttl: 99,
        size: 4 + r() * 7, col: cols[i % cols.length], rot: r() * 7, vr: 0, shape: i % 3,
      });
    }
  }
  G.t = 2.2;
}

// ------------------------------------------------------------ main loop
let last = performance.now();
let lastTickSecond = -1;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) G.t += dt;
  if (G.mode === 'play' && !SHOT) {
    G.timeLeft -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec <= 10 && sec !== lastTickSecond && sec > 0) { lastTickSecond = sec; sfx.tick(); }
    if (G.timeLeft <= 0) { G.timeLeft = 0; G.mode = 'timeup'; sfx.wrong(); }
  }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
  deskBackground();
  if (G.mode === 'gallery') {
    drawGallery();
  } else {
    renderOffscreens();
    drawHUD();
    drawPostcard(0);
    drawPostcard(1);
    drawCombo();
    drawCursor();
    drawLens();
    if (G.mode === 'complete') drawComplete();
    if (G.mode === 'timeup') drawTimeUp();
  }
  drawParticles(SHOT ? 0 : dt);
  drawFloaters();
  requestAnimationFrame(frame);
}
applyShot();
requestAnimationFrame(frame);
