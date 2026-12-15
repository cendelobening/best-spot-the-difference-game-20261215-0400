// Mouse and keyboard wiring. Translates raw events into game intents:
// guess(panel, x, y), hint, restart, mute, scene(n), moveCrosshair(dx, dy).
import { VIEW, PANEL, HINT_BUTTON, NEXT_BUTTON, SCENE_TABS } from './config.js';

function toCanvasCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function inside(point, box) {
  return point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    const point = toCanvasCoords(canvas, event);
    const panels = [
      { index: 0, x: PANEL.leftX },
      { index: 1, x: PANEL.rightX },
    ];
    for (const panel of panels) {
      if (point.x >= panel.x && point.x <= panel.x + PANEL.width &&
          point.y >= PANEL.top && point.y <= PANEL.top + PANEL.height) {
        handlers.hover(panel.index, point.x - panel.x, point.y - PANEL.top);
        return;
      }
    }
    handlers.hover(-1, 0, 0);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toCanvasCoords(canvas, event);
    if (handlers.isEndCardShown() && inside(point, NEXT_BUTTON)) {
      handlers.advance();
      return;
    }
    if (inside(point, HINT_BUTTON)) {
      handlers.hint();
      return;
    }
    for (const tab of SCENE_TABS) {
      if (inside(point, tab)) {
        handlers.scene(tab.scene);
        return;
      }
    }
    const panels = [
      { index: 0, x: PANEL.leftX },
      { index: 1, x: PANEL.rightX },
    ];
    for (const panel of panels) {
      if (point.x >= panel.x && point.x <= panel.x + PANEL.width &&
          point.y >= PANEL.top && point.y <= PANEL.top + PANEL.height) {
        handlers.guess(panel.index, point.x - panel.x, point.y - PANEL.top);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 42 : 16;
    if (key === 'arrowleft') { handlers.moveCrosshair(-step, 0); event.preventDefault(); }
    else if (key === 'arrowright') { handlers.moveCrosshair(step, 0); event.preventDefault(); }
    else if (key === 'arrowup') { handlers.moveCrosshair(0, -step); event.preventDefault(); }
    else if (key === 'arrowdown') { handlers.moveCrosshair(0, step); event.preventDefault(); }
    else if (key === 'tab') { handlers.switchCrosshairPanel(); event.preventDefault(); }
    else if (key === 'enter' || key === ' ') {
      if (handlers.isEndCardShown()) handlers.advance();
      else handlers.guessAtCrosshair();
      event.preventDefault();
    }
    else if (key === 'h') handlers.hint();
    else if (key === 'r') handlers.restart();
    else if (key === 'm') handlers.mute();
    else if (key === '1' || key === '2' || key === '3') handlers.scene(Number(key) - 1);
  });
}
