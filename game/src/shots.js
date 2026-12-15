// Deterministic screenshot presets: ?shot=cover|market|night|finale
// Each freezes a mid-hunt moment — markers stamped, several differences
// still hiding, the clock caught at a dramatic reading.
export const SHOT_PRESETS = {
  cover: { scene: 0, foundCount: 4, secondsLeft: 107, score: 640, streak: 3, message: 'Found: the tower clock tells a different time' },
  market: { scene: 1, foundCount: 5, secondsLeft: 141, score: 1580, streak: 4, message: 'Found: the parasol lost its dots' },
  night: { scene: 2, foundCount: 6, secondsLeft: 96, score: 2710, streak: 2, message: 'Found: the telescope tilted higher' },
  finale: { scene: 2, foundCount: 11, secondsLeft: 43, score: 3940, streak: 6, message: 'Almost there — three secrets left in the night', praise: true },
};

export function readShotPreset(search) {
  const params = new URLSearchParams(search || '');
  const name = params.get('shot');
  if (!name || !SHOT_PRESETS[name]) return null;
  return { name, ...SHOT_PRESETS[name] };
}
