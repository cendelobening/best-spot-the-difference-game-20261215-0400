// Twin Postcards of Lantern Harbor — game state, rules and the render loop.
// Two near-identical postcards, three scenes, one draining clock.
import { VIEW, PANEL, SCENE_META, SCORE, panelOrigin } from './config.js';
import { differencesFor, hitTestDifference } from './differences.js';
import { paintHarborDawn } from './scene-harbor.js';
import { paintLanternMarket } from './scene-market.js';
import { paintObservatoryNight } from './scene-observatory.js';
import { drawBackdrop, drawPostcardFrame, drawHeader, drawFooter, drawEndCard } from './hud.js';
import {
  spawnConfettiBurst, updateParticles, drawParticles, drawFoundMarker,
  drawWrongCross, drawHintHalo, drawCrosshair, drawHoverRing, clampToPanel,
} from './effects.js';
import { attachInput } from './input.js';
import { readShotPreset } from './shots.js';
import {
  setMuted, isMuted, playFindChime, playWrongThud, playHintShimmer,
  playTickWarning, playSceneFanfare, playTimeUp,
} from './audio.js';

const PAINTERS = [paintHarborDawn, paintLanternMarket, paintObservatoryNight];
const SAVE_KEY = 'twin-postcards-lantern-harbor';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const shot = readShotPreset(window.location.search);

const state = {
  sceneIndex: 0,
  phase: 'play',
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  streak: 0,
  timeLeft: SCENE_META[0].seconds,
  hintCooldown: 0,
  hintDiff: null,
  hintUntil: 0,
  particles: [],
  crosses: [],
  crosshair: { panel: 0, x: PANEL.width / 2, y: PANEL.height / 2, visible: false },
  shakeUntil: 0,
  message: 'Two postcards, one harbor — find what changed.',
  praise: false,
  unlocked: 0,
  bestScore: 0,
  timeBonus: 0,
  shotMode: Boolean(shot),
  lastTickSecond: -1,
  lastFindAt: -Infinity,
  hover: { panel: -1, x: 0, y: 0 },
};

function sceneKey() {
  return SCENE_META[state.sceneIndex].key;
}

function totalDifferences() {
  return differencesFor(sceneKey()).length;
}

function loadProgress() {
  if (state.shotMode) return;
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) || 'null');
    if (saved) {
      state.unlocked = Math.min(2, saved.unlocked || 0);
      state.bestScore = saved.bestScore || 0;
    }
  } catch {
    state.unlocked = 0;
  }
}

function saveProgress() {
  if (state.shotMode) return;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({
      unlocked: state.unlocked,
      bestScore: Math.max(state.bestScore, state.score),
    }));
  } catch {
    // Private mode: the game simply forgets between visits.
  }
}

function startScene(index, keepScore) {
  state.sceneIndex = index;
  state.phase = 'play';
  state.found = new Set();
  state.foundAt = new Map();
  state.streak = 0;
  state.timeLeft = SCENE_META[index].seconds;
  state.hintCooldown = 0;
  state.hintDiff = null;
  state.particles = [];
  state.crosses = [];
  state.timeBonus = 0;
  state.praise = false;
  if (!keepScore) state.score = 0;
  state.message = `${SCENE_META[index].title} — ${totalDifferences()} differences are hiding.`;
}

function applyShotPreset() {
  if (!shot) return;
  startScene(shot.scene, false);
  const diffs = differencesFor(sceneKey());
  for (let i = 0; i < shot.foundCount; i++) {
    state.found.add(diffs[i].id);
    state.foundAt.set(diffs[i].id, 0);
  }
  state.timeLeft = shot.secondsLeft;
  state.score = shot.score;
  state.streak = shot.streak;
  state.message = shot.message;
  state.praise = Boolean(shot.praise);
  state.unlocked = 2;
}

