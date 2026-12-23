# Twinkle Tunes: design document

Binding inputs: `sparkle-studio/docs/BIBLE.md` and the `twinkle-tunes` brief in `BRIEFS.md`. This document turns them into a build plan.
One strong engineer can build the game from this file alone. Where this file gives a number, a hex, a word or a line, use it as written.
The companion scripts that once lived in `docs/design/` (verify, lint-lines, layout) were folded into the tests: `test/puzzles.test.js` and `test/solve.test.js` (puzzle data and solvability), `test/lines.test.js` (every spoken line), `test/layout.test.js` (the layout rectangles). Only `docs/design/art/` (reference drawings) remains.
The data now lives in `src/games/twinkle-tunes/data/` (`puzzles.js`, `lines.js`, `carols.js`, `creatures.js`, `chapters.js`) and is the source of sections 2 and 4.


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
| The two calling friends of a choice scene each stand in a pointed stone recess with a plinth and a name plaque: the loud friend's recess is lit hard in its own glass colour and pulses quickly, the soft friend's is a candle's worth of the same colour and breathes slowly. The friends are 190 px (landscape), 170 px (portrait) and 110 px (phone).

**The eight singers** | Glass animals. | Badger, Hedgehog, Hare, Fox, Owl, Robin, Wren, Bat. |

| # | Creature | Note | Solfège (spoken) | Letter | Glass | Hex | Pips |
|---|---|---|---|---|---|---|---|
| 0 | Badger | C4 | Do ("doh") | C | ruby | `#C8203A` | 1 |
| 1 | Hedgehog | D4 | Re ("ray") | D | amber | `#E8891A` | 2 |
| 2 | Hare | E4 | Mi ("mee") | E | topaz | `#F2C21E` | 3 |
| 3 | Fox | F4 | Fa ("fah") | F | emerald | `#1E9A5A` | 4 |
| 4 | Owl | G4 | Sol ("soh") | G | cobalt | `#2457C9` | 5 |
| 5 | Robin | A4 | La ("lah") | A | violet | `#7B3FC4` | 6 |
| 6 | Wren | B4 | Ti ("tee") | B | rose | `#C23A8E` | 7 |
| 7 | Bat | C5 | Do (high) | C | moonstone | `#EDE6D0` | 8 (a second ring: the octave) |

Each creature is told apart three ways, never by colour alone: its silhouette, its row of pips (one to eight small lead dots on its plinth: the scale degree), and its height on the perches. Letter names come in Chapter 4 (`c4.letters`, said right after `c4.staff`): from then on every name tag reads "Do · C" and beads on the staff carry their letter beneath them. Before Chapter 4 only Do Re Mi are shown.
All eight sing in C major pitches `261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25` Hz (`degreeFreq` in the current `music.js` already does this).

### 2.2 The six chapters
Each chapter has its own place, time, weather, light and a new idea. Dawn to night, one day, then the morning after.

| Ch | Place | Time and weather | Light source | New idea | Big word (said in one sentence) | Pair she chooses between (loud / soft) | Panes it lights |
|---|---|---|---|---|---|---|---|
| 1 | The porch | Dawn, last drizzle clearing | low grey-gold sun, wet stone | high and low, order by pitch | scale = ladder; octave = Do to Do, eight notes | none (she wakes all eight) | wedge 1 |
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
4. **Mending.** In the resting scene the waiting friend wiggles softly. If she taps it, it sings a short song of its own (table 5.4), Audrey says she is glad she listened, and that friend's corner quatrefoil of the window frame lights in its glass colour (5.1). It is optional, never nagged, equal to the other choices, and it is a good act that repairs any "wrong" choice (there is none, but she can still repair).
5. **The ending is stillness.** In the last scene she does nothing but listen; the village, the window and her own songs sing to her.

### 2.4 Scene script (order of play)
- **Title** (not story): living illustration; buttons Begin/Continue, New game, Free play; corner button Grown-ups.
- **Opening** (7 pages, tap to turn, skippable): `open.1` to `open.7`. After `open.6`, Pip appears; `open.pip` is shown with it. Page art in 6.4.
- **Chapter 1.** Porch scene. `c1.1`, `c1.2`, `c1.3`. Eight dull glass lumps; tapping one wakes that creature (it sings, its name line plays: `c1.badger` and so on; `c1.bat` then `c1.octave` for the Bat). Three awake brings the big **Go** button (`c1.go`); the remaining singers wake with their name lines at the first puzzle that uses them (p02 uses all eight). Puzzles p01 to p03. Resting scene with `c1.rest` then `c1.scale`.
- **Chapter 2.** Tower. `c2.1`, choice (`c2.2`, `c2.2b`, then `c2.first`), `c2.step` before p04 (Pip hops one friend at a time, then over one friend, along the Choir). Puzzles p04 to p06; after p06, `p06.name`. Resting scene `c2.rest`.
- **Chapter 3.** Garden. `c3.1`, choice (`c3.2`, `c3.2b`, `c3.first`), `c3.beat` before p07. Puzzles p07 to p09. Resting `c3.rest`.
- **Chapter 4.** Loft. `c4.1`, choice, `c4.staff`, `c4.letters` and `c4.clef` before p10 while the lead lines turn into a staff (6.10). Puzzles p10 to p12. Resting `c4.rest`.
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
| `c1.bat` | n | Bat sings Do again, but much higher. |
| `c1.octave` | n | Do to Do, eight notes in all, is an octave. |
| `c1.go` | a | Pip, shall we put them in order? |
| `p01.ask` | n | Line them up on the steps. Lowest sound first. |
| `p01.done` | n | Low, middle, high. A pane of the window glows. |
| `p02.ask` | n | Build a staircase of four. Go up, or go down. |
| `p02.done` | n | Your staircase rings out. Another pane glows. |
| `p03.ask` | n | Now all eight, from the lowest to the highest. |
| `p03.done` | n | Eight notes, like a ladder. That is a scale. |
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
| `c4.letters` | n | Each friend has a letter too. Do is C, Re is D. |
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
| `new.ask` | n | Start the story again? Your own songs stay safe. |
| `window.1` | n | Tap a pane to hear the tune you made. |

## 3. Core interaction

