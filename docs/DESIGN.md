# Twinkle Tunes: design document

Binding inputs: `sparkle-studio/docs/BIBLE.md` and the `twinkle-tunes` brief in `BRIEFS.md`. This document turns them into a build plan.
One strong engineer can build the game from this file alone. Where this file gives a number, a hex, a word or a line, use it as written.
Companion files (run with `node docs/design/verify.mjs` and `node docs/design/lint-lines.mjs`):
`docs/design/puzzles.mjs` (all puzzle data, the reference checks, and a solution counter), `docs/design/lines.mjs` (every spoken line).
Both are verified and are the source of sections 2 and 4. Move them into `src/games/twinkle-tunes/data/` with the import paths adjusted; do not retype them.

## 0. The game in one paragraph

A storm broke the great rose window of the hill chapel, and the window's song with it. Audrey climbs the hill with a lantern and listens.
Eight small glass creatures each carry one note of the scale (Badger Do, Hedgehog Re, Hare Mi, Fox Fa, Owl Sol, Robin La, Wren Ti, Bat high Do).
Over six chapters in six places of the chapel (porch, bell tower, cloister garden, organ loft, crypt, nave), from dawn to a moonlit night, she puts melodies back together.
She never taps for points: every puzzle is a piece of glass music she must hear, read or reason out, and every solved puzzle relights one pane of the rose window with the exact tune she made.
The last puzzle is a song of her own, which becomes the heart of the window. The virtue is **listening**: she listens before she answers, listens to the quiet friend as well as the loud one, and the ending is a scene in which she only listens.

Look: stained glass at night. Heavy dark lead lines, jewel glass with real light that glows and spills coloured light on a stone floor. Display face `Uncial Antiqua` (title only), everything sung or read in `Andika`.
Palette: ruby, amber, topaz, emerald, cobalt, violet, rose, moonstone, against ink-blue stone and lead black.

## 1. Audit of the current build

### What exists (played at 1024x768 and 768x1024, source read)
- One screen, no title, no story, no chapters. Eight wooden keys (C4 to C5) with a smiling "friend" on each, hold-to-sustain notes, five instrument voices (bell, music box, piano, xylophone, kitty).
- 12 public-domain songs on 4 shelves; tapping a song shows a dot path, a "listen" button, and the child follows by tapping keys. A "take turns" duet toggle.
- "Echo": an endless random generator, 6 tiers of 4 patterns (24 levels, the last tier repeats), six star buttons, beads that fall in a matter.js "room".
- Saves `{v:1, voice, shelf, done:[songIds], echoTier, duet}` at `sparkle-games:twinkle-tunes`.
- Look: beige wood, peg dolls, a large empty echo room (worst in portrait), small cast figures, no light, no depth.

### Verdict, item by item

| Item | Decision | Why |
|---|---|---|
| Eight keys on the C major scale, one thing per pitch | **Stays, becomes the Choir**: eight glass creatures on perches | One difficulty isolated (pitch only), concrete material, self-correcting by ear. |
| Hold a key to sustain; `tones.js` voices and stone-room reverb | **Stays**, voices rebuilt (section 7); the room becomes a long stone nave | Real, tested synth. Withmix rule is already honoured. |
| 10 of the 12 songs | **Stay** as "Carols" (free play) and as puzzle material | Public domain, true tunes, already transcribed. |
| `farm` (Old MacDonald) and `moon` (Au Clair) | **Go** | Both are transposed into F "to avoid black keys". Do-Re-Mi names and staff positions would be wrong for them. Honesty over convenience. |
| Follow-the-dots mode, phrase by phrase, duet turns | **Stays** inside Carols | Concrete, forgiving, cooperative (a grown-up can take turns). |
| Random endless Echo, 24 tiers, six stars | **Goes** | It is a "just one more" ladder with random content and star ratings, and the last tier never ends. Replaced by authored echo puzzles with a stored answer. |
| Auto-light after 2 wrong taps or 5 s idle | **Goes** | The Bible allows a soft wiggle after about 25 s and a hint she asks for. The old nudge solved the puzzle for her. |
| matter.js bead room, `kit/physics.js`, `room.js`, `show.js` wood chips, `kit/wood.js` peg people, `art.js`, `style.css` | **Go** (delete files and the `matter-js` dependency) | Beige wood look, peg dolls, decoration without meaning. |
| `kit/touch.js`, `kit/motion.js`, `press.js` | **Stay** | Generic and tested: finger-sized targets, frame clamp, pointer press. |
| Wrong-note feedback | **Stays gentle**: there is none. A creature always sings its own true note. | The material shows the error. See section 3. |
| `progress.js` sanitiser pattern and storage guard | **Stays**, schema becomes v2 (section 8) | Same key, versioned, never throws. |

### Rules audit of the new design (Montessori and calm)
- One difficulty at a time: each chapter adds one idea (height, then melody shape and echo, then duration, then the staff, then phrase and question/answer, then harmony). Puzzles inside a chapter hold everything else still.
- Concrete before abstract: sound and creature first (Ch 1 to 3), then a picture of pitch as beads at heights (Ch 2), then the staff drawn *as* the window's lead lines (Ch 4), then chords as stacked friends (Ch 6).
- Control of error is in the material: ghost beads that do not meet the target, a staircase skyline that is jagged, a lead seam that stays dark, a ribbon that stays grey. Never a buzzer, a red mark, or the word "wrong".
- No timers, streaks, scores, stars, currencies or random rewards. Panes are not ratings: a pane is lit by finishing, in the colour of her own tune, and dark panes are plain unlit glass (never a padlock, never a number).
- The next chapter never starts by itself. After a pause of about three chapters in one sitting the story offers one soft rest, once.
- Praise names the effect ("A pane of the window glows"), never the child.
- Every spoken line is also shown, 24 px or more, and is at most 12 words (lint passes).
