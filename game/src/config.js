// Twin Postcards of Lantern Harbor — layout, timing and scoring constants.
export const VIEW = { width: 1280, height: 720 };
export const PANEL = { width: 560, height: 512, top: 118, leftX: 34, rightX: 686 };
export const HEADER_H = 104;
export const FOOTER_Y = 648;

export const SCENE_META = [
  { key: 'harbor', title: 'Scene 1 · Harbor Dawn', short: 'HARBOR DAWN', seconds: 180, need: 10 },
  { key: 'market', title: 'Scene 2 · Lantern Market Noon', short: 'LANTERN MARKET', seconds: 210, need: 12 },
  { key: 'observatory', title: 'Scene 3 · Observatory Night', short: 'OBSERVATORY NIGHT', seconds: 240, need: 14 },
];

export const SCORE = {
  findBase: 100,
  streakStep: 25,
  wrongPenalty: 30,
  wrongSeconds: 5,
  hintCost: 75,
  hintCooldownSeconds: 12,
  timeBonusPerSecond: 2,
};

export const HINT_BUTTON = { x: 1072, y: 58, w: 174, h: 38 };
export const NEXT_BUTTON = { x: 520, y: 430, w: 240, h: 54 };
export const SCENE_TABS = [0, 1, 2].map((i) => ({ x: 552 + i * 62, y: 62, w: 54, h: 34, scene: i }));

export function panelOrigin(panelIndex) {
  return { x: panelIndex === 0 ? PANEL.leftX : PANEL.rightX, y: PANEL.top };
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
