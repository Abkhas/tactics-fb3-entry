# SUNSHADE LEDGER

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![Made with Canvas 2D](https://img.shields.io/badge/renderer-canvas%202d-orange)](game/src/render.js)
[![Entry for make.fun](https://img.shields.io/badge/make.fun-turn--based%20tactics-9a2a08)](https://make.fun)

A turn-based tactics game in a browser: a bright isometric board of terraced desert where the
sun moves one hour every round. Shade is cover, standing in the sun costs morale, and every shot
is priced three ways: attack now, step to shade and lose tempo, or burn morale for a guaranteed
hit. The campaign is 3 acts over 24 maps, with 14 classes, 63 skills, 36 relics, 28 runes,
28 foes, 10 bosses, 24 edicts, 20 medals and 6 difficulties. Bosses telegraph their slams two
rounds ahead.

Entry for the make.fun bounty *best turn-based tactics game* (topic `makefun`), by
[Abkhas](https://github.com/Abkhas) in [Abkhas/tactics-fb3-entry](https://github.com/Abkhas/tactics-fb3-entry).

## Play

```
node serve.ts
```

Then open http://localhost:8080 (or pass `--port`). Desktop Chrome, keyboard and mouse.

## Files

- `game/` - the game: `index.html` plus plain ES modules in `game/src/` (data tables, hex math,
  battle rules, rendering, input, audio). No build step, no engine.
- `main.ts` - copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` - the kit's dossier builder.
- `screenshots/` - four shots of the running game; `shots.json` records the query for each.

## Screenshots

Taken from the game itself with `?shot=cover|combo|camp|victory&seed=1`; the cover is
`screenshots/1-cover.png`.

## License

MIT (see `LICENSE`).
