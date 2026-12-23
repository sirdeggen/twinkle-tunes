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

## 2. Story bible

### 2.1 Cast
Voices come from `src/cast.js` ids and `src/voice/speakers.js`; creatures never speak, they sing their note. Add one narrator entry in `src/voice/speakers.js` (the only edit allowed there): `'twinkle-tunes': { voice: 'F4', speed: 0.78, pitch: 1 }` (F4 is used by no cast member).

| Who | Part | Looks (see 6.6) |
|---|---|---|
| **Audrey** (`audrey`) | The listener. Climbs the hill with a lantern. | Golden-blonde ponytail, teal wool coat, cream scarf, navy trousers, brown boots, brass lantern. About five or six. |
| **Pip** | A sparrow patched with scraps of coloured glass. Carries no note; carries the quiet. The helper: tilts its head to listen, wiggles to hint. Never speaks. | 70 px bird, amber-brown body, ruby, cobalt and emerald patches. |
| **Mommy, Daddy, Mia, Luke** | Appear only in the ending, small, at the chapel door and in the village below. | Cast hair colours from `cast.js`. Mommy long light-brown hair, forest coat. Daddy short blond hair, navy jacket. Mia long black hair, red parka. Luke swept dark-brown hair, mustard raincoat. |
| **The eight singers** | Glass animals. | Badger, Hedgehog, Hare, Fox, Owl, Robin, Wren, Bat. |

| # | Creature | Note | Solfège (spoken) | Letter | Glass | Hex | Pips |
|---|---|---|---|---|---|---|---|
| 0 | Badger | C4 | Do ("doh") | C | ruby | `#C8203A` | 1 |
| 1 | Hedgehog | D4 | Re ("ray") | D | amber | `#E8891A` | 2 |
| 2 | Hare | E4 | Mi ("mee") | E | topaz | `#F2C21E` | 3 |
| 3 | Fox | F4 | Fa ("fah") | F | emerald | `#1E9A5A` | 4 |
| 4 | Owl | G4 | Sol ("soh") | G | cobalt | `#2457C9` | 5 |
| 5 | Robin | A4 | La ("lah") | A | violet | `#7B3FC4` | 6 |
| 6 | Wren | B4 | Ti ("tee") | B | rose | `#C23A8E` | 7 |
| 7 | Bat | C5 | Do (high) | C | moonstone | `#EDE6D0` | 8 (two rings: the octave) |

Each creature is told apart three ways, never by colour alone: its silhouette, its row of pips (one to eight small lead dots on its plinth: the scale degree), and its height on the perches. Letter names appear from Chapter 4 on; before that only Do Re Mi.
All eight sing in C major pitches `261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25` Hz (`degreeFreq` in the current `music.js` already does this).

### 2.2 The six chapters
Each chapter has its own place, time, weather, light and a new idea. Dawn to night, one day, then the morning after.

| Ch | Place | Time and weather | Light source | New idea | Big word (said in one sentence) | Pair she chooses between (loud / soft) | Panes it lights |
|---|---|---|---|---|---|---|---|
| 1 | The porch | Dawn, last drizzle clearing | low grey-gold sun, wet stone | high and low, order by pitch | scale = ladder; octave = eight steps | none (she wakes all eight) | wedge 1 |
| 2 | The bell tower | Bright morning, strong wind, cloud shadows | white-gold sun through louvres | echo; a melody has a shape (step, skip) | step, skip | Hare / Wren | wedge 2 |
| 3 | The cloister garden | Golden afternoon after a shower, dripping | low amber sun, long shadows | long and short (beats) | beat | Fox / Hedgehog | wedge 3 |
| 4 | The organ loft | Dusk, lamps and fog in the nave below | oil lamps, violet window | the staff: lines and spaces | staff, clef | Owl / Robin | wedge 4 |
| 5 | The crypt of echoes | Night, candles, cold blue stone | candle flames, moon through a grate | phrases; question and answer; deduction | phrase | Badger / Bat | wedge 5 |
| 6 | The great nave | Moonlit night, clouds parting; then dawn | full moon, then sunrise | harmony: chords; composing | chord, harmony | none | wedge 6, centre, ending |

Chapter 1 has no choice and Chapter 6 has none: the first meets everyone and the last is for everyone.

### 2.3 How the virtue shows in play (listening)
1. **Listen first.** Every puzzle with a target begins with the target tune playing once while Audrey cups her ear (pose *listening*) and the board is still. Input is accepted at once (never blocked) but the tune is never skipped for her.
2. **No lucky taps.** Placing a creature always sings its note, so she can hear her own answer as she builds. Whole-tune puzzles only judge when every slot is full, and then the arrangement sings back to her.
3. **The choice (Ch 2 to 5).** Two friends call at once, one loud, one soft. She taps whom to go to first. Both give the same puzzles; nothing is lost either way. The chosen friend sits with her through the chapter and its colour touches the first pane's border. The one who waited is visible and patient in the corner of the resting scene.
4. **Mending.** In the resting scene the waiting friend wiggles softly. If she taps it, it sings a short song of its own (table 5.4), Audrey says she is glad she listened, and a small extra pane in the border ring lights in that friend's glass colour. It is optional, never nagged, equal to the other choices, and it is a good act that repairs any "wrong" choice (there is none, but she can still repair).
5. **The ending is stillness.** In the last scene she does nothing but listen; the village, the window and her own songs sing to her.

### 2.4 Scene script (order of play)
- **Title** (not story): living illustration; buttons Begin/Continue, New game, Free play; corner button Grown-ups.
- **Opening** (7 pages, tap to turn, skippable): `open.1` to `open.7`. After `open.6`, Pip appears; `open.pip` is shown with it. Page art in 6.4.
- **Chapter 1.** Porch scene. `c1.1`, `c1.2`, `c1.3`. Eight dull glass lumps; tapping one wakes that creature (it sings, its name line plays: `c1.badger` and so on; `c1.bat` then `c1.octave` for the Bat). Three awake brings the big **Go** button (`c1.go`); the remaining singers wake with their name lines at the first puzzle that uses them (p02 uses all eight). Puzzles p01 to p03. Resting scene with `c1.rest` then `c1.scale`.
- **Chapter 2.** Tower. `c2.1`, choice (`c2.2`, `c2.2b`, then `c2.first`), `c2.step` before p04 (Pip hops one friend at a time, then over one friend, along the Choir). Puzzles p04 to p06; after p06, `p06.name`. Resting scene `c2.rest`.
- **Chapter 3.** Garden. `c3.1`, choice (`c3.2`, `c3.2b`, `c3.first`), `c3.beat` before p07. Puzzles p07 to p09. Resting `c3.rest`.
- **Chapter 4.** Loft. `c4.1`, choice, `c4.staff` and `c4.clef` before p10 while the lead lines turn into a staff (8.3). Puzzles p10 to p12. Resting `c4.rest`.
- **Chapter 5.** Crypt. `c5.1`, choice, `c5.phrase` before p13. Puzzles p13 to p15. Resting `c5.rest`.
- **Chapter 6.** Nave. `c6.1`, `c6.2`, `c6.chord` before p16. Puzzles p16, p17, p18. After p18: the ending.
- **Ending.** `end.1` to `end.7`, with `end.4` (Mommy), `end.mia`, `end.luke`, `end.daddy` spoken from the doorway and village; the final picture is the whole window singing every pane's tune in a slow round, then her Great Song. Equal three buttons: Stay and look, Free play, Begin the story again (asks once, see section 8).
- **Resting scene (end of every chapter).** Shows the rose window with the panes so far and the floor spilling colour. Buttons of equal size and weight: **Stay and look** (opens the Window), **Next chapter**, **Free play**. If a friend waited and has not been visited: it wiggles and `rest.mend`, then `rest.thanks` when tapped. After the third chapter completed in one sitting, `rest.pause` is shown once, the lantern dims a little, Pip yawns; buttons unchanged.

