// Header, footer, postcard frames and end-of-scene cards.
// Everything here is sized to stay readable when a screenshot shrinks.
import { INK, PAPER, GOLD, GOLD_DARK, RED, TEAL, NAVY, circle, fillRound, roundedRect, verticalGradient, drawLantern } from './palette.js';
import { VIEW, PANEL, FOOTER_Y, HINT_BUTTON, NEXT_BUTTON, SCENE_TABS, SCENE_META, formatClock } from './config.js';

export function drawBackdrop(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, VIEW.height, [[0, '#1b2a4a'], [0.55, NAVY], [1, '#0e1830']]);
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255,220,150,0.05)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW.width;
    const y = (i * 97) % VIEW.height;
    circle(ctx, x, y, 1.7, 'rgba(255,220,150,0.16)');
  }
}

export function drawPostcardFrame(ctx, panelIndex, sceneTitle) {
  const x = panelIndex === 0 ? PANEL.leftX : PANEL.rightX;
  const y = PANEL.top;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  roundedRect(ctx, x - 7, y - 4, PANEL.width + 20, PANEL.height + 42, 14);
  ctx.fill();
  fillRound(ctx, x - 10, y - 10, PANEL.width + 20, PANEL.height + 42, 14, PAPER);
  ctx.strokeStyle = 'rgba(38,50,74,0.5)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x, y, PANEL.width, PANEL.height, 6);
  ctx.stroke();
  // A / B badge so players can say which card they mean.
  circle(ctx, x + 24, y + 24, 17, NAVY);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x + 24, y + 24, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(panelIndex === 0 ? 'A' : 'B', x + 24, y + 31);
  // Caption strip under the picture, like writing on a real postcard.
  ctx.fillStyle = '#6b5636';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(`Postcard ${panelIndex === 0 ? 'A' : 'B'} — ${sceneTitle}`, x + PANEL.width / 2, y + PANEL.height + 23);
}

function drawSceneTabs(ctx, state) {
  for (const tab of SCENE_TABS) {
    const active = tab.scene === state.sceneIndex;
    const unlocked = tab.scene <= state.unlocked || state.shotMode;
    fillRound(ctx, tab.x, tab.y, tab.w, tab.h, 9, active ? GOLD : 'rgba(255,246,227,0.14)');
    ctx.strokeStyle = active ? GOLD_DARK : 'rgba(255,246,227,0.35)';
    ctx.lineWidth = 1.8;
    roundedRect(ctx, tab.x, tab.y, tab.w, tab.h, 9);
    ctx.stroke();
    ctx.fillStyle = active ? '#4a2f05' : unlocked ? PAPER : 'rgba(255,246,227,0.4)';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(unlocked ? `${tab.scene + 1}` : '–', tab.x + tab.w / 2, tab.y + 23);
  }
}

function drawHintButton(ctx, state) {
  const ready = state.hintCooldown <= 0 && state.phase === 'play';
  fillRound(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 11, ready ? TEAL : 'rgba(27,153,139,0.32)');
  ctx.strokeStyle = ready ? '#7fe3d4' : 'rgba(127,227,212,0.4)';
  ctx.lineWidth = 2;
  roundedRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 11);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  const label = ready ? '✦ HINT  (H)' : `HINT ${Math.ceil(state.hintCooldown)}s`;
  ctx.fillText(label, HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 26);
}