function finishScene(won) {
  if (won) {
    state.timeBonus = Math.floor(state.timeLeft) * SCORE.timeBonusPerSecond;
    state.score += state.timeBonus;
    state.phase = state.sceneIndex === 2 ? 'finale' : 'won';
    state.unlocked = Math.min(2, Math.max(state.unlocked, state.sceneIndex + 1));
    playSceneFanfare();
  } else {
    state.phase = 'lost';
    playTimeUp();
  }
  saveProgress();
}

function guess(panelIndex, x, y) {
  if (state.phase !== 'play') return;
  const diff = hitTestDifference(sceneKey(), x, y, state.found);
  const now = performance.now() / 1000;
  if (diff) {
    state.found.add(diff.id);
    state.foundAt.set(diff.id, now);
    state.streak += 1;
    const swift = now - state.lastFindAt <= 6 ? 15 : 0;
    state.lastFindAt = now;
    const gained = SCORE.findBase + (state.streak - 1) * SCORE.streakStep + swift;
    state.score += gained;
    state.message = `Found: ${diff.label}  (+${gained}${swift ? ', swift bonus!' : ''})`;
    state.praise = false;
    if (state.hintDiff && state.hintDiff.id === diff.id) state.hintDiff = null;
    spawnConfettiBurst(state.particles, 0, diff.x, diff.y);
    spawnConfettiBurst(state.particles, 1, diff.x, diff.y);
    playFindChime(state.streak);
    if (state.found.size >= totalDifferences()) finishScene(true);
  } else {
    state.streak = 0;
    state.score = Math.max(0, state.score - SCORE.wrongPenalty);
    state.timeLeft = Math.max(0, state.timeLeft - SCORE.wrongSeconds);
    state.shakeUntil = now + 0.32;
    const origin = panelOrigin(panelIndex);
    state.crosses.push({ x: origin.x + x, y: origin.y + y, born: now });
    const nearest = Math.min(...differencesFor(sceneKey())
      .filter((d) => !state.found.has(d.id))
      .map((d) => Math.hypot(x - d.x, y - d.y)));
    state.message = nearest <= 95
      ? `Warmer… something nearby changed. −${SCORE.wrongSeconds}s`
      : `Nothing changed there — −${SCORE.wrongSeconds}s. Keep looking.`;
    state.praise = false;
    playWrongThud();
    if (state.timeLeft <= 0) finishScene(false);
  }
}

function useHint() {
  if (state.phase !== 'play' || state.hintCooldown > 0) return;
  const remaining = differencesFor(sceneKey()).filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  state.hintDiff = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintUntil = performance.now() / 1000 + 2.6;
  state.hintCooldown = SCORE.hintCooldownSeconds;
  state.score = Math.max(0, state.score - SCORE.hintCost);
  state.message = `A lantern glows somewhere near a secret… (−${SCORE.hintCost})`;
  playHintShimmer();
}

function advance() {
  if (state.phase === 'won') startScene(state.sceneIndex + 1, true);
  else if (state.phase === 'finale') startScene(0, false);
  else if (state.phase === 'lost') startScene(state.sceneIndex, true);
}

function goToScene(index) {
  if (index === state.sceneIndex && state.phase === 'play') return;
  if (index > state.unlocked && !state.shotMode) {
    state.message = 'Finish the earlier postcard to unlock that scene.';
    return;
  }
  startScene(index, index !== 0);
}

function update(dt, now) {
  state.particles = updateParticles(state.particles, dt);
  state.crosses = state.crosses.filter((c) => now - c.born < 0.9);
  if (state.hintDiff && now > state.hintUntil) state.hintDiff = null;
  if (state.phase !== 'play' || state.shotMode) return;
  state.timeLeft -= dt;
  state.hintCooldown = Math.max(0, state.hintCooldown - dt);
  const whole = Math.ceil(state.timeLeft);
  if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
    state.lastTickSecond = whole;
    playTickWarning();
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    finishScene(false);
  }
}

