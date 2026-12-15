# Twin Postcards of Lantern Harbor

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cendelobening/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cendelobening/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about two postcards of the same lantern-lit harbor
town that almost — but not quite — match. Every scene is painted procedurally
on canvas: dawn over the harbor, a noon lantern market, and an observatory
under the night sky. Differences hide in the detail: a clock telling another
time, a cat that wandered off the pier, a star that went out.

## How to play

- Three scenes of rising difficulty: Harbor Dawn (10 differences),
  Lantern Market Noon (12), Observatory Night (14).
- Click either postcard to mark a difference. Gold rings stamp both cards,
  paper confetti bursts, and the chime climbs with your streak.
- A wrong click costs 5 seconds and breaks the streak. The clock is always
  draining, and its bar turns from teal to red as time runs thin.
- Stuck? The hint lantern glows near one remaining secret for 75 points,
  with a cooldown so it cannot carry the whole hunt.
- Keyboard: arrow keys move the crosshair, Tab switches postcard,
  Enter/Space guesses, H hints, R restarts, M mutes, 1/2/3 switch scenes.
- Progress (unlocked scenes, best score) is kept in localStorage.
  All sound is synthesized with WebAudio — no audio files, no network.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8000
# then visit localhost:8000
```

Screenshot presets for deterministic renders: `?shot=cover`, `?shot=market`,
`?shot=night`, `?shot=finale`.

The entry program `main.ts` (Node 22, stdlib only) copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
`dossier.json` via the vendored kit library.
