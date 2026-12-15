# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yashlive2002-sudo/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yashlive2002-sudo/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Forgery Proof** is a spot-the-difference game played against the clock and against a rival. Every 11 to 18 seconds the forger's restorer paints one unfound difference back into the copy, and that difference is lost. You can see him on the copy, walking toward his next target with a ladder and a wet brush. Follow him and click his target first to snatch it (+60).

- **The rule:** every 11 to 18 seconds the restorer paints one difference back. Follow his ladder and beat his brush.
- **What you can see when you decide:** a PLAN line under the paintings ("He is walking to the RIGHT third · repaint in 5.7 s · a miss costs 3 s · BLINK runs his brush ×3"), the restorer's clock above his head, and a numbered tool bar.
- **The cost of a mistake:** a wrong click gives the restorer 3 seconds, and every repainted difference costs stars.
- **Tools:** 1 LENS circles a 140 px area that holds a difference. 2 VARNISH dries his brush, so his clock stops for 8 s. 3 BLINK (hold) flips the copy over the original, but his brush runs 3× faster while you hold it.
- **Size:** 8 real places (Hallstatt, Lisbon's Alfama, Oia, Kyoto's Gion, Bruges, Bergen's Bryggen, Chefchaouen, Vernazza), 120 puzzles, 9 difference kinds (recoloured, painted out, added, resized, mirrored, shifted, miscounted, restyled, tilted), 16 object types, 5 to 12 differences per painting, 3 tools and 360 stars.

Later sets bring more differences, quieter changes (smaller hue shifts, sizes, moves and tilts) and a faster restorer. Every painting is drawn in code from a seed, with no image files, and plays offline in a desktop browser with mouse and keyboard.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Keys: ENTER starts, ARROWS choose a painting, click either panel where they differ, 1 / 2 / 3 use the tools, R retries, ESC returns to the gallery. `?shot=hunt|late|verdict|map` stages the screenshot scenes, and `node tools/shoot.mjs <chromium.exe> <dir>` retakes them.

Code layout: `game/src/scenes.js` holds the places and layout, `backdrop.js` the sky, land and water, and `painter.js` the 16 object painters. `differences.js` holds the 9 difference kinds, `puzzle.js` the 120 puzzle specs, and `hunt.js` the rules and the restorer. `panels.js` draws the frames, markers and restorer, `hud.js` the banner, counter, PLAN line, tools and tiles, `screens.js` the gallery and verdict, `audio.js` the synth sounds, `shots.js` the screenshot scenes, and `main.js` the loop and input.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