function render(now) {
  const phase = state.shotMode ? 1.35 : now;
  ctx.save();
  if (now < state.shakeUntil && !state.shotMode) {
    const t = (state.shakeUntil - now) / 0.32;
    ctx.translate(Math.sin(now * 90) * 7 * t, Math.cos(now * 110) * 4 * t);
  }
  drawBackdrop(ctx);
  const meta = SCENE_META[state.sceneIndex];
  const painter = PAINTERS[state.sceneIndex];
  for (const panelIndex of [0, 1]) {
    const origin = panelOrigin(panelIndex);
    drawPostcardFrame(ctx, panelIndex, meta.title.replace(/^Scene \d · /, ''));
    const mut = (id) => panelIndex === 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(origin.x, origin.y, PANEL.width, PANEL.height);
    ctx.clip();
    painter(ctx, origin.x, origin.y, mut);
    ctx.restore();
  }
  // Markers, hint halo and crosses ride above both postcards.
  for (const diff of differencesFor(sceneKey())) {
    if (!state.found.has(diff.id)) continue;
    const fresh = now - (state.foundAt.get(diff.id) || 0) < 1.2 && !state.shotMode;
    for (const panelIndex of [0, 1]) {
      const origin = panelOrigin(panelIndex);
      drawFoundMarker(ctx, origin.x + diff.x, origin.y + diff.y, Math.max(24, diff.r - 3), phase, fresh);
    }
  }
  if (state.hintDiff) {
    for (const panelIndex of [0, 1]) {
      const origin = panelOrigin(panelIndex);
      drawHintHalo(ctx, origin.x + state.hintDiff.x, origin.y + state.hintDiff.y, phase);
    }
  }
  for (const cross of state.crosses) drawWrongCross(ctx, cross.x, cross.y, now - cross.born);
  drawParticles(ctx, state.particles);
  if (state.hover.panel >= 0 && state.phase === 'play' && !state.shotMode) {
    for (const panelIndex of [0, 1]) {
      const origin = panelOrigin(panelIndex);
      drawHoverRing(ctx, origin.x + state.hover.x, origin.y + state.hover.y);
    }
  }
  if (state.crosshair.visible && state.phase === 'play') {
    const origin = panelOrigin(state.crosshair.panel);
    drawCrosshair(ctx, origin.x + state.crosshair.x, origin.y + state.crosshair.y, phase);
  }
  const view = {
    ...state,
    total: totalDifferences(),
    foundCount: state.found.size,
    left: totalDifferences() - state.found.size,
  };
  drawHeader(ctx, view);
  drawFooter(ctx, view);
  if (state.phase === 'won' || state.phase === 'lost' || state.phase === 'finale') {
    drawEndCard(ctx, view);
  }
  ctx.restore();
}

let lastFrame = performance.now();
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  update(dt, now);
  render(now);
  requestAnimationFrame(frame);
}

attachInput(canvas, {
  guess,
  hover: (panel, x, y) => {
    state.hover = { panel, x, y };
    if (panel >= 0) state.crosshair.visible = false;
  },
  hint: useHint,
  restart: () => startScene(state.sceneIndex, state.sceneIndex !== 0),
  mute: () => {
    setMuted(!isMuted());
    state.message = isMuted() ? 'Sound off — the harbor falls quiet.' : 'Sound on — chimes return.';
  },
  scene: goToScene,
  advance,
  isEndCardShown: () => state.phase !== 'play',
  moveCrosshair: (dx, dy) => {
    state.crosshair.visible = true;
    const moved = clampToPanel(state.crosshair.x + dx, state.crosshair.y + dy);
    state.crosshair.x = moved.x;
    state.crosshair.y = moved.y;
  },
  switchCrosshairPanel: () => {
    state.crosshair.visible = true;
    state.crosshair.panel = state.crosshair.panel === 0 ? 1 : 0;
  },
  guessAtCrosshair: () => guess(state.crosshair.panel, state.crosshair.x, state.crosshair.y),
});

loadProgress();
startScene(state.unlocked > 0 ? 0 : 0, false);
applyShotPreset();
requestAnimationFrame(frame);