### 2.5 Every line (final wording)
Speakers: n narrator, a Audrey, m Mommy, d Daddy, i Mia, l Luke. `{loud}` and `{soft}` are the chapter's two creature names, `{X}` the one she went to first, `{Y}` the one who waited. Longest line is 12 words. No line contains the English verb "do"; the syllable "Do" is respelled `doh` for the voice with the per-call map `RESPELL` (do, re, mi, fa, sol, la, ti) in `lines.mjs`. The words on screen never change.

| Id | Who | Line |
|---|---|---|
| `open.1` | n | One stormy night, the great window of the hill chapel broke. |
| `open.2` | n | Its glass had always sung. Each colour sang one note. |
| `open.3` | n | Now the glass lay in pieces, and the song was gone. |
| `open.4` | n | In the morning, Audrey climbed the hill with her lantern. |
| `open.5` | a | I will listen. Maybe the song is only hiding. |
| `open.6` | n | Something small moved among the broken glass. |
| `open.7` | a | Hello, little one. I am Audrey. Will you help me listen? |
| `open.pip` | n | It was Pip, a sparrow patched with tiny pieces of coloured glass. |
| `c1.1` | n | The porch was wet and shining. Glass lay on every stone. |
| `c1.2` | n | Eight small singers were asleep under the pieces. |
| `c1.3` | a | Tap a glass lump to wake a singer. |
| `c1.badger` | n | This is Badger. Badger sings Do. |
| `c1.hedgehog` | n | This is Hedgehog. Hedgehog sings Re. |
| `c1.hare` | n | This is Hare. Hare sings Mi. |
| `c1.fox` | n | This is Fox. Fox sings Fa. |
| `c1.owl` | n | This is Owl. Owl sings Sol. |
| `c1.robin` | n | This is Robin. Robin sings La. |
| `c1.wren` | n | This is Wren. Wren sings Ti. |
| `c1.bat` | n | Bat sings Do again, but eight steps higher. |
| `c1.octave` | n | Eight steps up is called an octave. |
| `c1.go` | a | Pip, shall we put them in order? |
| `p01.ask` | n | Line them up on the steps. Lowest sound first. |
| `p01.done` | n | Low, middle, high. A pane of the window glows. |
| `p02.ask` | n | Build a staircase of four. Go up, or go down. |
| `p02.done` | n | Your staircase rings out. Another pane glows. |
| `p03.ask` | n | Now all eight, from the lowest to the highest. |
| `p03.done` | n | Eight steps, like a ladder. That is a scale. |
| `c1.rest` | n | Three panes glow. Eight singers are awake and listening. |
| `c1.scale` | n | Scale is an old word for ladder. |
| `c2.1` | n | The wind was bright and loud in the bell tower. |
| `c2.2` | n | Two friends called from the stairs. {loud} called loudly. |
| `c2.2b` | n | {soft} called very softly. Whom will you hear first? |
| `c2.first` | n | Audrey went to {X} first. {Y} waited quietly. |
| `c2.step` | n | Next door is a step. Over one friend is a skip. |
| `p04.ask` | n | Listen to the call. Then call it back. |
| `p04.done` | n | The tower answers you. A pane lights up. |
| `p05.ask` | n | Match each glass bead with the friend at its height. |
| `p05.done` | n | The little tune climbs and falls. A pane lights. |
| `p06.ask` | n | Listen well. Echo the whole tune, one friend at a time. |
| `p06.done` | n | You heard the whole tune. Another pane glows. |
| `p06.name` | n | That tune is Ode to Joy, by Beethoven. |
| `c2.rest` | n | Three more panes glow. The tower rings with echoes. |
| `c3.1` | n | After the rain, the garden dripped gold in the low sun. |
| `c3.2` | n | {loud} called loudly. {soft} called very softly. |
| `c3.2b` | n | Whom will you hear first? |
| `c3.first` | n | Audrey went to {X} first. {Y} waited quietly. |
| `c3.beat` | n | A short note lasts one beat. A long note lasts two. |
| `p07.ask` | n | Listen for long and short. Choose Long or Short each time. |
| `p07.done` | n | Short, short, long. The garden rings back. |
| `p08.ask` | n | You know this tune. Make each note long or short. |
| `p08.done` | n | Just as you sing it! Another pane glows. |
| `p09.ask` | n | Fill eight beats your own way. Start and end on Do. |
| `p09.done` | n | Your own tune fills the bar. A pane glows. |
| `c3.rest` | n | The garden hums. Long and short notes drift through the air. |
| `c4.1` | n | At dusk, lamps glowed in the organ loft. |
| `c4.2` | n | {loud} hooted loudly. {soft} sang very softly. |
| `c4.2b` | n | Whom will you hear first? |
| `c4.first` | n | Audrey went to {X} first. {Y} waited quietly. |
| `c4.staff` | n | The lead lines are a staff. Five lines, four spaces. |
| `c4.clef` | n | The curly clef circles the line where Sol lives. |
| `p10.ask` | n | Read the dots on the lead lines. Who lives there? |
| `p10.done` | n | Mi, Sol and Ti sit on the lines. A pane glows. |
| `p11.ask` | n | Listen, then write the tune. Move each dot up or down. |
| `p11.done` | n | You wrote it down! Anyone can play it now. |
| `p12.ask` | n | Pip wrote this tune. Read it before you hear it. |
| `p12.done` | n | You read the tune, and it sang! A pane glows. |
| `c4.rest` | n | The lamplight shows a tune written on the staff. |
| `c5.1` | n | Under the chapel, candles flickered in the crypt. |
| `c5.2` | n | {loud} rumbled loudly. {soft} squeaked very softly. |
| `c5.2b` | n | Whom will you hear first? |
| `c5.first` | n | Audrey went to {X} first. {Y} waited quietly. |
| `c5.phrase` | n | A tune is made of phrases, like sentences. |
| `p13.ask` | n | The song is in pieces. Put the pieces in order. |
| `p13.done` | n | The pieces fit. Jingle Bells rings out whole. |
| `p14.ask` | n | Sing a question. A question ends away from home. |
| `p14.ask2` | n | Then answer. An answer ends at home, on Do. |
| `p14.done` | n | Question and answer! The crypt hums back. |
| `p15.ask` | n | Four friends sit in a row. The clues tell their places. |
| `p15.done` | n | Every clue is kept. Four friends sing in order. |
| `c5.rest` | n | Candles flicker. The crypt remembers your question and answer. |
| `c6.1` | n | Moonlight filled the great nave. One window was still dark. |
| `c6.2` | n | The rose window waited for its last and biggest song. |
| `c6.chord` | n | Notes sung together make a chord. |
| `p16.ask` | n | Stack three friends. Each one skips over one friend. |
| `p16.done` | n | A chord! Three voices make one sound. |
| `p17.ask` | n | Choose chords to hold the melody. Pick the ones that fit. |
| `p17.done` | n | The melody has its harmony. The nave glows. |
| `p18.ask` | n | Make the Great Song. Follow the rules, then choose its chords. |
| `p18.done` | n | The Great Song is yours. The whole window wakes. |
| `end.1` | n | At last, the Great Song rose through the chapel. |
| `end.2` | n | Every pane lit at once. The old song was whole again. |
| `end.3` | n | Down in the village, people stopped to listen. |
| `end.4` | m | Listen! The chapel is singing again. |
| `end.5` | a | The window was never lost. It was waiting for someone to listen. |
| `end.6` | n | Then Audrey sat very still, and the window sang to her. |
| `end.7` | n | Audrey listened until the last note faded into the morning. |
| `end.mia` | i | I can hear it all the way down here! |
| `end.luke` | l | That tune sounds like the colours. |
| `end.daddy` | d | That is beautiful, Audrey. |
| `rest.mend` | n | {Y} waited so patiently. Let us hear {Y} now. |
| `rest.thanks` | a | Thank you for waiting, {Y}. I am glad I listened. |
| `rest.pause` | n | Lots of listening! Let us rest our ears a while. |
| `hint.1` | n | Let us listen again. |
| `hint.2` | n | Maybe this friend? |
| `hint.3` | n | Watch. Pip will show you. |
| `free.1` | n | Tap a friend to hear it. Make any song you like. |
| `free.save` | n | Your song is now a pane in the window. |
| `free.full` | n | The window is full. Choose a pane to replace. |
| `new.ask` | n | Start a new story? The window you made will be cleared. |
| `window.1` | n | Tap a pane to hear the tune you made. |


