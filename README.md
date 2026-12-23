# Twinkle Tunes

A stained-glass music game for a very bright five-year-old, to play on an iPad (a home-screen web app) beside a grown-up.

A storm broke the great window of the hill chapel, and its song. Audrey climbs the hill with a lantern and listens. Eight small glass creatures each carry one note of the scale. Over six chapters she puts melodies back together by ear, by reading and by reasoning, and every finished puzzle relights one pane of the rose window with the exact tune she made. The last tune is her own.

The look is stained glass at night: heavy lead lines, jewel glass lit from behind, coloured light spilled on a stone floor. Everything is drawn in code (SVG and canvas); the only files are two open fonts (Uncial Antiqua for the title, Andika for everything else).

## Playing

- **Title**: Begin, or Continue (with where she was) and New game (asks once). Free play is open from the start. The Grown-ups note, in the corner, says what the game teaches.
- **Puzzles**: touch a creature to hear it. Tap a creature to place it at the cursor, or drag it to a slot; Undo takes it back. Lamp plays the tune again, Sing it plays what you made, Hint gives graded help (look here, a partial step, show me) with no penalty.
- **The window**: each solved puzzle lights a pane in the colour of her last friend, with her own tune drawn across it. Tap a pane in the Window screen to hear it again, or play the puzzle again.
- **Free play**: Play (hold a friend to sing, five instruments), Loom (write a tune on the staff and keep it as a pane in the window's border) and Carols (ten public-domain tunes, phrase by phrase, with a take-turns mode).

No scores, timers, streaks or stars. Every spoken line is also shown; the Sound button turns speech and ambience off and the game is fully playable silent.

## Developing

```
npm install
npm run dev        # vite dev server
npm test           # node --test (logic, solvability of all 18 puzzles, save migration, layout, voices)
npm run build      # production build and service worker stamp
npm run icons      # redraw the app icons from scripts/make-icons.mjs
```

`docs/DESIGN.md` is the design: story, puzzle data, art spec, sound, save format. `window.__sparkleTest` (see `src/games/twinkle-tunes/dev/hook.js`) is a small hook for the play script in `scripts/play.mjs`.

The saved game lives under `sparkle-games:twinkle-tunes` as versioned JSON. Old (version 1) saves migrate: the carols she had finished and her chosen instrument are kept.