export function drawHeader(ctx, state) {
  const meta = SCENE_META[state.sceneIndex];
  drawLantern(ctx, 46, 42, 15, '#ff8c42', true);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText('TWIN POSTCARDS', 74, 44);
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('of Lantern Harbor · spot every difference', 76, 68);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,246,227,0.72)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`SCENE ${state.sceneIndex + 1} OF 3`, 645, 30);
  ctx.fillStyle = PAPER;
  ctx.font = `bold ${meta.short.length > 15 ? 20 : 25}px Georgia, serif`;
  ctx.fillText(meta.short, 645, 58);
  drawSceneTabs(ctx, state);

  // Countdown clock.
  const urgent = state.timeLeft <= 30 && state.phase === 'play';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,246,227,0.72)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TIME', 782, 30);
  ctx.fillStyle = urgent ? '#ff7a5c' : PAPER;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(formatClock(state.timeLeft), 778, 74);

  // The big remaining counter — the number the whole game hangs on.
  const pillX = 896;
  fillRound(ctx, pillX, 14, 158, 80, 16, GOLD);
  ctx.strokeStyle = GOLD_DARK;
  ctx.lineWidth = 3;
  roundedRect(ctx, pillX, 14, 158, 80, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4a2f05';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(`${state.left} LEFT`, pillX + 79, 62);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`of ${state.total} differences`, pillX + 79, 84);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,246,227,0.72)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SCORE', 1246, 30);
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(String(state.score), 1246, 58);
  drawHintButton(ctx, state);

  // Time bar draining under the header; colour is the pressure gauge.
  const frac = Math.max(0, Math.min(1, state.timeLeft / meta.seconds));
  fillRound(ctx, 34, 100, 1212, 7, 3.5, 'rgba(255,246,227,0.16)');
  const barColor = frac > 0.45 ? TEAL : frac > 0.2 ? '#f2a541' : RED;
  if (frac > 0) fillRound(ctx, 34, 100, 1212 * frac, 7, 3.5, barColor);
}

export function drawFooter(ctx, state) {
  const y = FOOTER_Y;
  // Progress dots: one per difference, gold when found.
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`${state.foundCount} of ${state.total} found`, 34, y + 30);
  for (let i = 0; i < state.total; i++) {
    const cx = 40 + i * 27;
    circle(ctx, cx, y + 52, 9, i < state.foundCount ? GOLD : 'rgba(255,246,227,0.18)');
    if (i < state.foundCount) {
      ctx.strokeStyle = '#5e3c08';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 4, y + 52);
      ctx.lineTo(cx - 1, y + 55.4);
      ctx.lineTo(cx + 4.6, y + 48);
      ctx.stroke();
    }
  }
  // Centre message line (finds, warnings, praise).
  ctx.textAlign = 'center';
  if (state.praise) {
    fillRound(ctx, 372, y + 6, 536, 40, 20, GOLD);
    ctx.fillStyle = '#4a2f05';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('✦ ' + state.message + ' ✦', 640, y + 33);
  } else {
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText(state.message, 640, y + 32);
  }
  if (state.streak >= 2) {
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`✦ streak ×${state.streak} — keep it burning ✦`, 640, y + 60);
  }
  // Controls, kept small but complete.
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,246,227,0.78)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click either postcard to mark a difference', 1246, y + 28);
  ctx.fillText('Arrows + Enter · H hint · R restart · M mute', 1246, y + 52);
}

export function drawEndCard(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,34,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const cardX = 420;
  const cardY = 196;
  const cardW = 440;
  const cardH = 308;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundedRect(ctx, cardX + 6, cardY + 8, cardW, cardH, 20);
  ctx.fill();
  fillRound(ctx, cardX, cardY, cardW, cardH, 20, PAPER);
  ctx.strokeStyle = GOLD_DARK;
  ctx.lineWidth = 3;
  roundedRect(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.stroke();
  drawLantern(ctx, 640, cardY + 52, 21, '#ff8c42', true);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 34px Georgia, serif';
  const won = state.phase === 'won' || state.phase === 'finale';
  ctx.fillText(won ? (state.phase === 'finale' ? 'Harbor Mastered!' : 'Postcard Complete!') : 'The Light Faded…', 640, cardY + 116);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#5a4a36';
  const lines = won
    ? [`All ${state.total} differences found`, `Time to spare ${formatClock(state.timeLeft)} · bonus +${state.timeBonus}`, `Score ${state.score}`]
    : [`${state.left} difference${state.left === 1 ? '' : 's'} still hiding`, 'The postcards keep their secrets — try again.', `Score ${state.score}`];
  lines.forEach((text, i) => ctx.fillText(text, 640, cardY + 152 + i * 30));
  fillRound(ctx, NEXT_BUTTON.x, NEXT_BUTTON.y, NEXT_BUTTON.w, NEXT_BUTTON.h, 14, won ? TEAL : RED);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Georgia, serif';
  const label = state.phase === 'finale' ? '↺ PLAY AGAIN' : won ? 'NEXT POSTCARD →' : '↺ TRY AGAIN';
  ctx.fillText(label, 640, NEXT_BUTTON.y + 36);
}