## 3. Core interaction

### 3.1 The material
Three things are always on a puzzle screen.
1. **The Board**: a pane-shaped light box in the place's wall. It holds the slots (a row, a staircase, a staff or a chord tower, depending on kind, 3.7) and the rule chips.
2. **The Choir**: the creatures that this puzzle uses, on glass perches along the bottom. They are the pieces. Creatures are an unlimited supply: touching one sings it and offers a copy.
3. **The Lamp** (Audrey's lantern): she holds it; it is a button. It plays the puzzle's target tune and reads its ask line. For a puzzle with no target tune it only reads the ask line and the rule chips aloud.

Controls under the board, each 84 x 84 px with a label of 15 px or more beneath, in this order: **Lamp** (Listen), **Sing it**, **Undo**, **Hint**. Top row: **Home** (always top-left, 84 x 84, same place on every screen), the chapter title (lettered into the scene's stone, not a box), **Window** (rose icon, 72 x 72) and **Sound** (72 x 72) top-right. All targets 64 px or more.

### 3.2 Placing: drag and tap both work
One rule set, no modes:
- **Tap a creature in the Choir**: it sings and hops; if the board has a cursor slot (the next empty slot, shown by a soft pulsing ring) a jewel copy of that creature flies into it (160 ms ease-out). The cursor then moves to the next empty slot.
- **Drag a creature onto a slot**: pointer events, a jewel follows the finger with a 12 px lift shadow. Releasing within 56 px of a slot's centre (plus the 18 px `SLOP` from `kit/touch.js`) snaps it there (nearest centre wins). Releasing anywhere else sends it home with a soft hop. No penalty.
- **Tap a slot**: moves the cursor there. Tapping the creature then fills it.
- **Replace**: placing on a filled slot swaps the jewel; the old one dissolves quietly.
- **Take away**: drag a placed jewel off the board, or press **Undo** (removes the last placement; repeatable back to empty). Long-press is never needed.
- **Sort puzzles (steps)**: the creatures already stand on steps. Drag one onto another's step to swap, or tap one (halo) and tap another to swap. The lifted creature sings.
- **Beats mode (Chapter 3 only)**: two glass stones beside the Choir, **Short** and **Long** (84 x 84, labelled, a short and a long glass bar as icons), exactly one pressed. It sets the length of the next jewel. Tapping a *placed* jewel flips its length (short is 1 slot wide, long is 2 slots wide and the next slot is covered), with a small stretch animation. Nothing else in the game needs this gesture.
- **Staff placement (`write`, 4.2)**: tap a column to make a bead; ▲ ▼ buttons (84 x 84, labelled "Up" and "Down") move the selected bead one row and play the new note; drag also works.
- Every placement plays that creature's note at once through `withMix` (rule from the Bible). Sound never gates progress: with sound off or the voice model unavailable the game plays the same.

### 3.3 When the answer is judged
- A puzzle is checked the moment all slots are filled (`Sing it` is never required), by the pure function `check(puzzle, work)` from `docs/design/puzzles.mjs`.
- Right: the arrangement sings in time with its jewels glowing, then the pane sequence (3.5) starts.
- Not yet: the arrangement still sings back, once, so she hears what she built. Pip tilts its head, Audrey shows *thinking*, nothing is removed, nothing is marked. After the second time, the Hint button gently pulses (never speaks).
- A rule puzzle with many answers accepts any answer that passes `check`.

### 3.4 Control of error (the material shows it, per kind)
| Kind | What shows how it stands | Per-slot reveal? |
|---|---|---|
| `sort` (steps) | A thin light thread joins the tops of the creatures. Sorted: the thread is a smooth rising line and each step glows amber as its creature settles. Unsorted: the thread zigzags. | `feedback: slot`: the step glows when its creature is the right one. |
| `echo`, ghost beads | A hollow bead ring floats at the target height of each slot; a placed jewel lands on a bead and fills it, or lands beside it at its own height, visibly off. | slot |
| `echo`, no ghost; `write`; `read` | The lead seam under a slot turns gold when the slot is right (`feedback: slot`) or stays dark. `feedback: whole` puzzles never reveal slots; only the whole result. | per puzzle |
| `rule`, `clue`, `chord`, `great` | The **rule chips**: each rule is a picture and a word. A chip is *kept* when its rule is satisfied by what is on the board (amber ring and a check mark, so not colour alone), *open* when it is broken or not yet decidable (plain, grey-blue, no mark). Chips never turn red. | n/a |
| `order` | The seam between two shards stays dark; it glows only when both shards are in their final neighbour order *and* the whole is filled (so it is not an oracle). The arrangement sings. | whole |
| `harmonise` | Under each melody pair, a chord glass sits. The chord's three notes sound with the melody note when placed; chord tones that match the melody's strong note make the melody bead shine. | slot (the strong-note bead shines) |
Puzzles with `feedback: slot` are the first of a kind; later puzzles of a kind use `whole` so the ear and the chips do the work.

### 3.5 Pane sequence on success (about 2.6 s, tap anywhere skips to the card)
1. The arrangement sings once; each jewel pulses on its note.
2. The jewels lift and stream along a curve to the Window button; the rose icon's matching pane flares.
3. A **pane card** slides up over the lower half: the rose window with the newly lit pane highlighted (its glass is the colour of the tune's last creature, with the tune drawn as a bright thread across it), the done line spoken and shown, one **Next** button (84 x 84, an arrow in a lead arch, bottom-right). Nothing else. No numbers, no stars.
4. Next goes to the next puzzle, or to the resting scene after the third puzzle of a chapter.

### 3.6 Hint ladder (no penalty, nothing recorded for display)
Pressing **Hint** moves one rung up, per puzzle. Rungs reset when she places a jewel herself.
| Rung | Name | Effect | Line |
|---|---|---|---|
| 1 | Look here | The Lamp plays the target again (or reads the rules). The cursor slot glows brighter; for rule puzzles the most relevant open chip pulses; for steps, the first misplaced creature gets a halo. | `hint.1` |
| 2 | A partial step | The creature that belongs in the cursor slot gets a gold halo and a small hop. For puzzles with several answers it is the creature of the stored-solution completion that is consistent with what she has placed (`hints.js` finds one by search; falls back to the stored solution). | `hint.2` |
| 3 | Show me | Pip flies the right jewel into the cursor slot and sings it. Pressing again places the next one, and so on to the end; the puzzle then relights its pane like any other. | `hint.3` |
After about **25 seconds** with no input on a puzzle, Pip hops to the Lamp and bobs twice (no sound but a faint glass tick). It does this at most twice per puzzle (second time after another 60 s) and never speaks. The old 5-second auto-nudge is deleted.

### 3.7 Boards per kind (what the slots look like)
All slot sizes are 96 x 96 px at the landscape reference (scaled by the layout unit `u`, 6.2).
| Kind | Board | Slots | Cursor | Notes |
|---|---|---|---|---|
| `sort` | **Steps**: a little stone stair rising left to right, one perch per step. | N steps, creatures stand on them. | none | The thread of 3.4. |
| `echo` (no ghost) | **Row**: a leaded row of arched cells. | one per note (or per beat in beats mode). | next empty | Jewels are glass cabochons with the creature's face, pips below. |
| `echo` (ghost) | **Height board**: the staff area is a plain vertical field of 8 faint rows; hollow target beads. | one column per note. | next empty | Placed jewel animates to its own pitch row in its column. |
| `read` | **Staff**: five lead lines drawn across (ledger stub for C4, a short second stub for D4's gap), target note-heads in dark glass, one column each. | one slot under each column. | next empty | The placed creature's bead appears at *its* pitch on the staff in that column; right = it fills the dark head. |
| `write` | **Staff** as above with no target heads. | one column per note. | selected column | She makes and moves beads; the Lamp plays the tune she must write. |
| `order` | **Seam strip**: eight dark slots numbered with pips, shards sit on a shelf below. | N slots. | next empty | Shards are glass fragments, each with a little bead contour of its phrase. |
| `rule` | Row (8 or fewer cells) plus **rule chips** above. In `fillBeats` (p09): 8 beat columns, jewels 1 or 2 wide. | per rule | next empty | |
| `clue` | Row of 4 cells, **clue chips** above as picture sentences. | 4 | next empty | |
| `chord` (stack) | **Tower**: three glass cells stacked vertically, bottom first. | 3 | bottom empty | The three sing together when full, and again, melody-like, from low to high. |
| `harmonise` | Melody row of beads (read-only, shining on strong beats), under each pair a chord cell; three chord glasses (Home, Away, Almost) in the tray. | 8 chord cells | next empty | |
| `great` | Melody row of 8 cells, under each pair a chord cell (4), rule chips above. | 8 + 4 | next empty | Chord tray appears under the Choir. |

## 4. The puzzles

Eighteen designed puzzles, three per chapter, difficulty 1 to 10. The data below is final; `docs/design/puzzles.mjs` is the same data plus the reference checks and a solution counter, run by `node docs/design/verify.mjs` (all 18 stored solutions pass; counts below come from that script, by exhaustive search). The engineer ports `check()` to `logic/check.js` and the counter to a test (section 9).

Notation: degrees `0..7` are Do to high Do. `lens` are beats (1 short, 2 long). A slot count in `rule` puzzles is `slots`, or `beats` when jewels have length.

### 4.1 Rule chips (the picture-sentences used by `rule`, `clue`, `chord`, `great`)
Each chip is a 72 px tall lead-framed glass lozenge: a small picture (creatures, arrows, a door) and a word of 15 px or more. Kept chips show an amber ring and a check mark.
| Rule `t` | Picture and words |
|---|---|
| `monotone` | two arrows, up and down: "Up or down" |
| `starts` `[0]` | the Badger's face, an arrow in: "Start on Do" |
| `at` i=3 in 1,4,6 | a question mark over a window: "Question ends away from home" |
| `at` i=7 in 0,7 | a little door: "End at home, on Do" |
| `same` 4,0 | two matching jewels: "Answer starts like the question" |
| `maxLeap` 2 | a step and a skip: "Steps and skips only" |
| `maxLeap` 3 | a short hop: "No big jumps" |
| `noRepeat` | two identical jewels crossed lightly: "No twins in a row" |
| `distinctMin` 3 / 4 | three or four mixed jewels: "Use 3 friends" / "Use 4 friends" |
| `fillBeats` | eight beat dots: "Fill 8 beats" |
| `needLong` / `needShort` | long bar / two short bars: "A long note" / "Two short notes" |
| `before` a,b | the two faces with an arrow: "Hare comes before Owl" |
| `adjacent` a,b | two faces touching: "Owl sits beside Robin" |
| `notAt` a,i | a face with a crossed perch: "Robin is not last" / "Badger is not first" |
| `firstLowerThanLast` | low jewel, high jewel: "Ends higher than it starts" |
| `stacked` gap 2 | three stacked jewels, a skip between each: "Each skips one friend" |
| `strongInChord` | a note bead sitting in a chord glass: "The chord holds the tune's note" (explained as: "the first note of each pair is one of the chord's three") |
| `chordIs` | a chord glass: "Question chord: Almost" / "Last chord: Home" |
| `lastChord` | "Last chord: Home" |

### 4.2 The three chords
Chord glasses are named for how they feel, with the music name in the grown-ups note. `I` **Home** (Do Mi Sol: Badger, Hare, Owl), `IV` **Away** (Fa La high-Do: Fox, Robin, Bat), `V` **Almost** (Sol Ti Re: Owl, Wren, Hedgehog). A chord's glass shows its three creatures stacked, its word, and it sounds the three notes together (soft, 0.9 s) when touched. Only these three exist in the game.

### 4.3 The puzzles, one by one
Each entry: what she sees and does, the one new idea, why that difficulty.

**Chapter 1, the porch (hold everything still but pitch).**
- **p01 Low to High (1).** Board: Steps, 3 steps; Owl, Badger, Hare stand on steps 1, 2, 3 (`start [4,0,2]`). She taps each to hear it and swaps them until the lowest is on the lowest step. Idea: high and low. Solution unique `[0,2,4]`. Each step glows as its creature settles (`feedback: slot`).
- **p02 A Staircase of Four (2).** Row of 4 cells, all eight creatures in the Choir (the ones not yet awake wake now, in order, each with its name line; the whole intro can be skipped by tapping). One chip: "Up or down". She may build any strictly rising or strictly falling run of four (**140** answers). A ribbon joins the jewels; it glows gold when the four make a staircase. Idea: a melody can go up or down, and she chooses. Discovery: she finds that skipping friends still makes a staircase.
- **p03 The Whole Ladder (3).** Steps with all eight creatures, shuffled `[3,7,1,5,0,6,2,4]`. Lowest first. When done the scale rises, then Bat's top Do shimmers with Badger's (same name, higher: the octave). Idea: a scale; she meets that eight is one more than seven.

**Chapter 2, the bell tower (echo, and a melody has a shape).**
- **p04 The Cuckoo Call (3).** Row of 4, Choir Badger, Hare, Owl. Target `[4,2,4,2]`, plays on arrival with Audrey listening. She answers by ear, slot feedback. Idea: echo (listen, then answer); the Owl-to-Hare move is the first skip. Unique.
- **p05 Beads at Their Heights (4).** Height board. Hollow beads float at heights for `[2,1,0,1,2,2,2]` (the first line of Mary Had a Little Lamb, not named). Choir Badger, Hedgehog, Hare. She places each creature under its bead. Idea: a melody has a shape; height on the board is pitch. Unique, slot feedback, ghost on.
- **p06 The Whole Tune by Ear (5).** Row of 8, Choir Hedgehog, Hare, Fox, Owl. Target `[2,2,3,4,4,3,2,1]` (the first line of Ode to Joy), no ghost, whole feedback. After it, `p06.name`. Idea: hold a whole phrase in the ear.

**Chapter 3, the cloister garden (long and short).**
- **p07 Short, Short, Long (4).** Four beat columns, Choir Badger and Owl, Short/Long stones. Target notes `[0,0,4]`, lens `[1,1,2]`. The Lamp plays with four soft drip ticks marking the beats, lit as dots under the columns. Idea: a note can be one beat or two. Unique.
- **p08 Twinkle, Long and Short (5).** Eight beat columns, Choir Badger, Fox, Owl, Robin. Target `[0,0,4,4,5,5,4]`, lens `[1,1,1,1,1,1,2]` (first line of Twinkle Twinkle). Not named until she is done (`done` line is generic). Unique; she knows the tune, so listening is joined by memory.
- **p09 Eight Beats Your Own Way (6).** Eight beat columns, Choir Badger to Robin, chips: "Fill 8 beats", "Start on Do", "End on Do", "No twins in a row", "A long note", "Two short notes". **27,085** answers (by script). Idea: now it is hers; the rules are the frame, the tune is her choice. The chosen tune is the pane's thread.

**Chapter 4, the organ loft (the staff).** The lead lines of the board turn into a staff (8.3). Even degrees sit on lines, odd degrees in spaces (Do on its own little ledge below, Re hanging below the bottom line). Mnemonic shown once in the grown-ups note only.
- **p10 Who Lives Here? (6).** Staff with three dark heads on lines, `[2,4,6]`. Choir Re to Ti. She puts a creature under each head; its bead rises to its own place on the staff in that column and fills the head if right. Idea: lines and spaces; reading. Unique, slot feedback.
- **p11 Write It Down (7).** The Lamp plays Do Re Mi Re Do. Empty staff of 5 columns. She taps a column, a bead appears at Do's place, and ▲ ▼ move it; each move sings the new note. Whole feedback. Idea: writing music; the staff as a map from ear to eye. Unique.
- **p12 Pip's Arch (7).** An unheard tune on the staff `[0,2,4,7,6,4,2,0]`; no Lamp sound until she is done. Choir all eight. She reads and fills; when complete it sings, and she learns by ear whether she read well. Idea: sight-reading including a ledger line (Do) and a space on top (high Do). Unique.

**Chapter 5, the crypt of echoes (phrases, question and answer, deduction).**
- **p13 The Shattered Song (7).** Eight glass shards, each one phrase of Jingle Bells (data in the file), shelf order `[5,2,7,0,3,6,1,4]`. Seam strip below. She hears each shard by tapping and orders them. Phrases 1/5, 2/6 and 3/7 are identical, so there are **8** valid orders. Idea: a tune is built of phrases that repeat.
- **p14 Question and Answer (8).** Row of 8 cells in two groups of four with a gap between. Chips: Start on Do; Question ends away from home (Re, Sol or Ti); Answer starts like the question; End at home on Do; Steps and skips only (inside each phrase); Use 3 friends. **146** answers. Lines `p14.ask`, `p14.ask2`. Idea: a question leans away from home and an answer comes home. She hears whether her tune feels asked and answered.
- **p15 Four in a Row (8).** Clue chips: Hare comes before Owl; Owl beside Robin; Robin is not last; Ends higher than it starts; Badger is not first. Four friends, Choir Badger, Hare, Owl, Robin. **1** answer, `[2,0,5,4]` (Hare, Badger, Robin, Owl). Idea: deduction; she may tap creatures at any time to hear how a chosen order sounds.

**Chapter 6, the great nave (chords and composing).**
- **p16 Stack Three (7).** Tower of 3. Chip: "Each skips one friend". The four answers are Do-Mi-Sol, Re-Fa-La, Mi-Sol-Ti, Fa-La-Do (**4** answers); she hears that some sound bright (Do-Mi-Sol, Fa-La-Do) and some soft (Re-Fa-La, Mi-Sol-Ti). Idea: a chord; the stack of skips. Always sings together when complete, and once spread low to high.
- **p17 Chords for Ode to Joy (9).** Melody: first line then last line of Ode to Joy (15 notes, shown as beads). 8 chord cells under note pairs, chord glasses Home, Away, Almost. Chips: "The chord holds the tune's note"; "Last chord: Home". **4** answers. Idea: harmony; each chord must contain the strong note, then her ear picks the nicest. Home must be last.
- **p18 The Great Song (10).** Eight melody cells and four chord cells. Rules: Start on Do; Question ends away from home; End at home (Do or high Do); Answer starts like the question; No big jumps (inside each phrase); No twins in a row; Use 4 friends; The chord holds the tune's note (first note of each pair); Question chord: Almost; Last chord: Home. **180** (melody, chords) answers over 300 valid melodies. Idea: everything together, her own song. The finished song is the centre pane's tune and is added to her songs.

### 4.4 What the numbers say
- Difficulty: 1, 2, 3 | 3, 4, 5 | 4, 5, 6 | 6, 7, 7 | 7, 8, 8 | 7, 9, 10. Each chapter starts a little easier than the last ends, because it adds a new control or idea.
- Puzzles with many answers (discovery): p02 (140), p09 (27,085), p13 (8), p14 (146), p16 (4), p17 (4), p18 (180). Puzzles with one answer are ear or reading tasks.
- The last two (p17, p18) ask her to match a melody to harmony and then to make both together, under rules that interact. An adult has to stop and think about why Fa must sit in Away.

### 4.5 The generated tables
| Id | Ch | Kind | Diff | The one new idea | Solutions (counted) | Stored solution |
|---|---|---|---|---|---|---|
| `p01` | 1 | sort | 1 | high and low | 1 | `[0,2,4]` |
| `p02` | 1 | rule | 2 | a staircase goes up or down | 140 | `{"notes":[1,3,4,6]}` |
| `p03` | 1 | sort | 3 | eight steps make a scale | 1 | `[0,1,2,3,4,5,6,7]` |
| `p04` | 2 | echo | 3 | echo: listen, then answer | 1 | `{"notes":[4,2,4,2]}` |
| `p05` | 2 | echo | 4 | melody has a shape: steps and skips | 1 | `{"notes":[2,1,0,1,2,2,2]}` |
| `p06` | 2 | echo | 5 | a whole phrase by ear | 1 | `{"notes":[2,2,3,4,4,3,2,1]}` |
| `p07` | 3 | echo | 4 | long and short | 1 | `{"notes":[0,0,4],"lens":[1,1,2]}` |
| `p08` | 3 | echo | 5 | a known tune, long and short | 1 | `{"notes":[0,0,4,4,5,5,4],"lens":[1,1,1,1,1,1,2]}` |
| `p09` | 3 | rule | 6 | fill a bar of eight beats your own way | 27085 | `{"notes":[0,2,4,3,5,4,0],"lens":[1,1,1,1,2,1,1]}` |
| `p10` | 4 | read | 6 | lines and spaces: the staff | 1 | `{"notes":[2,4,6]}` |
| `p11` | 4 | write | 7 | write what you hear | 1 | `{"notes":[0,1,2,1,0]}` |
| `p12` | 4 | read | 7 | read a whole tune you have never heard | 1 | `{"notes":[0,2,4,7,6,4,2,0]}` |
| `p13` | 5 | order | 7 | phrases: the tune in pieces | 8 | `{"order":[0,1,2,3,4,5,6,7]}` |
| `p14` | 5 | rule | 8 | question and answer | 146 | `{"notes":[0,1,2,4,0,2,1,0]}` |
| `p15` | 5 | clue | 8 | deduce the order from clues | 1 | `{"notes":[2,0,5,4]}` |
| `p16` | 6 | chord | 7 | a chord: skip, skip | 4 | `{"notes":[0,2,4]}` |
| `p17` | 6 | harmonise | 9 | choose the chord that holds the melody | 4 | `{"chords":["I","IV","I","I","I","V","V","I"]}` |
| `p18` | 6 | great | 10 | compose the Great Song | 180 (over 300 melodies) | `{"notes":[0,2,4,6,0,1,2,0],"chords":["I","V","I","I"]}` |


### 4.6 The data (copy of `docs/design/puzzles.mjs`, first part)
```js
// Twinkle Tunes puzzle data. Degrees: 0=Do(C4) 1=Re 2=Mi 3=Fa 4=Sol 5=La 6=Ti 7=Do'(C5).
export const CHORDS = { I: [0, 2, 4], IV: [3, 5, 0], V: [4, 6, 1] };
const pc = (n) => ((n % 7) + 7) % 7;

export const PHRASES = {
  jingle: [
    [2, 2, 2, 2, 2, 2],
    [2, 4, 0, 1, 2],
    [3, 3, 3, 3, 3, 2, 2, 2, 2],
    [2, 1, 1, 2, 1, 4],
    [2, 2, 2, 2, 2, 2],
    [2, 4, 0, 1, 2],
    [3, 3, 3, 3, 3, 2, 2, 2, 2],
    [4, 4, 3, 1, 0],
  ],
  odeA: [2, 2, 3, 4, 4, 3, 2, 1],
  odeD: [0, 0, 1, 2, 1, 0, 0],
};

export const PUZZLES = [
  // ---- Chapter 1: The Porch -------------------------------------------------
  { id: 'p01', chapter: 1, n: 1, kind: 'sort', diff: 1, idea: 'high and low',
    tray: [0, 2, 4], start: [4, 0, 2], dir: 'up', feedback: 'slot',
    solution: [0, 2, 4] },
  { id: 'p02', chapter: 1, n: 2, kind: 'rule', diff: 2, idea: 'a staircase goes up or down',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 4, rules: [{ t: 'monotone' }], feedback: 'whole',
    solution: { notes: [1, 3, 4, 6] }, solution2: { notes: [7, 5, 2, 0] } },
  { id: 'p03', chapter: 1, n: 3, kind: 'sort', diff: 3, idea: 'eight steps make a scale',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], start: [3, 7, 1, 5, 0, 6, 2, 4], dir: 'up', feedback: 'slot',
    solution: [0, 1, 2, 3, 4, 5, 6, 7] },
  // ---- Chapter 2: The Bell Tower -------------------------------------------
  { id: 'p04', chapter: 2, n: 1, kind: 'echo', diff: 3, idea: 'echo: listen, then answer',
    tray: [0, 2, 4], target: [4, 2, 4, 2], ghost: false, feedback: 'slot',
    solution: { notes: [4, 2, 4, 2] } },
  { id: 'p05', chapter: 2, n: 2, kind: 'echo', diff: 4, idea: 'melody has a shape: steps and skips',
    tray: [0, 1, 2], target: [2, 1, 0, 1, 2, 2, 2], ghost: true, feedback: 'slot',
    solution: { notes: [2, 1, 0, 1, 2, 2, 2] } },
  { id: 'p06', chapter: 2, n: 3, kind: 'echo', diff: 5, idea: 'a whole phrase by ear',
    tray: [1, 2, 3, 4], target: [2, 2, 3, 4, 4, 3, 2, 1], ghost: false, feedback: 'whole',
    solution: { notes: [2, 2, 3, 4, 4, 3, 2, 1] } },
  // ---- Chapter 3: The Cloister Garden --------------------------------------
  { id: 'p07', chapter: 3, n: 1, kind: 'echo', diff: 4, idea: 'long and short',
    tray: [0, 4], target: [0, 0, 4], targetLens: [1, 1, 2], ghost: false, beats: 4, feedback: 'slot',
    solution: { notes: [0, 0, 4], lens: [1, 1, 2] } },
  { id: 'p08', chapter: 3, n: 2, kind: 'echo', diff: 5, idea: 'a known tune, long and short',
    tray: [0, 3, 4, 5], target: [0, 0, 4, 4, 5, 5, 4], targetLens: [1, 1, 1, 1, 1, 1, 2], ghost: false, beats: 8, feedback: 'whole',
    solution: { notes: [0, 0, 4, 4, 5, 5, 4], lens: [1, 1, 1, 1, 1, 1, 2] } },
  { id: 'p09', chapter: 3, n: 3, kind: 'rule', diff: 6, idea: 'fill a bar of eight beats your own way',
    tray: [0, 1, 2, 3, 4, 5], beats: 8, rules: [
      { t: 'fillBeats' }, { t: 'starts', in: [0] }, { t: 'ends', in: [0] }, { t: 'noRepeat' },
      { t: 'needLong', min: 1 }, { t: 'needShort', min: 2 },
    ], feedback: 'whole',
    solution: { notes: [0, 2, 4, 3, 5, 4, 0], lens: [1, 1, 1, 1, 2, 1, 1] } },
  // ---- Chapter 4: The Organ Loft -------------------------------------------
  { id: 'p10', chapter: 4, n: 1, kind: 'read', diff: 6, idea: 'lines and spaces: the staff',
    tray: [1, 2, 3, 4, 5, 6], target: [2, 4, 6], feedback: 'slot',
    solution: { notes: [2, 4, 6] } },
  { id: 'p11', chapter: 4, n: 2, kind: 'write', diff: 7, idea: 'write what you hear',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], target: [0, 1, 2, 1, 0], feedback: 'whole',
    solution: { notes: [0, 1, 2, 1, 0] } },
  { id: 'p12', chapter: 4, n: 3, kind: 'read', diff: 7, idea: 'read a whole tune you have never heard',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], target: [0, 2, 4, 7, 6, 4, 2, 0], feedback: 'whole',
    solution: { notes: [0, 2, 4, 7, 6, 4, 2, 0] } },
  // ---- Chapter 5: The Crypt of Echoes --------------------------------------
  { id: 'p13', chapter: 5, n: 1, kind: 'order', diff: 7, idea: 'phrases: the tune in pieces',
    shards: PHRASES.jingle, start: [5, 2, 7, 0, 3, 6, 1, 4], feedback: 'whole',
    solution: { order: [0, 1, 2, 3, 4, 5, 6, 7] } },
  { id: 'p14', chapter: 5, n: 2, kind: 'rule', diff: 8, idea: 'question and answer',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 8, rules: [
      { t: 'starts', in: [0] }, { t: 'at', i: 3, in: [1, 4, 6] }, { t: 'at', i: 7, in: [0, 7] },
      { t: 'same', i: 4, j: 0 }, { t: 'maxLeap', k: 2, phraseLen: 4 }, { t: 'distinctMin', min: 3 },
    ], feedback: 'whole',
    solution: { notes: [0, 1, 2, 4, 0, 2, 1, 0] } },
  { id: 'p15', chapter: 5, n: 3, kind: 'clue', diff: 8, idea: 'deduce the order from clues',
    tray: [0, 2, 4, 5], slots: 4, rules: [
      { t: 'before', a: 2, b: 4 }, { t: 'adjacent', a: 4, b: 5 }, { t: 'notAt', a: 5, i: 3 },
      { t: 'firstLowerThanLast' }, { t: 'notAt', a: 0, i: 0 },
    ], feedback: 'whole',
    solution: { notes: [2, 0, 5, 4] } },
  // ---- Chapter 6: The Great Nave -------------------------------------------
  { id: 'p16', chapter: 6, n: 1, kind: 'chord', diff: 7, idea: 'a chord: skip, skip',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 3, rules: [{ t: 'stacked', gap: 2 }], feedback: 'whole',
    solution: { notes: [0, 2, 4] } },
  { id: 'p17', chapter: 6, n: 2, kind: 'harmonise', diff: 9, idea: 'choose the chord that holds the melody',
    melody: [...PHRASES.odeA, ...PHRASES.odeD], chordCount: 8, choices: ['I', 'IV', 'V'],
    rules: [{ t: 'strongInChord' }, { t: 'lastChord', is: 'I' }], feedback: 'whole',
    solution: { chords: ['I', 'IV', 'I', 'I', 'I', 'V', 'V', 'I'] } },
  { id: 'p18', chapter: 6, n: 3, kind: 'great', diff: 10, idea: 'compose the Great Song',
    tray: [0, 1, 2, 3, 4, 5, 6, 7], slots: 8, chordCount: 4, choices: ['I', 'IV', 'V'], rules: [
      { t: 'starts', in: [0] }, { t: 'at', i: 3, in: [1, 4, 6] }, { t: 'at', i: 7, in: [0, 7] },
      { t: 'same', i: 4, j: 0 }, { t: 'maxLeap', k: 3, phraseLen: 4 }, { t: 'noRepeat' },
      { t: 'distinctMin', min: 4 }, { t: 'strongInChord' },
      { t: 'chordIs', i: 1, is: 'V' }, { t: 'chordIs', i: 3, is: 'I' },
    ], feedback: 'whole',
    solution: { notes: [0, 2, 4, 6, 0, 1, 2, 0], chords: ['I', 'V', 'I', 'I'] } },
];
```

## 5. What she builds, and free play

### 5.1 The rose window
One SVG drawing (`view/rose.js`), `viewBox 0 0 600 600`, centred at (300, 300), used in the resting scene (large), the Window screen (largest), the pane card (medium) and the Window button (icon, simplified to 7 shapes). Geometry is polar; the first wedge starts at the top and runs clockwise.
| Part | Radii (viewBox units) | Count | Meaning |
|---|---|---|---|
| Heart | 0 to 68 | 1 | The Great Song (p18's melody). Lit by the ending, not by p18 itself. |
| Petals | 70 to 150 | 6, one per wedge, 60 degrees each, centred in the wedge | The first puzzle of each chapter. |
| Lights | 152 to 250 | 12, two per wedge, 30 degrees each | The second and third puzzle of each chapter. |
| Border cells | 254 to 292 | 16, 22.5 degrees each, starting at the top | Her own songs (5.5). |
| Corner quatrefoils | in the four corners of the square stone frame (a 600 square around the circle with a pointed top added) | 4 | The mended friends of Chapters 2, 3, 4, 5 (top-left, top-right, bottom-right, bottom-left). |
Wedge `c` (1 to 6) holds the panes of Chapter `c`: petal = puzzle `n=1`, outer light on the left = `n=2`, outer light on the right = `n=3`. Unlit panes are dark glass (`#171627`) with lead and a faint sheen; no padlocks, no numbers, no outline hints.

### 5.2 A lit pane records her answer
A lit pane is drawn from what she actually built (`save.done[pid]`), so every window is different:
- Glass colour: the glass colour of the creature of her last note (sort puzzles: of the highest creature; chord puzzles: a trefoil of its three creature colours; order: the colour of the last shard's last note; p18: all four chord colours as quarters).
- A bright thread across the pane: her melody as a polyline (time left to right, pitch up), `#FFF6D8`, 3 px, with a 4 px soft glow. For `sort` and `order` the thread is the final sorted staircase or the tune. For long notes the thread has a thicker stretch.
- When the pane is tapped it sings her answer (`work.notes`, `work.lens`; chords as soft triads) and glows on each note.
Replaying a puzzle from the Window is allowed (the card shows **Play again**, 84 x 84); finishing it again replaces the pane's recorded answer with the new one. Quitting midway changes nothing.

### 5.3 The Window screen (visit any time)
Reached from the Window button, the resting scene's **Stay and look**, or the ending. Full-bleed nave wall with the rose window at about 74 percent of the shorter screen side, the stone floor below with its coloured spill, Pip on a candle sconce. Tap a lit pane to hear it (and see the pane card's thread); tap a dark pane: it only shimmers once, nothing is said. Buttons (84 x 84, labelled): **Free play**, **Play again** (appears with a lit puzzle pane selected), **Back** (to wherever she came from). Home is in its usual corner.

### 5.4 The friends who waited: mending songs
Tapping the waiting friend in a resting scene plays its song (notes `[degrees]`, last note 2 beats, others 1; bpm 84), the friend glows, Audrey says `rest.thanks`, and its corner quatrefoil lights in its glass colour.
| Chapter | Friend | Song |
|---|---|---|
| 2 | Hare | `[2,2,4,2]` |
| 2 | Wren | `[6,7,6,4]` |
| 3 | Fox | `[3,5,3,0]` |
| 3 | Hedgehog | `[1,0,1,2]` |
| 4 | Owl | `[4,4,2,4]` |
| 4 | Robin | `[5,4,5,7]` |
| 5 | Badger | `[0,2,0,4]` |
| 5 | Bat | `[7,6,7,5]` |
Which pair is loud and which soft: Hare loud / Wren soft; Fox loud / Hedgehog soft; Owl loud / Robin soft; Badger loud / Bat soft. The one she did not choose first is the one who waited. Her choice is stored as `choices.c2` to `c5` (section 8); an unchosen chapter (for example a save from an interrupted run) shows no waiting friend.

### 5.5 Free play (open from the first minute; Free play button on the title and in the Window)
A scene of its own: the great nave at night, with *her* rose window on the wall behind (so it is always the one she built). Three tabs along the bottom are picture buttons (84 x 84 plus label): **Play**, **Loom**, **Carols**. The Choir of eight stands on perches in every tab.
- **Play.** Eight creatures, each a big touch target (at least 84 px wide, 110 px tall). Touch and hold sustains the note (held voices as today); several fingers at once play chords. Each note sends a pulse of coloured light up to the lit panes of that colour (and a shaft of coloured light on the floor if none is lit). Voice selector: five round glass buttons for the instruments of section 7. No scoring.
- **Loom.** A leaded loom of 16 beats on two staves (8 beats each), the height board of Chapter 4. Tap a creature: it adds a bead at the cursor; Short/Long stones and the flip-on-tap work as in Chapter 3; Undo, Clear (a small broom icon, asks nothing, can be undone once with Undo), **Sing it** and **Keep it** (appears after 3 or more notes). Keeping makes a new small pane in the border ring, with the same glass-and-thread drawing as puzzle panes, in order. 16 songs fit. When the ring is full, **Keep it** says `free.full` and she taps a border pane to replace; the replaced pane is simply overwritten (the replaced song is not recoverable; the voice says it plainly in `free.full`, no scare).
- **Carols.** The ten public-domain tunes of the old game (below) on four shelves named Dawn, Day, Sunset and Night. A shelf shows three glass medallions. Choosing a tune: the Lamp plays the phrase, the creatures light in order, she echoes by tapping them; wrong taps are simply their own sound. A **Take turns** toggle (two lamps, amber and cobalt) alternates phrases between two players. A finished tune lights its medallion's border; nothing else changes.
Carols (id, degrees unchanged from `songs.js`): `star`, `lamb`, `boat`, `buns`, `bridge`, `frere`, `oldman`, `joy`, `bells`, `lullaby`. `farm` and `moon` are removed.
Free play has no goal and no end; the Home button is always there.

### 5.6 Keeping and finding it again
Every action that changes her window, songs, progress or choices autosaves (section 8). Title shows **Continue** with a small picture of where she is (the chapter's place in a lead-framed vignette and the chapter name in Andika). The Window and Free play never need a story save to exist.