### 3.1 The material
Three things are always on a puzzle screen.
1. **The Board**: a pane-shaped light box in the place's wall. It holds the slots (a row, a staircase, a staff or a chord tower, depending on kind, 3.7) and the rule chips.
2. **The Choir**: the creatures that this puzzle uses, on glass perches along the bottom. They are the pieces. Creatures are an unlimited supply: touching one sings it and offers a copy.
3. **The Lamp** (Audrey's lantern): she holds it; it is a button. It plays the puzzle's target tune and reads its ask line. For a puzzle with no target tune it only reads the ask line and the rule chips aloud.

Controls, each 84 x 84 px with a label of 15 px or more beneath, in this order: **Lamp** (Listen), **Sing it**, **Undo**, **Hint**. In landscape they form a 2 x 2 block in the free column left of the board; in portrait and phone they form a row under the board (rectangles in 6.4). Top row: **Home** (always top-left, 84 x 84, same place on every screen), the chapter title (lettered into the scene's stone, not a box), **Window** (rose icon, 72 x 72) and **Sound** (72 x 72) top-right. All targets 64 px or more.

### 3.2 Placing: drag and tap both work
One rule set, no modes:
- **Tap a creature in the Choir**: it sings and hops; if the board has a cursor slot (the next empty slot, shown by a soft pulsing ring) a jewel copy of that creature flies into it (160 ms ease-out). The cursor then moves to the next empty slot.
- **Drag a creature onto a slot**: pointer events, a jewel follows the finger with a 12 px lift shadow. Releasing within 56 px of a slot's centre (plus the 18 px `SLOP` from `kit/touch.js`) snaps it there (nearest centre wins). Releasing anywhere else sends it home with a soft hop. No penalty.
- **Tap a slot**: moves the cursor there. Tapping the creature then fills it.
- **Replace**: placing on a filled slot swaps the jewel; the old one dissolves quietly.
- **Take away**: drag a placed jewel off the board, or press **Undo** (removes the last placement; repeatable back to empty). Long-press is never needed.
- **Sort puzzles (steps)**: the creatures already stand on steps. Drag one onto another's step to swap, or tap one (halo) and tap another to swap. The lifted creature sings.
- **Beats mode (Chapter 3 only)**: two glass stones beside the Choir, **Short** and **Long** (84 x 84, labelled, a short and a long glass bar as icons), exactly one pressed. It sets the length of the next jewel. Tapping a *placed* jewel flips its length (short is 1 slot wide, long is 2 slots wide and the next slot is covered), with a small stretch animation. Nothing else in the game needs this gesture.
- **Staff placement (`write`, p11 in 4.3)**: tap a column to make a bead; ▲ ▼ buttons (84 x 84, labelled "Up" and "Down") move the selected bead one row and play the new note; drag also works.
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

### 3.6b Playback tempo
Targets and arrangements play at **96 bpm** (one beat is 0.625 s), a note of `lens` beats lasting that many beats, 40 ms of silence at each note's end. `order` shards (p13) play with the beats and 126 bpm of the `bells` carol; p17's melody uses the beats of the `joy` carol (phrase 1 then phrase 4) at 108 bpm, and each chord sounds softly under its pair for the pair's beats. Chord stacks (p16) play together for 1.2 s. In beats mode a soft tick marks each beat. The Lamp, Sing it and the success sequence all use these rules.

### 3.7 Boards per kind (what the slots look like)
Slot size at the landscape reference is 96 x 96 px for up to 6 slots and 76 x 76 px for 7 or 8 (never below 64 after scaling by the layout unit `u`, 6.4).
| Kind | Board | Slots | Cursor | Notes |
|---|---|---|---|---|
| `sort` | **Steps**: a little stone stair rising left to right, one perch per step. | N steps, creatures stand on them. | none | The thread of 3.4. |
| `echo` (no ghost) | **Row**: a leaded row of arched cells. | one per note (or per beat in beats mode). | next empty | Jewels are glass cabochons with the creature's face, pips below. |
| `echo` (ghost) | **Height board**: the staff area is a plain vertical field of 8 faint rows; hollow target beads. | one column per note. | next empty | Placed jewel animates to its own pitch row in its column. |
| `read` | **Staff** (the parchment reaches below Do, `parchment()` in `logic/staff.js`, so no head is ever cut by its edge; a writing board lets the staff grow to 24 px a step to fill its board): five lead lines drawn across (one short ledger stub under the staff for Do; Re hangs below the bottom line), target note-heads in dark glass, one column each. | one slot under each column. | next empty | The placed creature's bead appears at *its* pitch on the staff in that column; right = it fills the dark head. |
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
Each chip is a 44 px tall lead-framed glass lozenge (not a button): a small picture (creatures, arrows, a door) and a word of 16 px. The check mark is a small gold badge on the chip's corner, so it adds no width. Six or more chips (only p18) stand in two even columns of 38 px chips with a word of 15 px, and the last, longest chip runs across both; `test/chips.test.js` keeps every rule on exactly one chip and every word short enough for half the board. Related rules share one chip, which is *kept* only when all its rules are kept (amber ring and a check mark, so not colour alone); otherwise it is *open* (plain, no mark). No puzzle shows more than 7 chips.
| Chip words | Picture | Rules `t` it covers |
|---|---|---|
| Up or down | two arrows, up and down | `monotone` (p02) |
| Start and end on Do | Badger's face, an arrow in, a little door | `starts [0]`, `ends [0]` or `at i=7 in 0,7` (p09, p14, p18) |
| Question ends away from home | a question mark over a window | `at i=3 in 1,4,6` |
| Answer starts like the question | two matching jewels | `same 4,0` |
| Steps and skips only | a step and a skip | `maxLeap 2` |
| No big jumps, no twins | a short hop, two crossed jewels | `maxLeap 3` with `noRepeat` (p18); `noRepeat` alone reads "No twins in a row" (p09) |
| Use 3 friends / Use 4 friends | three or four mixed jewels | `distinctMin` |
| Fill 8 beats | eight beat dots | `fillBeats` |
| A long note | a long bar | `needLong` |
| Two short notes | two short bars | `needShort` |
| Hare comes before Owl | the two faces and an arrow | `before` |
| Owl sits beside Robin | two faces touching | `adjacent` |
| Robin is not last / Badger is not first | a face with a crossed perch | `notAt` |
| Ends higher than it starts | a low and a high jewel | `firstLowerThanLast` |
| Each skips one friend | three stacked jewels | `stacked` |
| The chord holds the tune's note | a note bead inside a chord glass | `strongInChord` (the first note of each pair is one of the chord's three) |
| Question chord Almost, last chord Home | two chord glasses | `chordIs` (p18); `lastChord` alone reads "Last chord: Home" (p17) |
Chips per puzzle: p02 1; p09 5 (Fill 8 beats, Start and end on Do, No twins in a row, A long note, Two short notes); p14 5 (Start and end on Do, Question ends away from home, Answer starts like the question, Steps and skips only, Use 3 friends); p15 5; p16 1; p17 2; p18 7 (Start and end on Do, Question ends away from home, Answer starts like the question, No big jumps no twins, Use 4 friends, The chord holds the tune's note, Question chord Almost last chord Home).

### 4.2 The three chords
Chord glasses are named for how they feel, with the music name in the grown-ups note. `I` **Home** (Do Mi Sol: Badger, Hare, Owl), `IV` **Away** (Fa La high-Do: Fox, Robin, Bat), `V` **Almost** (Sol Ti Re: Owl, Wren, Hedgehog). A chord's glass shows its three creatures stacked, its word, and it sounds the three notes together (soft, 0.9 s) when touched. Only these three exist in the game.

### 4.3 The puzzles, one by one
Each entry: what she sees and does, the one new idea, why that difficulty.

**Chapter 1, the porch (hold everything still but pitch).**
- **p01 Low to High (1).** Board: Steps, 3 steps; Owl, Badger, Hare stand on steps 1, 2, 3 (`start [4,0,2]`). She taps each to hear it and swaps them until the lowest is on the lowest step. Idea: high and low. Solution unique `[0,2,4]`. Each step glows as its creature settles (`feedback: slot`).
- **p02 A Staircase of Four (2).** Row of 4 cells, all eight creatures in the Choir (the ones not yet awake wake now, in order, each with its name line; the whole intro can be skipped by tapping). One chip: "Up or down". She may build any strictly rising or strictly falling run of four (**140** answers). A ribbon joins the jewels; it glows gold when the four make a staircase. Idea: a melody can go up or down, and she chooses. Discovery: she finds that skipping friends still makes a staircase.
- **p03 The Whole Ladder (3).** Steps with all eight creatures, shuffled `[3,7,1,5,0,6,2,4]`. Lowest first. When done the scale rises, then Bat's top Do shimmers with Badger's (same name, higher: the octave, Do to Do in eight notes). Idea: a scale.

**Chapter 2, the bell tower (echo, and a melody has a shape).**
- **p04 The Cuckoo Call (3).** Row of 4, Choir Badger, Hare, Owl. Target `[4,2,4,2]`, plays on arrival with Audrey listening. She answers by ear, slot feedback. Idea: echo (listen, then answer); the Owl-to-Hare move is the first skip. Unique.
- **p05 Beads at Their Heights (4).** Height board. Hollow beads float at heights for `[2,1,0,1,2,2,2]` (the first line of Mary Had a Little Lamb, not named). Choir Badger, Hedgehog, Hare. She places each creature under its bead. Idea: a melody has a shape; height on the board is pitch. Unique, slot feedback, ghost on.
- **p06 The Whole Tune by Ear (5).** Row of 8, Choir Hedgehog, Hare, Fox, Owl. Target `[2,2,3,4,4,3,2,1]` (the first line of Ode to Joy), no ghost, whole feedback. After it, `p06.name`. Idea: hold a whole phrase in the ear.

**Chapter 3, the cloister garden (long and short).**
- **p07 Short, Short, Long (4).** Four beat columns, Choir Badger and Owl, Short/Long stones. Target notes `[0,0,4]`, lens `[1,1,2]`. The Lamp plays with four soft drip ticks marking the beats, lit as dots under the columns. Idea: a note can be one beat or two. Unique.
- **p08 Twinkle, Long and Short (5).** Eight beat columns, Choir Badger, Fox, Owl, Robin. Target `[0,0,4,4,5,5,4]`, lens `[1,1,1,1,1,1,2]` (first line of Twinkle Twinkle). Not named until she is done (`done` line is generic). Unique; she knows the tune, so listening is joined by memory.
- **p09 Eight Beats Your Own Way (6).** Eight beat columns, Choir Badger to Robin, five chips: "Fill 8 beats", "Start and end on Do", "No twins in a row", "A long note", "Two short notes". **27,085** answers (by script). Idea: now it is hers; the rules are the frame, the tune is her choice. The chosen tune is the pane's thread.

**Chapter 4, the organ loft (the staff).** The lead lines of the board turn into a staff (6.10). Even degrees sit on lines, odd degrees in spaces (Do on its own little ledge below, Re hanging below the bottom line). Mnemonic shown once in the grown-ups note only.
- **p10 Who Lives Here? (6).** Staff with three dark heads on lines, `[2,4,6]`. Choir Re to Ti. She puts a creature under each head; its bead rises to its own place on the staff in that column and fills the head if right. Idea: lines and spaces; reading. Unique, slot feedback.
- **p11 Write It Down (7).** The Lamp plays Do Re Mi Re Do. Empty staff of 5 columns. She taps a column, a bead appears at Do's place, and ▲ ▼ move it; each move sings the new note. Whole feedback. Idea: writing music; the staff as a map from ear to eye. Unique.
- **p12 Pip's Arch (7).** An unheard tune on the staff `[0,2,4,7,6,4,2,0]`; no Lamp sound until she is done. Choir all eight. She reads and fills; when complete it sings, and she learns by ear whether she read well. Idea: sight-reading including a ledger line (Do) and a space on top (high Do). Unique.

**Chapter 5, the crypt of echoes (phrases, question and answer, deduction).**
- **p13 The Shattered Song (7).** Eight glass shards, each one phrase of Jingle Bells (data in the file), shelf order `[5,2,7,0,3,6,1,4]`. Seam strip below. She hears each shard by tapping and orders them. Phrases 1/5, 2/6 and 3/7 are identical, so there are **8** valid orders. Idea: a tune is built of phrases that repeat.
- **p14 Question and Answer (8).** Row of 8 cells in two groups of four with a gap between. Five chips: Start and end on Do; Question ends away from home (Re, Sol or Ti); Answer starts like the question; Steps and skips only (inside each phrase); Use 3 friends. **146** answers. Lines `p14.ask`, `p14.ask2`. Idea: a question leans away from home and an answer comes home. She hears whether her tune feels asked and answered.
- **p15 Four in a Row (8).** Clue chips: Hare comes before Owl; Owl beside Robin; Robin is not last; Ends higher than it starts; Badger is not first. Four friends, Choir Badger, Hare, Owl, Robin. **1** answer, `[2,0,5,4]` (Hare, Badger, Robin, Owl). Idea: deduction; she may tap creatures at any time to hear how a chosen order sounds.

**Chapter 6, the great nave (chords and composing).**
- **p16 Stack Three (7).** Tower of 3. Chip: "Each skips one friend". The four answers are Do-Mi-Sol, Re-Fa-La, Mi-Sol-Ti, Fa-La-Do (**4** answers); she hears that some sound bright (Do-Mi-Sol, Fa-La-Do) and some soft (Re-Fa-La, Mi-Sol-Ti). Idea: a chord; the stack of skips. Always sings together when complete, and once spread low to high.
- **p17 Chords for Ode to Joy (9).** Melody: first line then last line of Ode to Joy (15 notes, shown as beads). 8 chord cells under note pairs, chord glasses Home, Away, Almost. Chips: "The chord holds the tune's note"; "Last chord: Home". **4** answers. Idea: harmony; each chord must contain the strong note, then her ear picks the nicest. Home must be last.
- **p18 The Great Song (10).** Eight melody cells and four chord cells. Seven chips: Start and end on Do (Do or high Do at the end); Question ends away from home; Answer starts like the question; No big jumps, no twins (jumps limited inside each phrase); Use 4 friends; The chord holds the tune's note (first note of each pair); Question chord Almost, last chord Home. **180** (melody, chords) answers over 300 valid melodies. Idea: everything together, her own song. The finished song is the centre pane's tune and is added to her songs.

### 4.4 What the numbers say
- Difficulty: 1, 2, 3 | 3, 4, 5 | 4, 5, 6 | 6, 7, 7 | 7, 8, 8 | 7, 9, 10. Each chapter starts a little easier than the last ends, because it adds a new control or idea.
- Puzzles with many answers (discovery): p02 (140), p09 (27,085), p13 (8), p14 (146), p16 (4), p17 (4), p18 (180). Puzzles with one answer are ear or reading tasks.
- The last two (p17, p18) ask her to match a melody to harmony and then to make both together, under rules that interact. An adult has to stop and think about why Fa must sit in Away.

### 4.5 The generated tables
| Id | Ch | Kind | Diff | The one new idea | Solutions (counted) | Stored solution |
|---|---|---|---|---|---|---|
| `p01` | 1 | sort | 1 | high and low | 1 | `[0,2,4]` |
| `p02` | 1 | rule | 2 | a staircase goes up or down | 140 | `{"notes":[1,3,4,6]}` |
| `p03` | 1 | sort | 3 | eight notes make a scale | 1 | `[0,1,2,3,4,5,6,7]` |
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
  { id: 'p03', chapter: 1, n: 3, kind: 'sort', diff: 3, idea: 'eight notes make a scale',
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
Replaying a puzzle from the Window is allowed (the card shows **Play again**, 84 x 84). It opens the puzzle fresh in `replay` mode, kept apart from the story position: `save.replay = { puzzle, work }` while it is open, and the story fields (`chapter`, `scene`, `puzzle`, `work`) are untouched. Reloading in a replay restores it (the title shows **Continue**, which returns to the replay puzzle; the story is still where it was). Solving it again replaces the pane's recorded answer, clears `replay`, and returns to the Window (never to the next puzzle). Leaving midway changes nothing in the window.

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
Panes she has not lit are not black here: unlit glass keeps a faint memory of one of the eight friends' colours (round the window, `DREAM_GLASS` in `view/rose.js`), and every pane of a friend's colour glows while that friend sings (a held note, a Loom or Carol playback) and fades over about a second. So a new player's window answers every touch, and she meets the friend-and-colour pairing by play. Earned panes are drawn as always. This is free play only: the Window and the puzzle scenes never show unlit panes in colour, so a dark pane is never a teaser.
- **Play.** Eight creatures, each a big touch target (at least 84 px wide, 110 px tall). Touch and hold sustains the note (held voices as today); several fingers at once play chords. Each note sends a pulse of coloured light up to the lit panes of that colour (and a shaft of coloured light on the floor if none is lit). Voice selector: five round glass buttons for the instruments of section 7. No scoring.
- **Loom.** A leaded loom of 16 beats on two staves (8 beats each), the staff board of Chapter 4. Tap a creature: it adds a bead at the cursor; Short/Long stones and the flip-on-tap work as in Chapter 3; Undo, Clear (a small broom icon, asks nothing, can be undone once with Undo), **Sing it** and **Keep it** (appears after 3 or more notes). Keeping makes a new small pane in the border ring, with the same glass-and-thread drawing as puzzle panes, in order. 16 songs fit. When the ring is full, **Keep it** says `free.full` and she taps a border pane to replace; the replaced pane is simply overwritten (the replaced song is not recoverable; the voice says it plainly in `free.full`, no scare).
- **Carols.** The ten public-domain tunes of the old game (below) on four shelves named Dawn, Day, Sunset and Night. A shelf shows three glass medallions. Choosing a tune: the Lamp plays the phrase, the creatures light in order, she echoes by tapping them; wrong taps are simply their own sound. A **Take turns** toggle (two lamps, amber and cobalt) alternates phrases between two players. A finished tune lights its medallion's border; nothing else changes.
Carols (id, degrees unchanged from `songs.js`): `star`, `lamb`, `boat`, `buns`, `bridge`, `frere`, `oldman`, `joy`, `bells`, `lullaby`. `farm` and `moon` are removed.
Free play has no goal and no end; the Home button is always there.

### 5.6 Keeping and finding it again
Every action that changes her window, songs, progress or choices autosaves (section 8). Title shows **Continue** with a small picture of where she is (the chapter's place in a lead-framed vignette and the chapter name in Andika). The Window and Free play never need a story save to exist.

## 6. Art spec

Everything is drawn in code (SVG for shapes, characters, UI and the window; canvas 2D for light). No images, no emoji, no external requests. Three reference files are checked in and were screenshotted in Chrome (Metal ANGLE) and WebKit, where they look the same:
- `docs/design/art/tower-proto.html`: the same glass between two bright louvred sky openings in a dark interior (the Chapter 2 and 3 situation).
- `docs/design/art/glass-proto.html`: a lancet window with lead came, jewel glass, solder, bloom and floor spill (the recipe in 6.3).
- `docs/design/art/creatures.mjs`: constructions for the eight singers, Pip and Audrey (6.6). They are starting points. The build must go through at least four look-and-improve rounds on them and on every scene (draw, screenshot at 1024x768, 768x1024 and 390x844, look, redraw).

**Staying different from the sibling games** (checked against the other briefs): no gold-leaf vellum pages (fairy castle: gold here is only lettering and Audrey's silver-stain hair), no repeating Morris pattern or conservatory frame (greenhouse), no pale pearl or porcelain (music box: ours is dark, lit from behind, saturated), no Deco sunbursts or velvet (maestro), no flat cut-paper or print texture (shape friends, ukiyo-e, linocut). The signature is **backlit coloured glass inside heavy lead on a dark stone world**, with light spilled on the floor.

### 6.1 Palette (CSS custom properties on `.tt`)
| Token | Hex | Use |
|---|---|---|
| `--lead` | `#07060C` | lead came, character outlines, button borders |
| `--ink-0` / `--ink-1` / `--ink-2` / `--ink-3` | `#05040A` / `#0B0A14` / `#14132A` / `#1A1838` | deepest dark, night wall, unlit glass, mid wall |
| `--stone-1` / `--stone-2` / `--stone-3` | `#2A2740` / `#3E3A5C` / `#5A5580` | stone shadow, mid, lit |
| `--sheen` | `#4A4668` | the highlight line on lead and the solder |
| `--parchment` | `#F4ECD8` | text on dark, icon strokes |
| `--ruby` `--amber` `--topaz` `--emerald` `--cobalt` `--violet` `--rose` `--moon` | `#C8203A` `#E8891A` `#F2C21E` `#1E9A5A` `#2457C9` `#7B3FC4` `#C23A8E` `#EDE6D0` | the eight singers' glass (section 2.1). Each has a light and a dark tone: ruby `#FF7A7A`/`#6E0A22`, amber `#FFD27A`/`#8A4208`, topaz `#FFF09A`/`#8C6A06`, emerald `#7BE8A8`/`#0A4A2C`, cobalt `#7AA8FF`/`#0E2468`, violet `#C9A0FF`/`#341068`, rose `#FF9AD0`/`#5E0F42`, moon `#FFFFFF`/`#8E8670` |
| `--gold` | `#E2BD5F` | silver-stain gold: Audrey's hair (matches `cast.js` golden blonde), gold buttons, title lettering |
| `--teal` / `--cream` / `--navy` / `--brown` | `#1F8A8A` / `#EFE3C4` / `#1E2A52` / `#6E4A2C` | Audrey's coat, scarf, trousers, boots |
| `--skin` | `#F2D0B1` | `SKIN` from `cast.js` |
| `--candle` / `--lamp` / `--moonlight` / `--dawn` | `#FFB45A` / `#FFD27A` / `#D8E6FF` / `#F6C9A0` | light colours (6.3) |
Scene skies and walls (top to bottom gradients). Every scene is a dark stone interior or night, with bright sky only visible through openings, so the lead-and-glass keeps glowing (checked in `docs/design/art/tower-proto.html`):
| Scene | Sky or wall | Light colour on stone |
|---|---|---|
| Title / Ch 6 | `#0B0A14` to `#2B1B5A` with stars | `--moonlight` |
| Ch 1 porch (dawn, drizzle) | `#2E3550` to `#C58A7A` at the horizon | `--dawn` |
| Ch 2 tower (bright morning, seen from inside the dark belfry) | sky in the openings `#2C4F8F` to `#BFD8F2`; walls `--ink-3` | `#FFF2D0` |
| Ch 3 garden (golden hour, seen from the shaded walk) | court and sky in the arches `#E8A058` to `#F7D79A`; walk walls and shadows `#3A2A5A` | `#FFC067` |
| Ch 4 loft (dusk, lamps) | `#2A1A4A` to `#7A3F6A`, fog `#8F7FB0` | `--lamp` |
| Ch 5 crypt (night, candles) | `#0A0F1E` to `#16234A`, moon grate `#3A5A9A` | `--candle` and `--moonlight` |

### 6.2 Fonts and type
- Display: `@fontsource/uncial-antiqua` 5.3.1, file `files/uncial-antiqua-latin-400-normal.woff2` (19.9 kB). **Title lettering only.**
- Everything else: `@fontsource/andika` 5.3.1, files `andika-latin-400-normal.woff2` (19.2 kB) and `andika-latin-700-normal.woff2` (19.5 kB).
- Get the woff2 and the `LICENSE` of each package with `npm pack` in a temp folder (as the Bible says). Copy to `public/fonts/`: `uncial-antiqua-latin-400-normal.woff2`, `andika-latin-400-normal.woff2`, `andika-latin-700-normal.woff2`; licence texts `public/fonts/OFL-UncialAntiqua.txt` and `public/fonts/OFL-Andika.txt`. Delete `public/fonts/fredoka-700.woff2` and `public/fonts/OFL.txt`. Fredoka is referenced in `public/sw.js` (line 17), `public/fonts/OFL.txt`, and the global `src/style.css` (the `@font-face` at lines 1 to 7 and `font-family` at line 46). `src/style.css` is imported by `src/main.js` and holds the old wooden-toy shell (766 lines: paper, birch and oak palette, `.screen`, `.home-btn` and more). **Rewrite it** to the neutral shell only: box-sizing, no text selection, full-screen `html, body` with `background: #0B0A14`, `overscroll-behavior: none`, `touch-action: none`, the `.screen` fill, the three new `@font-face` rules, and nothing from the wooden palette. A leftover `@font-face` that points at a deleted file is a 404 and fails the gate.
- `public/sw.js` `REQUIRED`: replace the fredoka line with the three new font paths (`/fonts/uncial-antiqua-latin-400-normal.woff2`, `/fonts/andika-latin-400-normal.woff2`, `/fonts/andika-latin-700-normal.woff2`). The gate checks that the service worker installs; a missing file fails it.
- `@font-face` in `src/games/twinkle-tunes/style.css` with `font-display: swap` and `unicode-range` left off (the files are Latin subsets). Font stacks: `"Andika", system-ui, sans-serif`; `"Uncial Antiqua", "Andika", serif`.
- Type scale at the 1024 reference: story and instruction text 26 px / 1.3 Andika 400 (never below 24); button labels 16 px Andika 700 (never below 15); rule-chip words 16 px 700; creature name tag 18 px 700; grown-ups note 20 px; title lettering 104 px Uncial.

### 6.3 Rendering technique, with recipes
**Layer stack per scene (back to front)**
1. `bg`: SVG, static: sky or wall gradient, stone (R1), far shapes. Rasterised once to a canvas at layout time (`drawImage` of an SVG blob URL) so frames cost nothing.
2. `mid`: SVG, static: the place itself (arches, bells, garden columns) and its lead windows.
3. `glassLit`: SVG, rarely changes: lit panes (R3) of the scene's own windows.
4. `bloom`: canvas, additive (R4).
5. `props` and `characters`: SVG groups, animated by `transform` and `opacity` only.
6. `board` and `choir`: DOM and SVG, interactive.
7. `spill`: canvas, additive light on the floor and on characters' edges (R5), drawn *over* the floor, under the choir.
8. `rays` and `motes`: canvas, additive (R6, R7).
9. `vignette`: one radial gradient (R8).
10. `hud`: DOM buttons.
Only `bloom`, `spill`, `rays`, `motes` redraw per frame, at one quarter resolution where they are soft, and only while the page is visible and motion is allowed. No CSS `filter` or `mix-blend-mode` on animated elements (WebKit); SVG filters on static layers only.

**R1 Stone.** A tiling ashlar course: blocks 128 x 68 px, irregular joints (jitter +/-5 px, seeded), mortar `#05040A` at 2.4 px, 70 percent. Fill = a vertical gradient from `--stone-3` (lit side) to `--stone-1`, modulated by noise: `feTurbulence type=fractalNoise baseFrequency=0.9 numOctaves=3`, then `feColorMatrix` to grey at 0.10 alpha, `feBlend multiply`. A second faint turbulence (frequency 0.018) darkens blocks unevenly. Light falls from the scene's light source with a radial gradient overlay (`stop-opacity` 0.35 at the source to 0).

**R2 Lead came.** Window lead: stroke `--lead`, width 8 (board and rose window 6), `stroke-linejoin: round`, `linecap: round`, and the hand-cut wobble filter below. Highlight: the same path again, `--sheen`, width 1.6, opacity 0.55, translated (-1.6, -1.6). At every joint: a solder blob, circle r 6.5, fill `#6D6A80`, stroke `--lead` 1.5, with a 2-unit highlight dot `#C9C6DC` at 0.7. Character outlines: lead 3 to 3.5 units on a 100-unit figure. Add the wobble only to big static windows:
```svg
<filter id="wob" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
</filter>
```
**R3 Jewel glass.** Each pane is a polygon filled with a three-stop radial gradient (`cx 45% cy 40% r 75%`): light tone at 0, glass tone at .55, dark tone at 1 (6.1). A soft hot spot: an ellipse in the upper-left of the pane filled with `radial-gradient white 0.42 to 0`. Then the cathedral-glass texture filter, applied to the pane group:
```svg
<filter id="glass" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="3" seed="7" result="streak"/>
  <feColorMatrix in="streak" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.9 0.9 0 0 -0.98" result="lite"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="1" seed="2" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 0.62" result="dark"/>
  <feComposite in="lite" in2="SourceGraphic" operator="in" result="l2"/>
  <feComposite in="dark" in2="SourceGraphic" operator="in" result="d2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="l2"/><feMergeNode in="d2"/></feMerge>
</filter>
```
Apply `glass` to the pane polygons only. Draw the hot spots and the bubbles **outside** the filtered group (so the shimmer animation, which only changes the hot spot's opacity, never re-runs the filter, as in `glass-proto.html`). Three to five seed bubbles per big pane (ellipse r 1.2 to 2.5, `#FFF` at 0.35, seeded). **Unlit glass** uses a different filter, never `glass` (the white streaks turn it grey): fill `--ink-2` (`#14132A`), filter `glassDark` (turbulence 0.02/0.06, colour `#8C99E6` at alpha `0.5*n+0.5*n - 0.62`, composited `in` and merged over the source) for a faint cold sheen. These two filters, the lead and the gradients are what `glass-proto.html` shows.

**R4 Bloom.** Canvas 2D, `globalCompositeOperation = 'lighter'`. For each lit window: a radial gradient from the window centre, radius 1.4 x its larger side, `rgba(255,170,90,.28)` to `rgba(120,60,200,.12)` at 50 percent to 0. For each lit pane a halo of its glass colour, radius 1.5 x the pane, alpha 0.14. Drawn at quarter resolution and scaled up (smooth), so it is soft in both engines. (`ctx.filter` is not used: Safari support is uneven.)

**R5 Spill (coloured light on the stone floor).** Per window: an offscreen canvas of 96 x 72 px, `lighter`. Each lit pane polygon is projected by a fixed shear-and-squash toward the floor (`fx = (0.22 + u*0.56 + (v-0.3)*0.25) * 96`, `fy = (0.62 + v*0.3) * 72`, where `u` runs 0..1 along the window width and `v` 0..1 up its height), filled with its glass colour at alpha 0.30. Draw the offscreen onto the screen canvas with `drawImage` scaled to the floor rectangle, and once more at 0.6 alpha shifted (-6, +6) for the soft edge. Redraw only when a pane lights or changes. Animate by translating the drawn image 6 px over 14 s (ease in-out) with the rays. Characters nearest a window also receive its colour: one wash polygon per character, filled with the nearest lit pane's colour at alpha 0.18 and clipped to the figure's outline with a `clipPath` (no blending is involved).

**R6 Rays.** Four trapezoids from the window to the floor, `linear-gradient` from the light colour at alpha 0.07 to 0, additive, sway +/-1.5 degrees over 14 s. Three for Chapters 1 to 3, two (lamp) for Chapter 4, one (grate) for Chapter 5, four (moon) for Chapter 6.

**R7 Motes.** 36 particles, radius 0.8 to 2.2 px, alpha 0.15 to 0.5, drift at most 6 px/s with a slow sine, wrap at the edges, tinted by the scene's light colour; 18 on phone widths.

**R8 Vignette.** A final radial gradient, transparent to 55 percent, `rgba(3,2,8,0.55)` at the corners.

**R9 Grisaille and silver stain (characters).** Faces and fine detail use the dark brown `#2A1A14` at 1.6 to 2 px with round caps (eyes: dark disc and a white highlight; brows: short arcs `#6A4A30`; mouth: a small curve; cheeks: a 45 percent `#E9967A` ellipse). No lashes, no lip colour, rounder cheeks, short neck. Hair uses the gold gradient with 45-degree hatch lines (pattern, alpha 0.12) to look like silver stain on glass. Outfits are three or four glass facets each, split by thin lead.

**R10 Hand-cut feel.** Static windows get the wobble filter; characters get seeded +/-0.6 unit jitter on every polygon vertex when built (so each singer is slightly irregular but stable between frames). Pane glass edges get a 2 px inner dark stroke (`rgba(0,0,0,.35)`) under the lead.

### 6.4 Layouts and compositions
**Unit.** `u = min(W / 1024, H / 768)` for landscape (W >= H), `min(W / 768, H / 1024)` for portrait, and for phones (`min(W, H) < 560`, portrait only) `u = W / 390`. All rectangles are at u = 1 on the reference sizes 1024 x 768, 768 x 1024 and 390 x 844; the stage scales them by `u` and centres them (1366 x 1024 has the same aspect as the landscape reference; 744 x 1133 is the portrait layout at u 0.97 with the spare height shared above the ask line and below the choir). `layout()` writes `--u`, `--mode` (`land`, `port`, `phone`) and the rectangles as CSS variables on `.tt`; it runs from `whenStyled` and from a `ResizeObserver` on the stage. `env(safe-area-inset-*)` is added to every edge. No page scroll. The rectangles are scripted and checked for overlap, bounds and the 64 px minimum in `docs/design/layout.mjs` (`node docs/design/layout.mjs` prints `LAYOUT OK`); `layout.test.js` runs the same function.

Rectangles `x, y, w, h` (a control's height includes its label):
| Item | Landscape 1024 x 768 | Portrait 768 x 1024 | Phone 390 x 844 |
|---|---|---|---|
| Home | 24, 24, 84, 84 | 24, 24, 84, 84 | 12, 12, 72, 72 |
| Chapter title (lettered in the stone, not a box, 28 px Andika 700) | 124, 28, 560, 32 | 124, 28, 440, 32 | not shown |
| Sound | 840, 24, 72, 72 | 584, 24, 72, 72 | 242, 12, 64, 64 |
| Window | 928, 24, 72, 72 | 672, 24, 72, 72 | 314, 12, 64, 64 |
| Ask line (parchment strip, 26 px, two lines at most; 24 px on phone) | 124, 66, 696, 76 | 24, 116, 720, 64 | 12, 88, 366, 64 |
| Board | 300, 160, 690, 360 | 24, 196, 720, 350 | 12, 156, 366, 270 |
| Lamp, Sing it | 40, 164 and 140, 164 (84 x 106) | 288, 562 and 412, 562 | 12, 434 and 106, 434 (84 x 104) |
| Undo, Hint | 40, 282 and 140, 282 | 536, 562 and 660, 562 | 200, 434 and 294, 434 |
| Short / Long stones (Ch 3) | 40, 396, 184 x 100 | 288, 676, 184 x 100 | 12, 640, 184 x 86 |
| Chord tray (Home, Away, Almost) | 300, 528, 690 x 66 | 288, 676, 456 x 66 | in the stones' place; Audrey hides |
| Choir (8 perches at most) | 264, 600, 736 x 144 | 24, 880, 720 x 124 | two rows of four, one row if four or fewer: 12, 548, 366 x 168 |
| Audrey (standing, Pip on her shoulder) | 16, 500, 240 x 250 | 24, 590, 240 x 290 | 12, 730, 104 x 110 |
| Chapter 1 steps variant | board 300, 160, 690 x 440; no choir, stones or chord tray | board 24, 196, 720 x 520; controls row at y 730; Audrey 24, 730, 240 x 280 | as default (steps in two rows of four) |
Audrey's figure is 100 x 200 units: 250 px tall in landscape puzzles (about 33 percent of the height), 290 px in portrait puzzles (28 percent), 276 and 307 px on the title, about 110 px on a phone (the phone is usable, not the reference; the quarter-of-the-height rule is checked from 744 wide). Pip rides on her shoulder and flies to the Lamp, a slot or a creature when it hints. Rules chips live inside the Board (two to three rows at the top; chips are 44 px tall, not buttons, text 16 px; related rules share one chip, see 4.1, so no puzzle shows more than 7 chips). On a phone, a puzzle with more than 4 chips shows a **Rules** button in place of the second Choir row's first cell; it opens a parchment overlay that lists the chips with their live status.

**Scene compositions** (landscape first, then portrait; focal elements stay inside the central safe square, backdrops extend to fill either shape)
1. **Title.** Night sky `#0B0A14` to `#2B1B5A` with 60 small stars; moon (cream, r 46, halo) at (0.82W, 0.14H), nothing may cover it. A hill climbs from the left; the hill chapel's stone gable stands at x 0.30W to 0.76W, base at 0.74H, 0.50H tall. In the gable the rose window (r 0.12H) is dark but for four lit shards that glow. Beneath it, in a pointed-arch transom over the porch door, **"Twinkle Tunes" is lettered in gold glass** (Uncial, 104 px on two lines "Twinkle" and "Tunes" so it fits a 400 px transom; stroke `--lead` 8 px with `paint-order: stroke`, `--gold` to `--amber` gradient, soft bloom behind). A warm lantern glow at the door. Audrey (276 px tall) stands on the path at lower left, lantern raised, Pip on her shoulder, her face never covered. Buttons stack at lower right on the dark hillside: **Begin** or **Continue** (96 tall, 300 wide) at (0.62W, 0.66H); under it **Free play** (80 tall) and, with a save, **New game** (80 tall); Home top-left; **Grown-ups** (72) top-right. *Portrait:* moon at (0.78W, 0.10H); gable centred, rose at 0.27H, transom at 0.46H; Audrey 307 px tall bottom-left; the three buttons stack bottom-right at 0.50W to 0.96W, 96 and 80 tall.
2. **Opening 1 to 7.** Each page is one picture on the night sky (the first six) and morning light (4 to 7), composed in a central safe square so both shapes share it: (1) storm over the chapel, violet lightning, rose window cracking, rain streaks; (2) the window whole and singing, eight beams of colour fanning down, notes as light ribbons; (3) the broken window, glass on the floor, grey; (4) Audrey climbing the hill path in morning light, lantern in hand; (5) Audrey close, listening, hand at her ear; (6) glass on the porch floor, one glint, a small beak; (7) Pip on a shard facing Audrey. *Landscape:* picture full-bleed, text strip bottom at (124, 600, 776 x 100), **Next** (primary tile) bottom-right at (900, 640), **Skip** (72 x 72, labelled) bottom-left at (24, 650). *Portrait:* picture full-bleed with its subject in the upper 70 percent, text strip at (24, 760, 720 x 110), **Next** at (644, 900) and **Skip** at (24, 910). *Page 4 (climbing the hill)* is composed in depth: the sun rises right behind the chapel and sends four slow rays up through three cloud bands; a sleeping village with a few lit windows sits in the valley; a pale path with fence posts climbs to the chapel door; grass blades and small jewel-coloured flowers frame the bottom; Audrey is about a third of the height with Pip fluttering at her shoulder, her feet clear of the words band.
3. **Ch 1, the porch (dawn).** Grey-gold sky behind a stone arch; wet flagstones with puddles that reflect the sky (a flipped, dimmed copy); the leaded door transom above. 30 rain streaks thinning as the chapter goes on. Foreground: six large glinting shards. The Board hangs on the arch's inner wall as a pane of old glass the storm spared. Light from low sun at left, `--dawn`, three rays. Wake scene: eight dull glass lumps in two rows of four on the flagstones (each 96 px, tap targets 110), Audrey at left, Pip on her shoulder. *Portrait:* the arch narrows and rises; the lumps sit in two rows of four across the lower middle, Audrey lower left at 290 px, Board above, rays fall diagonally from the upper left. *Wake scene (landscape):* the right-hand wall is not left blank: two small leaded lancets in dawn colours stand over the floor line with a lit sconce between them (`latticeGlass` in `places/shared.js`, which the nave's lancets use too). The eight sleepers fill a 740 x 268 field that stops above the Go button's corner (up to 160 px each; `scripts/play.mjs` checks that no sleeper is under Go) and each lies under a heap of dull cut glass with one cold glint that blinks slowly; the heap slides away when the singer wakes. With reduced motion the glints sit still.
4. **Ch 2, the bell tower (bright morning, seen from inside).** A dark timber-and-stone belfry (walls `--ink-3`), two tall pointed openings with louvres and bright blue sky and cloud shapes in them (the proto shows that the glass still glows beside bright openings, `docs/design/art/tower-proto.html`), two great bells hang mid-ground and sway 3 degrees every 6 s, ropes, beams. Slatted white-gold light falls on the floor from the openings (seven bars). Four long wind curves drift past the openings. The Board is a leaded pane in the back wall between the openings. *Portrait:* openings stack at the left and right edges at 50 percent height; the bells hang in the upper middle; the Board sits below them, then controls and Audrey.
5. **Ch 3, the cloister garden (golden afternoon, seen from the shade of the walk).** We stand in the covered stone walk, walls deep violet, looking through three pointed arches onto a bright wet court (lavender, rosemary, a well) in long amber light from the low left; the foreground is the shaded walk, so the glass still glows. Drips fall from the arch edge every 1.2 to 2.5 s with a small ring in a puddle. The Board is set in the walk's wall at the right. Beat dots (the drips) light under the Board's columns in beats mode. *Portrait:* two arches visible at the top, the Board below them, long shadows diagonal.
6. **Ch 4, the organ loft (dusk).** A wooden gallery; the organ's pipe case at the back (gilt pipes, `--gold`), two oil lamps swinging 2 degrees, violet fog rising through the arches from the nave below, one tall lancet behind with dusk colours. The Board is the organ's music desk (stone frame replaced by a `--brown` wood frame with lead inside). The staff drawn *is* the lead (6.10). *Portrait:* pipes fill the upper 35 percent, the desk board below them; lamps hang at left and right.
7. **Ch 5, the crypt (night).** Low groin vaults, thick round pillars, a barred grate high in the wall with a moon beam, nine candles on stone brackets flickering, a still pool in the floor reflecting the candles and the Board. Echo rings spread from drips. The Board is a pointed niche in the wall. *Portrait:* the vault rises in the upper third, pillars flank the niche, the pool lies under the choir.
8. **Ch 6, the great nave (moonlit).** The great rose window in the east wall (dark where she has not lit it), moonlight through tall leaded lancets set between stone piers (the north wall: moonlit blue-violet glass in a diamond lattice, a sill below each, and a candle with a warm pool of light on the piers between them; the lancets that the great window or the scene's own window would cover are left out), a black-and-white stone floor with the window's spill and the lancets' pale shafts. The Board is the lower lancet pair of the great window itself. The Choir stands on the altar steps. *Portrait:* the rose fills the upper half, the lancet Board is below it, the arcades recede at both sides.
9. **Choice (Ch 2 to 5).** The chapter scene stays; two creatures enter from either side, each 150 px tall on a lit patch of floor, loud one at the left, soft one at the right, each a tap target 150 x 170; Audrey in the middle, listening; a thin sound ribbon from each (loud ribbon thick and bright, soft ribbon thin and dim). *Portrait:* loud one upper-left, soft one lower-right, Audrey between them at the left, the ribbons arcing across.
10. **Pane card.** The scene dims 40 percent; a square stone card, 78 percent of the shorter side, anchored low with the rose window; the new pane flares; the done line sits in the strip under it; **Next** bottom-right. *Portrait:* same, card centred at 0.55H, Next at (644, 900).
11. **Resting scene (chapter end).** The chapter's place at stillness; Audrey sits on the step looking up with Pip beside her; a large rose window fills the upper two thirds (70 percent of the shorter side) and its spill covers the floor; the waiting friend sits at the lower left with a soft glow. Three equal buttons (84 tall, 220 wide, same glass and weight) in a row at the bottom: **Stay and look**, **Next chapter**, **Free play**. *Portrait:* the same, rose at 0.35H, the three buttons stacked at the bottom (84 tall, 24 apart), Audrey at lower left.
12. **Window.** Nave wall at night; the rose window 74 percent of the shorter side, centred at (0.5W, 0.44H); floor spill below; Pip on a sconce at the lower right; the three buttons (Free play, Play again, Back) at the bottom. *Portrait:* rose centred at 0.38H, the buttons stacked at the bottom.
13. **Free play.** The nave with her rose window behind; the Choir across the bottom 24 percent; the tabs (Play, Loom, Carols) above the Choir at the left; in Loom the staff board occupies the middle; in Carols the shelves of medallions replace the board. *Portrait:* rose in the upper third, tabs in a row above the Choir, Loom stacks its two staves.
14. **Ending.** Dawn in the nave: sunrise through the finished rose window, colours across the whole floor, golden motes. Audrey stands small in the aisle (190 px) seen three-quarters from behind, looking up; at the far end the door is open with Mommy, Daddy, Mia and Luke in it, small (140 px). The camera never moves. The three buttons (Stay and look, Free play, Begin again) appear last, after the final line. *Portrait:* the rose fills the upper 55 percent, Audrey lower left, the doorway at the right.
15. **Grown-ups note.** A dim overlay with a leaded parchment panel (text 20 px) that never scrolls (two columns in landscape, one in portrait; if it does not fit the type steps to 18 px), **Close** (84) at its corner. *Portrait:* the panel fills 90 percent of the width.
16. **New game confirm.** The title scene dims; a small lead-framed window with a lantern picture, the line `new.ask`, two equal 84-tall buttons: **Yes, start again**, **Keep my story**.

### 6.5 Buttons, frames and chips
- **Lancet tile** (all icon buttons): a rectangle with a pointed arch top (peak 18 px above the shoulders), corner radius 10 on the bottom. Lead border 5 px `--lead`, inner sheen line 1.6 px `--sheen`. Glass: vertical gradient `#2A2750` to `#1A1838` with a small hot spot; the icon is etched in `--parchment` strokes 2.6 px (grisaille style) with a 3 px glow. Label under the tile on a short lead strip, Andika 700 16 px `--parchment`. Size 84 x 84 (72 for Window, Sound). **Pressed**: the glass fills with an amber radial `#FFD27A` to `#E8891A` (alpha 0.85) over 90 ms, scale 0.96, the lead thickens by 1 px; released it eases back over 240 ms. **Selected** (a toggle): amber rim 3 px and a small lit cabochon at the top of the arch.
- **Primary tile** (Begin, Continue, Next, Go): 96 tall, double lead, amber gold glass with a hot spot, the label in lead-black Andika 700 24 px; the arrow in Next is a lead-black chevron. Min width 220.
- **Home**: icon of a tiny chapel door with a pointed arch and a lit lantern above it. The same lancet tile, always top-left.
- **Board frame**: an arched stone surround (R1 stone), inner lead border 8, two carved mouldings (2 px highlight lines inset 10 and 18 px), small rosettes in the top corners. The inner field is `--ink-2`.
- **Slot**: a leaded cell, `--ink-1` glass, 96 x 96, a lead border 4 px; the cursor ring is a pulsing amber outline (1.4 s, opacity 0.5 to 1). A filled slot holds a **jewel**: a cabochon (circle r 40, three-stop gradient of the creature's glass, hot spot) with the creature's face drawn small (r 20) and its pips (r 2.2 dots) as a row at the bottom edge.
- **Chip**: lozenge 72 tall, lead border 4, parchment word, picture left. Kept chip: amber ring 3 px plus a check glyph (lead-black on a gold cabochon) at its right.
- **Shard** (order puzzle): a broken piece of glass with its own jagged seven-point outline (seeded by its number), 96 x 110 at the reference and larger on a tall board; real glass gradient and grain, a bevel line and a sheen; a pearl-and-thread contour of its phrase. Its glass is chosen by the phrase, not by its first note, and never from the eight friends' colours (a colour is a note in this game, and a shard holds a whole phrase): teal, pink, sky, gold, forest, cream. a phrase that returns (shards 1/5, 2/6, 3/7) is in the same glass, a new phrase in a new one (`shardGlasses` in `view/shards.js`, tested). On a tall board (`landShards`, `portShards`, 440 and 520 px) the shelf has two stone ledges with four pieces on each. Colour is a hint about *sameness* only, never about order, so the puzzle is still done by ear.
- **Perch** (Choir): a glass plinth 92 x 30 with a pointed-arch niche behind each creature (lit softly from the creature's glass colour), pips below. Creature name tag appears above the creature on tap, 18 px 700.

### 6.6 Characters, states, sizes
All characters are SVG groups of glass facets with lead outlines, built from `docs/design/art/creatures.mjs`. Each state is a different `<g>` transform or swapped facet (arm, mouth, eyes) inside one SVG, so changing state costs no layout.
**Audrey** (100 x 200 unit figure, heights in 6.4; always the same golden-blonde ponytail, teal coat, cream scarf, navy trousers, brown boots, brass lantern in the left hand). Faces are natural: round dark eyes with a white highlight, no lashes, no lip colour, rounder cheeks, short neck. States: **idle** (breath scale 1 to 1.012 over 4 s, blink every 4 to 6 s, lantern sways 2 degrees), **listening** (head tilted 8 degrees to her left, right hand cupped to her ear, lantern lowered; the Lamp plays), **thinking** (right hand to chin, head tilted -6 degrees, eyes up-right), **glad** (small 10 px hop, wide smile, free hand lifted), **singing** (mouth an open ellipse for the length of a note), **pointing** (right arm out toward a creature, for hints), **walking** (two leg frames swapped every 180 ms, 3 px bob, used on the title and opening 4), **sitting** (resting scene and ending: legs bent, lantern on the step). Never any sleeve, trouser or skirt shorter than ankles or wrists.
**Pip** (70 px, at the same style): **idle** (hop-turn every 6 s), **listening** (head cocked, one eye large), **glad** (two flutter hops), **thinking** (tilts the other way), **wiggle** (two bobs toward the Lamp), **asleep** (tucked, eyes lines), **flying** (wings two frames; carries a jewel in its beak for the hint ladder).
**The eight singers** (92 px tall in the Choir; 190 px in a choice scene on a tablet landscape, 170 portrait, 110 phone; up to 160 px in the wake scene). States: **asleep** (glass lump, `glassDark` filter, 0.9 scale, closed-eye lines), **idle** (breath 1 to 1.03 over 3.2 s, seeded blink every 3 to 7 s), **sing** (glow ring in its glass colour, scale 1.12, mouth open, two light arcs rise from it; length equals the note), **glad** (two 14 px hops), **thinking** (tilt 8 degrees, used when it waits in the choice and resting scenes), **hint** (a hop and a gold halo). Recognisable by silhouette: Badger (white face stripes, round ears), Hedgehog (spiked crown of darker amber), Hare (tall ears), Fox (pointed ears, white cheek and tail tip), Owl (round eyes, ear tufts, chevron chest), Robin (round, rose breast, thin legs), Wren (tiny, tail cocked up), Bat (spread wings, small ears).
**Mommy, Daddy, Mia, Luke** (ending only): same glass style at 140 px, three states each (standing, hands together, glad); clothes as in 2.1, full length.
Faces of every child and grown-up: round eyes, no lashes, no lip colour.

### 6.7 Motion list
| Motion | What | Time | Notes |
|---|---|---|---|
| Idle breath | all characters, scale 1 to 1.012 or 1.03 | 3.2 to 4 s loop | |
| Blink | eyes squash to 10 percent height | 120 ms every 3 to 7 s, seeded | |
| Pane shimmer | lit panes' hot spot opacity 0.9 to 1.0 | 6 s loop, phase per pane | `opacity` only |
| Ray sway | rays rotate +/-1.5 degrees | 14 s ease in-out | |
| Motes | 36 particles drift | continuous | |
| Candle flame (Ch 5) | scale 0.96 to 1.06 | 1.2 s, seeded | |
| Lamp sway (Ch 4) | two lamps 2 degrees | 5 s | |
| Bells (Ch 2) | 3 degrees | 6 s | |
| Rain (Ch 1) | 30 short streaks | fade out across the chapter | |
| Drips (Ch 3, 5) | drop falls 40 px, ring expands | every 1.2 to 2.5 s | |
| Jewel fly-in | placed jewel from creature to slot | 160 ms ease-out | |
| Creature hop | 14 px up and back | 260 ms | on tap |
| Sing | glow ring grows 0 to 1.4 r and fades | note length, min 350 ms | |
| Swap (steps) | two creatures arc past each other | 280 ms | |
| Pane stream | jewels lift and stream along a curve to the Window icon | 800 ms | |
| Pane flare | the lit pane brightens to 1.6 and settles | 900 ms | |
| Card slide | the pane card rises from the bottom | 420 ms ease-out | |
| Pip hint wiggle | two bobs toward the Lamp | 900 ms | at 25 s idle |
| Stretch (long jewel) | width 1 to 2 slots | 180 ms | |
Reduced motion (`prefers-reduced-motion`): no sway, no flame flicker, no drips, no motes drift (static motes), no hops; transitions are 150 ms crossfades; creatures still show a glow ring while singing. Loops pause on `visibilitychange` hidden and resume on visible.

### 6.8 Scene transitions
**Lead wipe**: a net of lead lines (a branching SVG path set, stroke `--lead` 8) draws across the screen from the side the story moves toward in 300 ms (`stroke-dashoffset`), the old scene dims, the new scene fades in behind the net in 300 ms, and the net fades away in 200 ms. Total 500 ms, input is accepted at once. Between puzzles of one chapter only a 160 ms crossfade of the board contents and an Audrey *listening* pose. Reduced motion: 150 ms crossfade.

### 6.9 Icon and branding (all in the new style)
- **App icon** (`scripts/make-icons.mjs` rewritten: delete the old paper, birch, oak, walnut, sage, ochre drawing; the script rasterises in software with its own `blend`, so write the new drawing with polar loops): background radial `#1A1838` at the centre to `#0B0A14`; a rose window disc of radius 0.34 of the canvas: centre moonstone (r 0.07), six petals (ruby, amber, topaz, emerald, cobalt, violet) between r 0.07 and 0.18, twelve lights between 0.19 and 0.30 alternating the same six colours, lead lines 2 percent of the canvas width in `#07060C`, a soft additive bloom of the same colours outside the disc, and a small 4-point star glint on the upper-left of the centre. Maskable 512: the same drawing but the disc radius 0.28 (inside the 80 percent safe zone). Output: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (180).
- `public/favicon.svg` (viewBox 64): the rose window reduced to a circle, six petals and a centre, lead 2.5, on `#0B0A14` rounded square.
- `manifest.webmanifest`: `name "Twinkle Tunes"`, `short_name "Twinkle"`, `description "A stained-glass music game: listen, and light the chapel window with tunes."`, `background_color "#0B0A14"`, `theme_color "#1A1838"`.
- `index.html`: `<meta name="theme-color" content="#1A1838">`, `html, body { background: #0B0A14; }`, the same description.
- `src/games/twinkle-tunes/meta.js`: `name: 'Twinkle Tunes'`, `hue: '#7B3FC4'`, and a 160 x 150 `icon`: a lancet window silhouette (pointed arch) on `#0B0A14`, six jewel panes in two rows with lead 3, a faint glow beneath, three tiny gold note shapes drifting above.
- `README.md`: a short description and the controls; remove "standalone iPad web game split out" wording that does not describe the game.

### 6.10 The staff reveal (start of Chapter 4)
On the organ desk board the coloured row bands fade out over 700 ms. Five of the horizontal lead lines thicken from 4 to 6 px and brighten to `--parchment`, the rest of the lead dissolves, so what remains is exactly a staff in the lead the child already knows. The treble clef draws itself in 900 ms (stroke-dashoffset) with its curl circling the second line (the G line) while `c4.clef` is spoken, and the Owl hops onto that line. One short ledger stub appears under the staff for Do's place; Re simply hangs below the bottom line. Even degrees (Do, Mi, Sol, Ti) sit on a line, odd degrees (Re, Fa, La, high Do) sit in a space (Re hangs under the bottom line, high Do sits in the third space). Staff geometry: rows are 18 px apart at u = 1 (`y(d) = baseY - d * 18`), so the five lead lines (36 px apart) are at degrees 2, 4, 6, 8 and 10; only 2, 4 and 6 ever carry a note head in this game, the two upper lines are drawn empty to complete the staff. Heads are never placed above degree 7.
(Test: `staffPos(d) === d` and `isOnLine(d) === (d % 2 === 0)` for `d` in 0..7.)

## 7. Sound spec

All sound goes through `withMix(audio, fn)` from `src/sound.js` (never directly to the context), so a sleeping context cannot swallow a note. Nothing waits for sound: with the gate's muted browser, no AudioContext, a blocked voice model, or the Sound toggle off, every screen advances exactly the same.

**Instruments** (rebuild `tones.js`: keep `createVoices(audio)`, held notes, `note()` scheduling, `release`, the 8-voice cap and the unplug-after-400 ms rule; replace the voice set):
| Id | Name (aria and label) | Recipe |
|---|---|---|
| `glass` (default) | Glass harmonica | Sine partials at 1.00, 2.32, 4.25, 6.63 with gains 1, 0.28, 0.10, 0.04 (the stretched partials of a rubbed wine glass), attack 18 ms, release 1.4 s, 5.2 Hz vibrato at 0.35 percent depth fading in after 200 ms. Held while a finger is down. |
| `bell` | Chapel bell | The existing `bell()` voice, partials tuned 1, 2.0, 2.4, 3.0, 4.1; long decay 2.2 s. |
| `harp` | Harp | Plucked: triangle plus a 6 ms bandpassed noise burst, exponential decay 1.3 s, a second octave-up partial at 0.25. (Replaces `box`.) |
| `organ` | Soft organ | Partials 1, 2, 3, 4 at 1, 0.5, 0.25, 0.12 through a 2.4 kHz low-pass, attack 60 ms, held, release 0.3 s. (Replaces `piano`.) |
| `choir` | Choir | Two formant band-pass filters at 300 Hz and 870 Hz ("oo") over a saw at the note, attack 120 ms, release 0.5 s, 0.4 percent chorus. (Replaces `kitty`: no meow glide.) |
`xylo` is deleted. Ids saved in `prefs.voice`; unknown ids fall back to `glass`.
**Creature breath**: every creature's note begins with a 14 ms band-passed noise tick (centre `900 + 160 * degree` Hz, gain 0.02), so each friend has its own little character while the pitches stay pure.
**Room**: the stone nave. Dry into a compressor (threshold -22 dB, knee 14, ratio 2.2, attack 12 ms, release 0.28 s, make-up 1.02); a send with 14 ms pre-delay; early reflections `[0.019, 0.29]`, `[0.031, 0.20]`, `[0.043, 0.14]`, `[0.061, 0.09]` (seconds, gain); four damped combs at 0.041, 0.047, 0.059, 0.073 s with feedback 0.74 and a 1.8 kHz low-pass in each loop (about a 3 s tail); wet level 0.46 through a 2.4 kHz low-pass. The crypt (Ch 5) uses feedback 0.8 and wet 0.55; the garden (Ch 3) feedback 0.6 and wet 0.3 (open air); the tower (Ch 2) 0.64 and 0.34.
**Levels**: single notes peak about -14 dBFS before the room; chord notes (p16, p17, p18 and Home/Away/Almost) 0.6 each; narration at the engine's own level; ambience at about -34 dBFS and ducked to 40 percent over 200 ms while a voice line or a note plays, back over 800 ms after.
**Interface sounds** (very quiet, never melodic):
| Event | Sound |
|---|---|
| Place a jewel | the creature's note, plus a lead "tink" (sine 2.4 kHz, 40 ms decay, gain 0.05) |
| Undo / take away | the tink at 1.6 kHz, 30 ms |
| Button press | a glass tick (sine 1.1 kHz, 25 ms, gain 0.03) |
| Choice friend appears | that friend's note, soft |
| Pane relights | its tune plays once (quiet), then a shimmer: three sines at the pane's glass-colour creature's note x1, x2, x3 rising over 1.2 s, gain 0.04 |
| Wedge complete (resting scene) | a soft open fifth (Do and Sol) pad for 4 s |
| Scene change | the lead wipe makes a faint paper-like noise sweep (band-passed noise, 300 ms, gain 0.02) |
| Ending | the pad opens into all eight friends together as a C major chord with the octave, 8 s fade |
**Ambient beds** (toggle "Ambience", default on; all built from noise and sines, tuned to C and G so they never clash with the singers): Title: soft wind and one far chapel bell (C5) every 20 s. Ch 1: rain (pink noise through a 3 kHz low-pass, droplet ticks) thinning to nothing over the chapter. Ch 2: wind (band-pass 400 Hz Q 0.7, level moving at 0.08 Hz) and a distant bell hum (C3 + G3). Ch 3: drip plops (sine 600 to 900 Hz, 90 ms, matched to the visual drips) over a hush. Ch 4: lamp hum (100 Hz sine) and a soft organ drone (C2 + G2). Ch 5: low drone (C2 + G2) with a slow filter, faint candle crackle, drips with the long crypt reverb. Ch 6: a choir pad (C3, E3, G3 sines, 0.05 Hz level swell). Free play: the nave pad only.
**Narration** (`createVoice({ audio, game: 'twinkle-tunes' })`): `voice.speak(text, { who, respell: RESPELL })` with `who` from the line's speaker (section 2.5); `voice.cancel()` on every navigation; `voice.prepare(...)` with the next scene's lines (lowest priority). One line at a time. The first line of a puzzle is the `.ask`; the Lamp repeats it. Tapping the line text or a small speaker icon (72 px, labelled "Hear") repeats it. A **Voice** toggle in the Sound popover switches speech off; every line stays on screen; silent play is complete. The credit line goes in the grown-ups note: `VOICE_CREDIT` from `src/sound.js`.
**Sound popover** (the Sound button): Voice on/off, Ambience on/off, five instrument buttons, each a lancet tile with a label; opens over the scene, closes on tap outside.

## 8. Save schema and migration

Storage key stays `sparkle-games:twinkle-tunes` (literal in `src/games/twinkle-tunes/logic/save.js`; the gate greps `src/games/twinkle-tunes` for `'sparkle-...'` string literals and writes broken data there, so keep exactly one such literal and no other `'sparkle-...'` string in that folder).

### 8.1 Version 2
```js
{
  v: 2,
  started: false,                 // true once Begin was pressed in a v2 game
  chapter: 1,                     // 1..6, or 7 when the ending has been seen
  scene: 'story',                 // 'story' | 'wake' | 'choice' | 'puzzle' | 'rest' | 'ending'
  page: 0,                        // opening page or ending line index, for 'story' and 'ending'
  puzzle: null,                   // id such as 'p03' when a puzzle is open, else null
  work: { notes: [], lens: [], chords: [], order: [], hints: 0 },   // her unfinished arrangement
  done: {},                       // { p01: { notes: [...], lens: [...], chords: [...], order: [...] }, ... }
  awake: [],                      // degrees 0..7 of the singers she has woken
  choices: { c2: null, c3: null, c4: null, c5: null },   // the friend she went to first, a creature id, or null
  mended: { c2: false, c3: false, c4: false, c5: false },
  songs: [],                      // her own songs: { id, notes, lens } up to 16
  carols: [],                     // finished public-domain tunes (ids)
  heart: null,                    // the Great Song: { notes, lens, chords } once the ending has been seen
  replay: null,                   // { puzzle, work } while a finished puzzle is replayed from the Window, else null
  prefs: { voice: 'glass', speech: true, ambience: true, duet: false }
}
```
Everything is small JSON; total well under 8 kB.

### 8.2 Sanitising (never trust `v`, never throw)
`sanitize(raw)` builds a fresh default and copies in only what has the right type:
- `raw` not a plain object: default (a new game).
- `chapter`: an integer 1 to 7 else 1. `scene`: one of the six strings else `'story'`. `page`: integer 0 to 20 else 0. `puzzle`: a known id whose chapter equals `chapter` else null (and then `scene` falls back to `'story'` if it was `'puzzle'`). `replay`: null, or `{ puzzle, work }` with a known puzzle id that has a valid entry in `done`, `work` sanitised like the main one.
- `work.notes` and `lens`: arrays of integers 0..7 and 1..2, trimmed to the puzzle's slot count; `chords`: values in `I`, `IV`, `V`; `order`: a permutation of the puzzle's shard indexes or empty; `hints`: integer 0 to 99.
- `done`: only keys of known puzzle ids, each value sanitised like `work`, and only if that answer passes `check(puzzle, answer)` (a corrupted answer is dropped, the pane goes dark; never a crash).
- `awake`: unique integers 0..7. `choices`: each one of the two creature ids offered by that chapter or null. `mended`: booleans. `songs`: at most 16 entries with `notes` (1 to 16 integers 0..7) and `lens` of the same length; ids regenerated if duplicated. `carols`: unique ids from the ten carols. `heart`: sanitised like `done.p18` or null. `prefs.voice`: one of the five instrument ids else `glass`; the others booleans.
- The gate's bad saves are covered: `{"v":2,"chapter":"zz","done":7,"progress":null}` gives chapter 1, `done {}`, everything else default; truncated JSON `{"v":99,"x":[1,` throws in `JSON.parse` inside a try and gives a new game.
- Storage that throws (the gate blocks `getItem`, `setItem`, `removeItem`): `localStore()` wraps access; if loading throws, use the in-memory default; if saving throws, keep playing and remember the state in memory (a `saved` flag in the hook shows `false`).
Autosave (debounced 150 ms, and immediately on `visibilitychange` hidden and `pagehide`) after: placing, undoing, solving, waking a singer, a choice, mending, keeping a song, finishing a carol, changing a preference, changing scene.

### 8.3 Resume
- Reload in a replay: back in that replay (see 5.2).
- Reload on a puzzle: `scene 'puzzle'`, `puzzle` set and `work` restored (jewels reappear on their slots, hints counter kept). The target tune does not auto-play on restore; Audrey takes the *listening* pose and the Lamp is the first suggestion (Pip glances at it).
- Reload in the story, the wake scene, a choice or the ending: back to that page.
- Title **Continue** shows only when `started` is true; **New game** (only with a started save) opens a small picture-and-voice confirm (`new.ask`, a dark window and a lantern icon, two equal buttons, **Yes, start again** and **Keep my story**) and, on yes, resets the story fields (`started`, `chapter`, `scene`, `page`, `puzzle`, `work`, `done`, `awake`, `choices`, `mended`, `heart`, `replay`) and starts at the first opening page. **Her own songs, her finished carols and her preferences are kept** (that is what `new.ask` promises). The window's lit panes and corner quatrefoils go dark again; the border ring of her songs stays lit. **Begin** shows when there is no started save.

### 8.4 Migration from v1
v1 is `{ v: 1, voice, shelf, done: [songIds], echoTier, duet? }` (detected by a numeric `shelf` or `echoTier` or an array `done`, not by `v`).
| v1 field | v2 |
|---|---|
| `voice` bell, box, piano, xylo, kitty | `prefs.voice` bell, harp, organ, glass, choir |
| `done` song ids | `carols`, keeping only `star lamb boat buns bridge frere oldman joy bells lullaby` |
| `duet` | `prefs.duet` |
| `shelf`, `echoTier` | dropped |
| (no story) | `started: false`, so the title shows **Begin**, and Free play opens her carols with their lit medallions |
The migrated value is written back as v2 on the first autosave. A test feeds a real v1 payload.

## 9. Modules, tests, hook, play script

### 9.1 Files
Delete: `src/kit/wood.js`, `src/kit/physics.js`, `src/games/twinkle-tunes/room.js`, `show.js`, `art.js`, `echo.js`, `keys.js`, `tunes.js` (its `advanceTune` moves into `carols.js`), `style.css` (rewritten), `src/style.css` (rewritten to the neutral shell, 6.2), `public/fonts/fredoka-700.woff2`, `public/fonts/OFL.txt`, the `matter-js` dependency in `package.json` and the lockfile, and the tests `test/kit-physics.test.js`, `test/kit-wood.test.js`, `test/twinkle-tunes-echo.test.js`, `test/twinkle-tunes-room.test.js`, `test/twinkle-tunes-keys.test.js`, plus whatever in `test/twinkle-tunes.test.js` and `test/twinkle-tunes-progress.test.js` refers to removed code. Keep `src/kit/touch.js`, `src/kit/motion.js`, `src/press.js` and their tests, and every `voice-*` and `audio-session` test. Do not touch `public/voice/**`, `src/voice/**` (except the one narrator entry), `src/audio.js`, `src/gesture.js`, `src/guards.js`, `src/pwa.js`, `src/sound.js`, `vercel.json`.
Add `src/ready.js` (copy of `sparkle-studio/shared/ready.js`) and `test/ready.test.js` (copy of `shared/ready.test.js`). `src/main.js` ends with `whenStyled(() => mount(root, { audio, onHome }));` (keep guards, voice input, service worker, audio creation as now). The stage has a `ResizeObserver` that calls `layout()`; `window.resize` too.

New files under `src/games/twinkle-tunes/`:
| File | Job |
|---|---|
| `game.js` | `mount(root, { audio, onHome })`: builds the stage, owns the scene state machine and the autosave, destroys timers and listeners on unmount. Under about 400 lines; the rest is split. |
| `data/puzzles.js`, `data/lines.js`, `data/creatures.js`, `data/carols.js`, `data/chapters.js` | The verified data (4.6, 2.5), creature table (2.1), the ten carols (from the old `songs.js`, minus `farm` and `moon`), chapter table (2.2 and 5.4). |
| `logic/check.js` | `check(puzzle, work)` and rule evaluators, a port of the reference in `docs/design/puzzles.mjs`. Pure. |
| `logic/solve.js` | The search used by the hint ladder and the tests: `completions(puzzle, work)`, `anySolution`, `countSolutions`. Pure. |
| `logic/hints.js` | The ladder state machine: `nextRung(state)`, `hintNote(puzzle, work)`, the 25 s idle schedule. Pure with an injected clock. |
| `logic/staff.js` | `staffPos`, `isOnLine`, row y, ledger stubs. |
| `logic/music.js` | `degreeFreq`, chord tones (`CHORDS`), `chordUnder`, phrase scheduling (from the old `music.js` and `songs.js`). |
| `logic/save.js` | key, `defaultSave`, `sanitize`, `migrate`, `load`, `store`, guarded storage. |
| `audio/voices.js`, `audio/room.js`, `audio/ambient.js`, `audio/ui.js` | Instruments (7), room, beds, interface sounds. |
| `view/layout.js` | `layout()` and the rect table (6.4). |
| `view/glass.js` | SVG helpers: `lead()`, `pane()`, filters (`glass`, `glassDark`, `wob`), gradients, solder. |
| `view/light.js` | Canvas: bloom, spill, rays, motes, vignette, with `lighter` compositing. |
| `view/stone.js`, `view/rose.js` | Stone background, the rose window (5.1) and its small icon. |
| `view/creature.js`, `view/girl.js`, `view/pip.js`, `view/cast.js` | Characters with states (6.6). |
| `view/board.js`, `view/choir.js`, `view/chips.js`, `view/staff.js`, `view/steps.js`, `view/shards.js`, `view/chords.js` | Interactive pieces (3.7). |
| `view/hud.js`, `view/buttons.js` | Lancet tiles, primary tiles, popover. |
| `scenes/title.js`, `story.js`, `wake.js`, `choice.js`, `puzzle.js`, `panecard.js`, `rest.js`, `window.js`, `free.js` (with `loom.js`, `carols.js`), `ending.js`, `notes.js` | One module per screen: `enter(ctx)`, `leave()`. |
| `scenes/places/*.js` | Six place painters (porch, tower, garden, loft, crypt, nave): backdrop, mid, props, light spec. |
| `dev/hook.js` | `window.__sparkleTest` (9.3). |
| `style.css` | Tokens (6.1), `@font-face`, layout from `--u`, everything else is SVG. |
Also: `scripts/play.mjs` (9.4), `scripts/make-icons.mjs` (6.9), `public/` icon and font changes, `README.md`.
Bundle: no new runtime dependency (`matter-js` goes); the target is well below 900 kB (the current total is 168 kB, 54 kB gzip).

### 9.2 Tests (`npm test`, node:test)
1. `puzzles.test.js`: for all 18 puzzles, the stored solution passes `check`; the counted number of solutions equals the numbers in 4.5 (p02 140, p09 27085, p13 8, p14 146, p15 1, p16 4, p17 4, p18 180 over 300 melodies; the rest 1); no puzzle has 0; `solution2` of p02 passes; every note of every stored solution and every target is in that puzzle's `tray`; every `tray` degree is 0..7; every phrase/shard note is 0..7.
2. `check.test.js`: each rule type has a passing and a failing case; `check` of an empty or wrong-length answer is false and never throws; harmonise and great reject a chord that does not hold the strong note.
3. `solve.test.js`: `completions` from every prefix of a stored solution contains that solution; `hintNote` returns a creature that keeps the puzzle solvable (for each puzzle and each prefix, a completion exists after placing the hinted note).
4. `hints.test.js`: ladder rises 1, 2, 3 and resets on a placement; idle schedule gives wiggles at 25 s and 85 s only, never a third; no wiggle while a finger is down.
5. `lines.test.js`: every line is at most 12 words; no line contains the English verb "do" (the syllable "Do" capitalised is allowed); every `who` is a known speaker; `{X}` and `{Y}` appear only where listed; every puzzle has `ask` and `done` lines; `RESPELL` maps the seven syllables; no line is cut with an ellipsis; the longest line is `open.pip` (12).
6. `staff.test.js`: `staffPos(d) === d`; lines for even `d`; a ledger stub only for `d` 0.
7. `save.test.js`: default; v1 migration (a real v1 payload); the two gate payloads; truncated JSON; storage that throws on get, set and remove; unknown chapter and puzzle ids; an answer that fails `check` is dropped; `songs` capped at 16; round trip of a full save.
8. `carols.test.js`: the ten carols' degrees are 0..7, no `farm` or `moon`, `advanceTune` and `phraseOwner` behave as before (ported tests).
9. `layout.test.js`: run `problems()` from `docs/design/layout.mjs` (moved to `logic/layout-table.js`) for the five modes and variants (no overlaps, nothing outside the screen, every control at least 64 px); then for 1024x768, 768x1024, 1366x1024, 744x1133 and 390x844 check the scaled and centred rects stay inside the safe area; labels of 15 px or more fit their tile (measured by a font-metrics stub with the longest label per tile).
10. `ready.test.js` (copied), the existing voice, audio, touch and motion tests unchanged.
11. A browser test in `scripts/play.mjs` (9.4), run by the gate.
12. Visual checks by the engineer, at 1024x768, 768x1024, 1366x1024, 744x1133, 390x844: no overlap, no clipped text, the longest line in every text holder (`open.pip`, `p06.ask`, the longest chip word `Question ends away from home`), Audrey at about a quarter of the screen height or more from 744 wide, Pip never covers her face, nothing covers the moon on the title.

### 9.3 `window.__sparkleTest` (set in `dev/hook.js`, installed by `mount`, removed on unmount; it never changes the game)
```js
window.__sparkleTest = {
  state(),            // { screen: 'title'|'story'|'wake'|'choice'|'puzzle'|'pane'|'rest'|'window'|'free'|'ending'|'notes'|'confirm',
                      //   chapter, puzzle, kind, slots, filled, solved, awake, done: [ids], hints, mode: 'land'|'port'|'phone',
                      //   saved: boolean, save: <sanitised save object copy> }
  rect(target),       // { x, y, w, h, cx, cy } in viewport pixels, or null if not on screen. target is a name string:
                      //   'begin' 'continue' 'new' 'free' 'grownups' 'home' 'next' 'skip' 'go' 'lamp' 'sing' 'undo' 'hint'
                      //   'window' 'sound' 'stay' 'nextChapter' 'yes' 'keep' 'close'
                      //   or an object: { slot: i } { creature: degree } { lump: i } { step: i } { cell: i } { chord: 'I'|'IV'|'V' }
                      //   { shard: i } { choice: creatureId } { column: i } { up: true } { down: true } { short: true } { long: true }
  next(),             // the next real input that moves the game toward the stored solution, never performing it:
                      //   { type: 'tap', at: {x, y}, why } | { type: 'drag', from: {x, y}, to: {x, y}, why } | null
  solution(),         // the stored solution of the open puzzle, or null
}
```
`next()` covers **every** screen: title (`begin` or `continue`), story and ending pages (`next`), wake (the next dull lump among Badger, Hare, Owl, then `go`), choice (the soft friend), puzzle (below), pane card (`next`), resting (`nextChapter`), confirm (`yes`). In a puzzle it uses the same search as the hint ladder (a completion consistent with what is on the board, else the stored solution), so it works from any state, including after a reload.

### 9.4 `scripts/play.mjs` (the gate contract)
`export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` returns `{ solved, continued, reset }`.
1. Wait for `__sparkleTest` (poll `window.__sparkleTest` for up to 5 s). `shot('title')`. Assert `state().screen === 'title'`.
2. Fresh storage: tap `begin`. Tap `next` through the seven opening pages (assert the screen becomes `wake`). In `wake`, tap `{ lump: 0 }`, `{ lump: 2 }`, `{ lump: 4 }` (Badger, Hare, Owl), tap `go`.
3. `act()`: `const a = __sparkleTest.next()`; perform it with `tap` or `drag` (real pointer input); then `await page.waitForFunction(before => JSON.stringify(__sparkleTest.state()) !== before, before, { timeout: 3000 })` (a change of state, never a fixed sleep: the p02 wake-in of the singers can swallow a tap that comes too early, so `act()` repeats `next()` until the state changes). Loop `act()` until the puzzle is `solved`; assert progress or fail with `state()`. When the pane card shows (`screen === 'pane'`), `shot('pane')`, tap `next`.
4. Solve **p01** (sort: two drags) and **p02** (four taps on creatures). `solved = 2`. Take screenshots at each step (title, wake, p01, pane, p02).
5. Open p03, place one jewel by `next()` (one drag). Assert `state().save.work` records it (and is not `solved`). `await reload()`.
6. After reload assert `screen === 'title'` and a `continue` rect exists; tap it; assert `screen === 'puzzle'`, `puzzle === 'p03'`, `filled` is what it was; set `continued = true`.
7. `await reload()` once more (the title shows `continue` again), tap `new`, assert `screen === 'confirm'`, tap `yes`, assert `screen === 'story'`, `state().save.done` is empty and `state().save.chapter === 1`; set `reset = true`. (Home is never tapped: it leaves for the hub.)
8. Return `{ solved: 2, continued: true, reset: true }`. The whole run must finish in under about 50 seconds per cell (four cells share six minutes): no waits on audio; the lead wipe and the pane sequence accept the next tap immediately.
Notes for the build: the gate blocks `.wasm` and `.onnx` and mutes audio; narration must fall back silently. It checks that every external request is absent, all targets reported small (under 60 px) as warnings, the page does not scroll, the first 80 `button`, `canvas` and `svg` elements have the same sizes with a 500 ms late stylesheet (so create the DOM in one deterministic order, no random element counts; seed everything), a broken or throwing storage does not blank the app, the service worker installs, and the offline reload is non-empty.

### 9.5 Build order (each bullet is one to three commits; commit as you go)
1. Fonts and tokens, `ready.js`, delete wood and physics, empty stage that builds; `sw.js` paths; icons and manifest colours. 2. `save.js` with sanitising and migration plus tests. 3. `check.js`, `solve.js`, puzzle data, tests with counts. 4. `lines.js` and its lint test. 5. `layout.js` and rect tests. 6. `glass.js`, `stone.js`, `light.js`: the porch backdrop with real light; look and improve round 1. 7. Audrey, Pip, then the eight singers, one commit each state; round 2. 8. Buttons, HUD, board, choir, slots; drag and tap placement. 9. Title scene and the story pages. 10. Wake scene and puzzle p01 end to end (steps). 11. Pane sequence and card, rose window, resting scene; round 3. 12. Hints, idle wiggle, undo. 13. p02, p03, then the other kinds one at a time: echo (p04 to p06, ghost beads), beats (p07 to p09), staff (p10 to p12, including the reveal), order (p13), chips and rule puzzles (p14, p15), chords (p16 to p18). Commit after each puzzle with its scene. 14. The other five places, one commit each, and their ambience. 15. Choice scenes and mending. 16. Window screen and replay. 17. Free play: Play, Carols, Loom, saved songs, replace flow. 18. Ending scene. 19. Sound: instruments, room, ambience, interface sounds. 20. Pause offer, grown-ups note, new game confirm. 21. `play.mjs`, `__sparkleTest`, gate; fix every WARN. 22. Round 4 of art at all five viewports; the Bible's repeated-defect checklist (labels in frames, Audrey size and consistency, no clipped lines, clothes and faces). 23. README, icons, hub tile.
The repo must build at each commit where practical; never amend, squash or rebase; do not push.

### 9.6 Grown-ups note (text for the corner panel)
- **What this teaches.** Hearing high and low; the eight notes of a scale and their names (Do Re Mi); steps and skips; long and short notes; the five-line staff; phrases, and the feeling of question and answer; chords (Home, Away, Almost are the I, IV and V chords of C major); and making a tune under rules. Everything is in C major on the white keys, with real public-domain melodies (Ode to Joy, Twinkle Twinkle, Mary Had a Little Lamb, Jingle Bells, Frere Jacques and others).
- **A question to talk about.** "Which friend do you want to hear first, and why? What does the quiet one sound like when the loud one stops?"
- **Away from the screen.** Hum a tune together and take turns finishing each other's phrases: one asks (stop on a note that wants to go on), one answers (come home on Do).
- **Credits.** Tunes are public domain. Fonts: Uncial Antiqua and Andika (SIL Open Font Licence, see the licence files). The voices are made by a computer (Supertonic 3).
- **Note names, for a grown-up.** Do C, Re D, Mi E, Fa F, Sol G, La A, Ti B. On the staff, E G B sit on lines and F A C in spaces. The treble clef's curl circles the G line (the clef is a decorated old letter G).

### 9.7 Accessibility
Every control is a real `button` with an accessible name that matches its visible word (creatures: "Badger, sings Do"; jewels: "Badger in slot 3"; chips: their sentence with "kept" or "not yet"). The spoken or shown line sits in one `aria-live="polite"` region. Colour is never the only cue (silhouette, pips, height, check marks on kept chips, perch order). Focus rings are amber 3 px outlines. All drag actions have the tap equivalent of 3.2. Reduced motion is honoured (6.7).

### 9.8 Notes on the gate
Reading `qa/gate.mjs` I found nothing to edit. Two things worth knowing: the gate grabs storage keys by a regex over all JS in `src/games/twinkle-tunes` (any other `'sparkle-...'` literal there would be written with garbage, harmless but wasteful), and its late-stylesheet check compares element sizes of the first 80 `button`, `canvas` and `svg` nodes, so the title must build the same nodes in the same order every time.

## 10. Build status and changes made while building

All of sections 2 to 9 is built: title with Begin, Continue and New game; the seven opening pages; the wake scene; six chapters with their six places, eighteen puzzles, choices and mending; the pane card, resting scenes, Window screen with replay; Free play (Play, Loom, Carols); the ending; the grown-ups note; save v2 with v1 migration; five instruments, the stone room, ambient beds and interface sounds; icons, favicon, manifest, hub tile and README; `scripts/play.mjs`; and the tests (`npm test`: 158 tests). `docs/design/art/` keeps the two reference windows and the first creature sketches. The gate (`qa/gate.mjs twinkle-tunes`) passes in four cells with no warnings, and the whole story was played through real pointer input at 1024x768 and 768x1024 by `next()` from the hook (title to the last ending page, about 130 seconds).

### Flaws found in the spec, and what was done
1. **Narrator voice**: section 2.1 says `F4`. `test/voice-speakers.test.js` (shared, not ours) rejects `F4` as a flat voice. The narrator is `F3` at speed 0.78, like the other narrators (no cast member has it).
2. **Chip height**: 44 px (4.1, 6.4), not 72 px (6.5). Seven chips of p18 need it. On a phone a puzzle with more than four chips shows a **Rules** button in the top bar, between Home and Sound (a 64 px tile with its word inside, like Sound and Window), so the Choir keeps its whole grid of four and four; it opens the chips as a list.
3. **p18 does not fit in the default board**: seven chips, a melody row and a chord row need about 430 px. A `Tall` layout variant (`landTall`, `portTall` in `logic/layout-table.js`) makes the board 392 px (landscape) or 430 px (portrait) tall. The seven chips stand in two even columns with the long chord rule across both (see 4.1), which is what lets the board stay that short. In landscape the three chord glasses sit in a strip under the board and the eight friends keep the whole width, 92 px each (`test/layout.test.js` holds this at 80 px or more). On a phone the melody and chord cells make two bands (a melody row with its chord row under it, twice).
4. **Title lettering**: 104 px Uncial cannot sit in a 400 px transom. The name is two lines in live SVG across the porch transom (about 65 px at the landscape size), fitted with `textLength`. The chapel is drawn larger (62 percent of the height in landscape) so that it reads.
5. **Phone and portrait line holders**: the line strip is 78 px (portrait) and 100 px (phone) tall so that the longest line fits in two (or three) lines at 24 px or more.
6. **`play.mjs` and sort puzzles**: `state().filled` for a steps puzzle is the number of steps with the right friend, and `save.work.notes` holds the arrangement after the first swap.
7. **Staff slots**: eight staff columns in 630 px leave 63 px for each slot; the clef column is 76 px wide and slots are exactly 64 px.
8. **Gate**: nothing to change. It does click `[role=button]` elements for the small-target warning; none was reported.
9. **Heart pane**: the Great Song's heart pane is lit by the ending, not by p18 (as 5.1 says); p18 itself lights its light.
10. **Nave puzzles**: the great rose window is painted behind the translucent Board (so that the Board is "the great window" and her own lit panes glow through it). The Window, Free play and Ending screens draw the rose on top at full size.
11. **The ending**: lines run `end.1`, `end.2`, `end.3`, `end.mia`, `end.luke`, `end.4`, `end.daddy`, `end.5`, `end.6`, `end.7`. The family stands in a side door (the far end of the aisle is the window); Audrey is seen from behind. The three equal buttons appear after the last line.
12. **Jewels can be taken away** by dragging one off the Board (3.2), by Undo, or by tapping a slot to replace it.

### Where things are
`src/games/twinkle-tunes/`: `app.js` (stage, layout, save, speech, navigation), `scenes/` (one module per screen, `places/` for the six places and the title and story pictures), `view/` (glass kit, light canvas, characters, boards), `logic/` (pure: check, solve, hints, flow, staff, music, save, layout table), `audio/`, `data/` (puzzles, lines, creatures, carols, chapters), `dev/hook.js`.

### Round 1 review: what changed (two critics)
**Play and logic**
- `view/light.js`: a flash younger than its draw time got a negative radius when the light was redrawn with `now = 0` (reduced motion, resize, relayout), `createRadialGradient` threw inside `refresh()` and the puzzle was never judged. The flash age is clamped, `draw` defaults to the real clock, `refresh()` guards the light, and `changed()` schedules the judging before it refreshes. `test/light.test.js` and a reduced-motion cell in `scripts/play.mjs` cover it.
- `success()` saves the next step at once (next puzzle, resting scene or ending), so a reload on the pane card never reopens a solved puzzle; `resume()` also moves on if the saved puzzle is already done, and returns to the ending page she was on.
- `hushPointers(450)` runs in `app.go()`: triple taps on Next no longer fall through to the next screen. (The play script waits 560 ms between scene changes for this reason.)
- Hint: one pending rung-3 step at a time (`ui.hintBusy`), and the step is recomputed when it runs; shards show a halo at rung 1.
- Steps board: a cancelled drag, or one released outside the board, puts the friend back.
- Replay never overwrites a finished answer and never hides where the story was (the replay is dropped on Continue). New game keeps the Great Song (`heart`) as the question says.
- Carols and the p17 arrangement keep eighth notes (`Math.max(0.5, beats)`). Free play has a line per tab, Keep with fewer than three notes says why, the pause is offered only once it was shown, and the Hear label hides when the voice is off.
**Short landscape** (a phone held sideways, 844 x 390: `data-short` on the stage, landscape under 560 px high): not a design target of its own. The tablet landscape picture is scaled to about half, so words scale with it (15 px at the least; tile labels 12 px) instead of spilling out of their boxes, and the Great Song's seven rules become a Rules button and a list, as on a phone. Targets there are about 43 px: usable, not comfortable. A check that puts every scene's longest lines into every text holder passed at 1024x768, 768x1024, 1366x1024, 744x1133, 390x844 and 844x390 when this was written (a throwaway script outside the repo); `scripts/play.mjs` keeps the ending's lines honest at the gate's sizes.

**Layout**: the phone layouts have variants (`phoneLow` short choirs with a big Audrey, `phoneBeats` with the Short/Long stones in their own row, `phoneSteps`, `phoneShards` for p13, `phoneTall` for p18), all checked by `problems()`. The ending has a bottom band for words and buttons and a picture standing on a floor line above it; `scripts/play.mjs` checks the last frame at two sizes.
**Art**: the rose window sits in a stone arch with voussoirs and a shadowed reveal; unlit panes are smoky glass; the floor shafts are drawn crisp (light canvas at half resolution); the creatures are cut into lead facets; the staff is lead came with a gold edge; the title has a banner pane, a bigger chapel and coloured light on the path; the ending climbs from dark to dawn (door opens, family steps in, panes light in turn); openings throw shafts of their own light; Pip perches on the lantern, never on her face; name tags are glass tabs under the plinth.
**Not done (known)**: the chord named Home shares a word with the Home button; the six places still share one cartoon outline and a similar stone wall (only light, glass and props differ); Audrey's poses are the same set (no kneeling or pointing yet); the glass lattice behind the boards is the same diamond pattern in every chapter; the puzzle HUD keeps one recipe.

## 10. Review round 2 (changes and known gaps)

Changed: the choice scenes need a second tap on a friend (the first only lets her hear it), and the question comes at 3.4 s; the wake scene says its instruction at 2.5 s and nudges at 3.5 s; the Loom draft is saved in `save.draft` (kept through New game) and a kept pane shows in the Loom for a moment; the Grown-ups note scrolls; drops beyond the next free place are refused (the friend hops back); p04 is judged as a whole, p17 shows no per-bead light until the board is full and gains the chip "Use Away once" (rule `usesChord`), p16 is rated 6; `state().mode` is the layout mode everywhere (the stone is `state().stone` in puzzles); the ambient bed and the voice stop while the page is hidden; Window -> Free play -> Back returns to where the Window was opened; the Sound popover closes on a layout change. Look: the caption is dark glass with gold edge and a gap under the place plaque; slots and chord cells have a dashed gold rim; board glass is more saturated with a violet halo; floor shafts and bloom are about twice as strong; each place has its own stone (steel-blue tower, sandstone garden, oxblood loft, near-black crypt); the staff sits on pale parchment glass; unlit glass is darker and lit panes have a gold edge; the choir is larger and glows; the title window glows and throws colour on the path; phone choirs, free-play friends and chord cells are at least 60 to 64 px.

Known gaps (not done): the tool buttons still sit over the place art on the left in landscape; Audrey is still the flat-faceted figure (no new poses); the pane card still covers most of the puzzle; the ending has no additive flood of light; the p18 phone layout is crowded and Audrey is not visible there.
