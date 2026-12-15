# Twin Postcards — The Lantern Atlas

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cendelobening/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cendelobening/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about pairs of painted postcards that almost — but
not quite — match. Every scene is painted procedurally on canvas across a
four-stop lantern atlas: dawn over the harbor, a noon lantern market, an
observatory under the aurora, and a festival at dusk with a ferris wheel and
fireworks. Differences hide in the detail: a clock telling another time, a
cat that wandered off the pier, a star that went out, a carousel horse that
turned black.

## How to play

- Pick a postcard from the gallery title screen. Four scenes of rising
  difficulty: Harbor Dawn (10 differences), Lantern Market Noon (12),
  Observatory Night (14), Festival Dusk (16) — 52 secrets in all.
- Click either postcard to mark a difference. Gold rings stamp both cards,
  paper confetti bursts, and the chime climbs with your streak. Streaks of
  two or more light the combo meter and pay bonus points.
- The magnifier lens (Z, or the LENS button) zooms either postcard ×2.1 for
  close inspection of tiny details.
- A wrong click costs 5 seconds, shakes the cards, and breaks the streak.
  The clock is always draining, and its bar turns from teal to red.
- Stuck? Three hint lanterns per scene glow near a remaining secret for
  75 points each.
- Finish a scene to earn up to three atlas stars (faster finishes earn
  more) plus a time bonus, stamped onto a completion postcard under a
  confetti rain. The atlas strip in the HUD tracks stars per scene.
- Keyboard: arrow keys move the crosshair, Tab switches postcard,
  Enter/Space guesses, H hints, Z lens, R restarts, G gallery, M mutes,
  1–4 switch scenes.
- Progress (atlas stars, best score) is kept in localStorage.
  All sound is synthesized with WebAudio — no audio files, no network.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8000
# then visit localhost:8000
```

Screenshot presets for deterministic renders: `?shot=cover` (gallery),
`?shot=harbor`, `?shot=market`, `?shot=night`, `?shot=festival` (lens +
combo), `?shot=finale` (completion stamp).

The entry program `main.ts` (Node 22, stdlib only) copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
`dossier.json` via the vendored kit library.
