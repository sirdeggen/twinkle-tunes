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
- **Chapter 2.** Tower. `c2.1`, choice (`c2.2`, `c2.2b`, then `c2.first`), `c2.step` before p05. Puzzles p04 to p06; after p06, `p06.name`. Resting scene `c2.rest`.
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
| `quiet.1` | n | Pip is listening too. |

