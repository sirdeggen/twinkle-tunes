import { portrait } from '../../kit/wood.js';
import { bead } from '../../kit/wood.js';
import { clampFrame } from '../../kit/motion.js';
import { bindPress } from '../../press.js';
import { createVoice } from '../../sound.js';
import {
  ARROW_LEFT,
  ARROW_RIGHT,
  DUET_ICON,
  ECHO_ICON,
  FRIEND_SVG,
  HINT_STAR,
  HOME_ICON,
  MOON_SLOT,
  PARTY_STAR,
  TIER_STAR,
  TUNE_ICONS,
  VOICE_ICONS,
} from './art.js';
import {
  ECHOES_PER_ROUND,
  ECHO_TIERS,
  afterEcho,
  clampTier,
  echoLevel,
  echoStep,
  makePattern,
  makeRng,
} from './echo.js';
import { chordUnder, degreeFreq, phraseOwner, shouldNudge } from './music.js';
import { loadProgress, markDone, nextSuggested, saveProgress } from './progress.js';
import { pickNote } from './keys.js';
import { BEAD_BOX, createEchoRoom } from './room.js';
import { createShow } from './show.js';
import {
  SHELVES,
  SONGS,
  SONG_IDS,
  flattenSong,
  layoutPhrase,
  phraseAt,
  scheduleRange,
  shelfOf,
  songById,
} from './songs.js';
import './style.css';
import { VOICE_IDS, createVoices } from './tones.js';
import { NOTES, advanceTune } from './tunes.js';

const VOICES = [
  { id: 'bell', label: 'Bells' },
  { id: 'box', label: 'Music box' },
  { id: 'piano', label: 'Soft piano' },
  { id: 'xylo', label: 'Xylophone' },
  { id: 'kitty', label: 'Kitty' },
];

const SHELF_ORDER = SHELVES.flatMap((shelf) => shelf.songs);

function localStore() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function starPoints(radius) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const arm = i % 2 === 0 ? radius : radius * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    points.push(`${(Math.cos(angle) * arm).toFixed(1)},${(Math.sin(angle) * arm).toFixed(1)}`);
  }
  return points.join(' ');
}

export function mount(root, { audio, onHome }) {
  const store = localStore();
  const progressOptions = {
    songIds: SONG_IDS,
    voiceIds: VOICE_IDS,
    shelfCount: SHELVES.length,
    tierCount: ECHO_TIERS.length,
  };
  let progress = loadProgress(store, progressOptions);
  const voices = createVoices(audio);
  voices.setVoice(progress.voice);

  const keyMarkup = NOTES.map((note, index) => `
    <button class="tt-key" type="button" data-note="${index}" aria-label="${note.label}" style="--pad:${note.pad};--shade:${note.shade};--spark:${note.spark}">
      <span class="tt-hint" aria-hidden="true">${HINT_STAR}</span>
      <span class="tt-friend">${FRIEND_SVG[index]}</span>
      <span class="tt-bar" aria-hidden="true"></span>
    </button>
  `).join('');
  const castMarkup = ['audrey', 'mia', 'daddy', 'mommy', 'luke'].map((id) => `
    <span class="tt-doll" data-who="${id}">${portrait(id, { id: `tt-cast-${id}` })}</span>
  `).join('');
  const voiceMarkup = VOICES.map((voice) => `
    <button class="tt-voice" type="button" data-voice="${voice.id}" aria-label="${voice.label}" aria-pressed="false">
      ${VOICE_ICONS[voice.id]}
    </button>
  `).join('');
  const tuneMarkup = SHELF_ORDER.map((id) => `
    <button class="tt-tune" type="button" data-tune="${id}" aria-label="${songById(id).label}" aria-pressed="false" hidden>
      ${TUNE_ICONS[id]}
      <span class="tt-done" aria-hidden="true">${HINT_STAR}</span>
    </button>
  `).join('');
  const tierMarkup = ECHO_TIERS.map((_, index) => `
    <button class="tt-tier" type="button" data-tier="${index}" aria-label="Echo stars ${index + 1}" aria-pressed="false">${TIER_STAR}</button>
  `).join('');
  const moonMarkup = Array.from({ length: ECHOES_PER_ROUND }, () => `<span class="tt-moon">${MOON_SLOT}</span>`).join('');

  root.innerHTML = `
    <section class="screen tt" data-game="twinkle-tunes" data-mode="free" data-shelf="0" aria-label="Twinkle Tunes">
      <div class="tt-tint" aria-hidden="true"><i></i><i></i><i></i></div>
      <canvas class="tt-sky" aria-hidden="true"></canvas>
      <button class="home-btn" type="button" aria-label="Home">${HOME_ICON}</button>
      <div class="tt-voices">${voiceMarkup}</div>
      <div class="tt-stage">
        <div class="tt-cast" aria-hidden="true">
          <div class="tt-window-lg"></div>
          <div class="tt-dolls">${castMarkup}</div>
          <div class="tt-bench"></div>
        </div>
        <div class="tt-follow" hidden>
          <div class="tt-phrases" aria-hidden="true"></div>
          <div class="tt-follow-row">
            <button class="tt-listen" type="button" aria-label="Listen">${portrait('audrey', { id: 'tt-listen-audrey' })}</button>
            <svg class="tt-path" aria-hidden="true"></svg>
            <button class="tt-duet" type="button" aria-label="Take turns" aria-pressed="false">${DUET_ICON}</button>
          </div>
        </div>
        <div class="tt-echo" hidden>
          <div class="tt-echo-row">
            <button class="tt-singer" type="button" aria-label="Sing it again">${portrait('audrey', { id: 'tt-singer-audrey' })}</button>
            <div class="tt-bubble">
              <div class="tt-window" aria-hidden="true"></div>
              <div class="tt-dots"></div>
              <div class="tt-floor" aria-hidden="true"></div>
              <div class="tt-moons">${moonMarkup}</div>
            </div>
          </div>
          <div class="tt-tiers">${tierMarkup}</div>
        </div>
      </div>
      <div class="tt-party" hidden aria-hidden="true">
        <div class="tt-party-badge"></div>
      </div>
      <div class="tt-tunes">
        <button class="tt-echo-btn" type="button" aria-label="Echo" aria-pressed="false">${ECHO_ICON}</button>
        <button class="tt-arrow" type="button" data-dir="-1" aria-label="Previous songs">${ARROW_LEFT}</button>
        <div class="tt-shelf">
          <div class="tt-shelf-dots" aria-hidden="true">${SHELVES.map(() => '<i></i>').join('')}</div>
          ${tuneMarkup}
        </div>
        <button class="tt-arrow" type="button" data-dir="1" aria-label="More songs">${ARROW_RIGHT}</button>
      </div>
      <div class="tt-keys">${keyMarkup}</div>
    </section>
  `;

  const screen = root.querySelector('.screen');
  screen.style.setProperty('--bead', `${BEAD_BOX}px`);
  const canvas = screen.querySelector('.tt-sky');
  const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const show = createShow(canvas, { reduced });
  const echoRoom = createEchoRoom({ reduced });
  const voice = createVoice({ audio, game: 'twinkle-tunes' });
  voice.prepare(SONGS.map((song) => song.label), { who: 'audrey' });
  const stage = screen.querySelector('.tt-stage');
  const followEl = screen.querySelector('.tt-follow');
  const phrasesEl = screen.querySelector('.tt-phrases');
  const pathEl = screen.querySelector('.tt-path');
  const listenBtn = screen.querySelector('.tt-listen');
  const duetBtn = screen.querySelector('.tt-duet');
  const echoEl = screen.querySelector('.tt-echo');
  const singerBtn = screen.querySelector('.tt-singer');
  const bubble = screen.querySelector('.tt-bubble');
  const dotsEl = screen.querySelector('.tt-dots');
  const moons = [...screen.querySelectorAll('.tt-moon')];
  const tierButtons = [...screen.querySelectorAll('.tt-tier')];
  const party = screen.querySelector('.tt-party');
  const partyBadge = screen.querySelector('.tt-party-badge');
  const homeBtn = screen.querySelector('.home-btn');
  const voiceButtons = [...screen.querySelectorAll('.tt-voice')];
  const echoBtn = screen.querySelector('.tt-echo-btn');
  const arrows = [...screen.querySelectorAll('.tt-arrow')];
  const shelfEl = screen.querySelector('.tt-shelf');
  const shelfDots = [...screen.querySelectorAll('.tt-shelf-dots i')];
  const tuneButtons = [...screen.querySelectorAll('.tt-tune')];
  const keys = [...screen.querySelectorAll('.tt-key')];
  const pointers = new Map();
  let beadSerial = 0;

  function wake() {
    try {
      audio.unlockFromGesture?.();
    } catch {
      // The note still waits for the mixer.
    }
  }

  function say(text, who) {
    voice.cancel();
    voice.speak(text, { who });
  }

  let mode = 'free';
  let shelf = progress.shelf;
  let follow = null;
  let echo = null;
  let partyState = null;
  let demo = null;
  let duet = Boolean(progress.duet);
  let lastFinished = null;
  let lastActivity = performance.now();
  let idleNudges = 0;
  let pathStart = -1;
  let pathDots = [];
  let alive = true;
  let last = 0;
  let raf = 0;
  const rng = makeRng((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
  const timers = new Map();

  // Every timer belongs to a group so a mode change or destroy() can clear it.
  function later(group, ms, fn) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, Math.max(0, ms));
    timers.set(id, group);
    return id;
  }

  function cancel(group) {
    for (const [id, owner] of timers) {
      if (group && owner !== group) continue;
      clearTimeout(id);
      timers.delete(id);
    }
  }

  function save() {
    saveProgress(store, progress);
  }

  function touch() {
    lastActivity = performance.now();
  }

  function centerOf(el) {
    const rect = el.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2 - canvasRect.left,
      y: rect.top + rect.height / 2 - canvasRect.top,
    };
  }

  function resize() {
    show.resize(screen.clientWidth, screen.clientHeight);
    const fit = stage.clientHeight;
    screen.style.setProperty('--fit', `${fit}px`);
    screen.style.setProperty('--stage-top', `${stage.offsetTop}px`);
    stage.toggleAttribute('data-short', fit < 250);
    stage.toggleAttribute('data-tiny', fit < 150);
    if (follow) renderPath(true);
    refitRoom();
  }

  function refitRoom() {
    if (mode !== 'echo' || !echo) return;
    const width = dotsEl.clientWidth;
    const height = dotsEl.clientHeight;
    if (width < 40 || height < 40) return;
    if (Math.abs(width - echoRoom.width) < 24 && Math.abs(height - echoRoom.height) < 24) return;
    const fallen = [...dotsEl.children].map((el) => el.dataset.fell === '1');
    echoRoom.reset(width, height, echo.pattern.length);
    parkBeads();
    fallen.forEach((did, index) => {
      if (!did) return;
      const dot = dotsEl.children[index];
      if (!dot) return;
      dot.dataset.fell = '1';
      echoRoom.drop(index, slotX(index));
    });
  }
  const observer = new ResizeObserver(() => resize());
  observer.observe(screen);

  function noteAt(x, y) {
    return pickNote(keys.map((key) => key.getBoundingClientRect()), x, y);
  }

  function stillHeld(note, exceptId) {
    for (const [id, held] of pointers) {
      if (id !== exceptId && held === note) return true;
    }
    return false;
  }

  function press(id, note) {
    const prev = pointers.get(id);
    if (prev === note) return;
    if (prev >= 0 && !stillHeld(prev, id)) keys[prev].classList.remove('is-down');
    pointers.set(id, note);
    keys[note].classList.add('is-down');
    voices.play(id, NOTES[note].freq);
    const rect = keys[note].getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    onPlayed(
      note,
      rect.left + rect.width / 2 - canvasRect.left,
      rect.top + 8 - canvasRect.top,
    );
  }

  function releasePointer(id) {
    if (!pointers.has(id)) return;
    const note = pointers.get(id);
    pointers.delete(id);
    voices.release(id);
    if (note >= 0 && !stillHeld(note, id)) keys[note].classList.remove('is-down');
  }

  function clearPointers() {
    for (const id of [...pointers.keys()]) releasePointer(id);
    voices.releaseAll();
  }

  function onPointerDown(event) {
    if (!alive) return;
    wake();
    if (event.target.closest('button:not(.tt-key)')) return;
    const note = noteAt(event.clientX, event.clientY);
    if (note < 0) return;
    if (event.cancelable) event.preventDefault();
    try {
      screen.setPointerCapture(event.pointerId);
    } catch {
      // Some iOS builds reject capture. Move events still arrive on the element.
    }
    press(event.pointerId, note);
  }

  function onPointerMove(event) {
    if (!pointers.has(event.pointerId)) return;
    const note = noteAt(event.clientX, event.clientY);
    if (note < 0) {
      const prev = pointers.get(event.pointerId);
      if (prev >= 0) {
        pointers.set(event.pointerId, -1);
        voices.release(event.pointerId);
        if (!stillHeld(prev, event.pointerId)) keys[prev].classList.remove('is-down');
      }
      return;
    }
    press(event.pointerId, note);
  }

  function onPointerEnd(event) {
    releasePointer(event.pointerId);
  }

  screen.addEventListener('pointerdown', onPointerDown, { passive: false });
  screen.addEventListener('pointermove', onPointerMove, { passive: false });
  screen.addEventListener('pointerup', onPointerEnd);
  screen.addEventListener('pointercancel', onPointerEnd);
  screen.addEventListener('lostpointercapture', onPointerEnd);

  // ---- Friends on the keys -------------------------------------------------

  function highlight(index, owner = null) {
    keys.forEach((key, i) => {
      const on = i === index;
      key.classList.toggle('is-next', on);
      if (on && owner) key.dataset.owner = owner;
      else delete key.dataset.owner;
      const hint = key.querySelector('.tt-hint');
      if (!on) {
        hint.classList.remove('tt-hint-pop');
        key.classList.remove('is-nudge');
      } else if (!hint.classList.contains('tt-hint-pop')) {
        void hint.offsetWidth;
        hint.classList.add('tt-hint-pop');
      }
    });
  }

  function clearHighlight() {
    for (const key of keys) {
      key.classList.remove('is-next', 'is-nudge');
      delete key.dataset.owner;
      key.querySelector('.tt-hint').classList.remove('tt-hint-pop');
    }
  }

  function singKey(note) {
    const key = keys[note];
    key.classList.remove('is-sing');
    void key.offsetWidth;
    key.classList.add('is-sing');
  }

  function nudge(note, sing) {
    const key = keys[note];
    if (!key) return;
    cancel('nudge');
    highlight(note, mode === 'follow' ? currentOwner() : null);
    key.classList.remove('is-nudge');
    void key.offsetWidth;
    key.classList.add('is-nudge');
    if (sing) voices.note(NOTES[note].freq, { gain: 0.4, dur: 0.5, soft: true });
    if (mode === 'echo') revealDot(echo?.pos ?? -1);
    later('nudge', 1700, () => key.classList.remove('is-nudge'));
  }

  // ---- Playing a line of notes (demos, echoes, finales) ---------------------

  function playSequence(items, { gain = 0.9, onNote, onEnd } = {}) {
    stopDemo();
    const token = {};
    demo = token;
    let started = false;
    const begin = () => {
      if (started || demo !== token || !alive) return;
      started = true;
      cancel('ready');
      // Notes go through withMix, so they wait for a running context instead of vanishing.
      for (const item of items) {
        voices.note(NOTES[item.note].freq, { at: item.at, dur: item.dur * 0.92, gain });
      }
      for (const item of items) {
        later('demo', item.at * 1000 + 30, () => {
          if (demo !== token) return;
          singKey(item.note);
          later('demo', Math.max(140, item.dur * 800), () => keys[item.note].classList.remove('is-sing'));
          onNote?.(item);
        });
      }
      const lastItem = items[items.length - 1];
      const endMs = lastItem ? (lastItem.at + lastItem.dur) * 1000 : 0;
      later('demo', endMs + 60, () => {
        if (demo !== token) return;
        demo = null;
        onEnd?.();
      });
    };
    token.cancelReady = voices.whenReady(begin);
    if (!started) later('ready', 700, begin);
  }

  function stopDemo() {
    if (!demo) return;
    demo.cancelReady?.();
    demo = null;
    cancel('demo');
    cancel('ready');
    voices.stopScheduled();
    for (const key of keys) key.classList.remove('is-sing');
    listenBtn.classList.remove('is-singing');
    singerBtn.classList.remove('is-singing');
    for (const dot of pathDots) dot.classList.remove('is-sing');
  }

  function playChord(note, chord, gain = 0.28) {
    for (const degree of chordUnder(note, chord)) {
      voices.note(degreeFreq(degree), { at: 0.05, dur: 1.1, gain, soft: true });
    }
  }

  // ---- Party ----------------------------------------------------------------

  function endParty() {
    cancel('party');
    partyState = null;
    show.endParty();
    screen.classList.remove('is-party');
    party.hidden = true;
  }

  function celebrateParty({ badge, ms, music, onDone }) {
    endParty();
    partyState = { onDone };
    partyBadge.innerHTML = badge;
    show.celebrate(ms, stage.offsetTop + stage.clientHeight / 2);
    screen.classList.add('is-party');
    party.hidden = false;
    partyBadge.style.animation = 'none';
    void partyBadge.offsetWidth;
    partyBadge.style.animation = '';
    music?.();
    later('party', ms, () => {
      const done = partyState?.onDone;
      endParty();
      done?.();
    });
  }

  // ---- Shelves and song buttons --------------------------------------------

  function setShelf(next, direction = 0) {
    shelf = ((next % SHELVES.length) + SHELVES.length) % SHELVES.length;
    screen.dataset.shelf = String(shelf);
    for (const button of tuneButtons) button.hidden = shelfOf(button.dataset.tune) !== shelf;
    shelfDots.forEach((dot, index) => dot.classList.toggle('is-on', index === shelf));
    show.setBright(shelf === SHELVES.length - 1 ? 1 : 0);
    if (direction) {
      shelfEl.classList.remove('is-slide-next', 'is-slide-back');
      void shelfEl.offsetWidth;
      shelfEl.classList.add(direction > 0 ? 'is-slide-next' : 'is-slide-back');
    }
    if (progress.shelf !== shelf) {
      progress = { ...progress, shelf };
      save();
    }
    updateSuggest();
  }

  function updateDoneMarks() {
    const done = new Set(progress.done);
    for (const button of tuneButtons) button.classList.toggle('is-done', done.has(button.dataset.tune));
  }

  function setTuneButton(id) {
    for (const button of tuneButtons) {
      const on = button.dataset.tune === id;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function updateSuggest() {
    for (const button of tuneButtons) button.classList.remove('is-suggest');
    for (const arrow of arrows) arrow.classList.remove('is-suggest');
    echoBtn.classList.remove('is-suggest');
    const free = mode === 'free' && !partyState;
    const next = nextSuggested(progress.done, SHELVES, lastFinished);
    show.setBase(free && !next ? 0.38 : 0);
    if (!free) return;
    if (!next) {
      if (progress.echoTier < ECHO_TIERS.length) echoBtn.classList.add('is-suggest');
      return;
    }
    const target = shelfOf(next);
    if (target === shelf) {
      tuneButtons.find((button) => button.dataset.tune === next)?.classList.add('is-suggest');
      return;
    }
    const ahead = (target - shelf + SHELVES.length) % SHELVES.length;
    arrows[ahead <= SHELVES.length / 2 ? 1 : 0].classList.add('is-suggest');
  }

  // ---- Leaving and entering modes ------------------------------------------

  function leaveMode() {
    stopDemo();
    cancel('flow');
    cancel('hint');
    cancel('nudge');
    endParty();
    clearHighlight();
    follow = null;
    echo = null;
    pathStart = -1;
    pathDots = [];
    followEl.hidden = true;
    echoEl.hidden = true;
    dotsEl.classList.remove('is-listening');
    setTuneButton(null);
    echoBtn.classList.remove('is-on');
    echoBtn.setAttribute('aria-pressed', 'false');
    singerBtn.classList.remove('is-waiting', 'is-singing', 'is-happy');
    show.calm();
    echoRoom.clear();
    idleNudges = 0;
  }

  function toFree() {
    leaveMode();
    mode = 'free';
    screen.dataset.mode = 'free';
    updateSuggest();
  }

  // ---- Follow the Stars ------------------------------------------------------

  function currentPhrase() {
    return phraseAt(follow.flat, follow.step);
  }

  function currentOwner() {
    if (!follow) return null;
    return phraseOwner(currentPhrase().index, duet);
  }

  function renderPhraseStars() {
    const now = currentPhrase().index;
    phrasesEl.innerHTML = follow.song.phrases.map((_, index) => {
      const owner = phraseOwner(index, duet);
      const state = index < now ? ' is-done' : index === now ? ' is-now' : '';
      return `<span class="tt-pstar${state}"${owner ? ` data-owner="${owner}"` : ''}>${TIER_STAR}</span>`;
    }).join('');
  }

  function renderPath(force = false) {
    if (!follow) return;
    const { start, end } = currentPhrase();
    if (!force && start === pathStart) {
      markPath();
      return;
    }
    pathStart = start;
    const width = pathEl.clientWidth;
    const height = pathEl.clientHeight;
    if (width < 40 || height < 40) {
      pathEl.innerHTML = '';
      pathDots = [];
      return;
    }
    const count = end - start;
    const radius = Math.max(8, Math.min(17, height / 9, width / (count * 3.1)));
    const dots = layoutPhrase(
      follow.flat.notes.slice(start, end),
      follow.flat.beats.slice(start, end),
      { width, height, pad: radius * 1.9 },
    );
    pathEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const line = dots.map((dot) => `${dot.x.toFixed(1)},${dot.y.toFixed(1)}`).join(' ');
    const star = starPoints(radius * 1.35);
    pathEl.innerHTML = `
      <polyline class="tt-path-line" points="${line}"/>
      ${dots.map((dot) => `
        <g class="tt-dot" transform="translate(${dot.x.toFixed(1)} ${dot.y.toFixed(1)})">
          <g class="tt-dot-in">
            <circle class="tt-dot-ball" r="${radius.toFixed(1)}" fill="${NOTES[dot.note].spark}"/>
            <polygon class="tt-dot-star" points="${star}"/>
          </g>
        </g>`).join('')}
    `;
    pathDots = [...pathEl.querySelectorAll('.tt-dot')];
    markPath();
  }

  function markPath() {
    if (!follow || pathStart < 0) return;
    pathDots.forEach((dot, i) => {
      const step = pathStart + i;
      dot.classList.toggle('is-done', step < follow.step);
      dot.classList.toggle('is-now', step === follow.step && !demo);
    });
  }

  function showNext() {
    if (mode !== 'follow' || !follow || follow.step >= follow.flat.notes.length) return;
    highlight(follow.flat.notes[follow.step], currentOwner());
    markPath();
  }

  function listen() {
    if (mode !== 'follow' || !follow || partyState) return;
    const { start, end } = currentPhrase();
    // Stop a phrase that is still singing first, so the star keeps its song face.
    stopDemo();
    if (pathStart !== start) renderPath();
    clearHighlight();
    listenBtn.classList.add('is-singing');
    const plan = scheduleRange(follow.flat, start, end);
    for (const dot of pathDots) dot.classList.remove('is-now');
    playSequence(plan, {
      onNote: (item) => {
        const dot = pathDots[item.step - start];
        if (!dot) return;
        dot.classList.remove('is-sing');
        void dot.getBoundingClientRect();
        dot.classList.add('is-sing');
      },
      onEnd: () => {
        listenBtn.classList.remove('is-singing');
        for (const dot of pathDots) dot.classList.remove('is-sing');
        touch();
        showNext();
      },
    });
  }

  function startSong(id) {
    if (mode === 'follow' && follow?.id === id && !partyState) {
      toFree();
      return;
    }
    const song = songById(id);
    if (!song) return;
    leaveMode();
    mode = 'follow';
    screen.dataset.mode = 'follow';
    follow = { id, song, flat: flattenSong(song), step: 0, wrong: 0 };
    if (shelfOf(id) !== shelf) setShelf(shelfOf(id));
    setTuneButton(id);
    updateSuggest();
    followEl.hidden = false;
    renderPhraseStars();
    renderPath(true);
    touch();
    say(song.label, 'audrey');
    listen();
  }

  function phraseDone(index, note, last) {
    const star = phrasesEl.children[index];
    if (star) {
      star.classList.remove('is-now');
      star.classList.add('is-done');
      const { x, y } = centerOf(star);
      show.ring(x, y, '#ffe07a');
    }
    const next = phrasesEl.children[index + 1];
    if (next && !last) next.classList.add('is-now');
    if (!last) playChord(note, follow.song.phrases[index].chord);
  }

  function followTap(note, x, y) {
    if (demo) {
      stopDemo();
      showNext();
    }
    const expected = follow.flat.notes[follow.step];
    show.burst(x, y, NOTES[note].spark, note === expected);
    const before = currentPhrase();
    const result = advanceTune(follow.flat.notes, follow.step, note);
    if (!result.advanced) {
      follow.wrong += 1;
      if (shouldNudge({ wrongStreak: follow.wrong })) {
        follow.wrong = 0;
        nudge(expected, false);
      }
      return;
    }
    follow.wrong = 0;
    idleNudges = 0;
    cancel('nudge');
    follow.step = result.step;
    const phraseEnded = result.done || follow.step >= before.end;
    if (phraseEnded) phraseDone(before.index, note, result.done);
    if (result.done) {
      markPath();
      finishSong();
      return;
    }
    markPath();
    if (phraseEnded) {
      // Let the finished phrase shine for a moment before the next one shows.
      later('flow', 380, () => {
        if (mode === 'follow' && follow && !demo) renderPath();
      });
    }
    showNext();
  }

  function finishSong() {
    const { id, flat } = follow;
    clearHighlight();
    lastFinished = id;
    progress = markDone(progress, id);
    save();
    updateDoneMarks();
    let end = flat.phraseStarts[1] ?? flat.notes.length;
    if (end < 6 && flat.phraseStarts[2]) end = flat.phraseStarts[2];
    const plan = scheduleRange(flat, 0, end, flat.bpm * 1.15).map((item) => ({ ...item, at: item.at + 0.55 }));
    const tail = plan[plan.length - 1];
    const ms = Math.max(3400, (tail.at + tail.dur + 0.9) * 1000);
    celebrateParty({
      badge: TUNE_ICONS[id],
      ms,
      music: () => {
        audio.ready();
        playSequence(plan, { gain: 0.95, onEnd: () => audio.golden() });
      },
      onDone: () => {
        if (mode === 'follow' && follow?.id === id) toFree();
      },
    });
  }

  // ---- Echo ------------------------------------------------------------------

  function renderTiers() {
    tierButtons.forEach((button, index) => {
      button.classList.toggle('is-won', index < progress.echoTier);
      const now = Boolean(echo) && index === echo.tier;
      button.classList.toggle('is-now', now);
      button.setAttribute('aria-pressed', now ? 'true' : 'false');
    });
  }

  function renderMoons(filled) {
    moons.forEach((moon, index) => {
      moon.classList.toggle('is-full', index < filled);
      if (index >= filled) moon.classList.remove('is-pop');
    });
  }

  function slotX(index) {
    const n = Math.max(1, echo?.pattern?.length || 1);
    const width = echoRoom.width || dotsEl.clientWidth || 420;
    return ((index + 0.5) / n) * width;
  }

  function parkBeads() {
    const width = echoRoom.width || dotsEl.clientWidth || 420;
    const n = Math.max(1, dotsEl.children.length);
    [...dotsEl.children].forEach((dot, index) => {
      if (dot.dataset.fell === '1') return;
      const x = ((index + 0.5) / n) * width;
      dot.style.transform = `translate(${x - BEAD_BOX / 2}px, 0px)`;
    });
  }

  function renderDots() {
    const tier = ECHO_TIERS[echo.tier];
    beadSerial += 1;
    const serial = beadSerial;
    dotsEl.innerHTML = echo.pattern.map((note, index) => `
      <span class="tt-edot" data-i="${index}">${bead({ r: 16, fill: NOTES[note].pad, id: `tt-bead-${serial}-${index}`, label: NOTES[note].label })}</span>
    `).join('');
    dotsEl.dataset.colors = tier.hint === 'miss' ? 'off' : 'on';
    const measure = () => {
      const width = dotsEl.clientWidth;
      const height = dotsEl.clientHeight;
      if (width < 40 || height < 40) return false;
      echoRoom.reset(width, height, echo.pattern.length);
      parkBeads();
      return true;
    };
    if (!measure()) {
      requestAnimationFrame(() => {
        if (alive && mode === 'echo') measure();
      });
    }
  }

  function lightDot(index) {
    const dot = dotsEl.children[index];
    if (!dot) return;
    dot.classList.add('is-lit');
    if (dot.dataset.fell === '1') {
      echoRoom.hop(index);
      return;
    }
    dot.dataset.fell = '1';
    echoRoom.drop(index, slotX(index));
  }

  function revealDot(index) {
    const dot = dotsEl.children[index];
    if (dot) dot.classList.add('is-shown');
  }

  function startEcho(tier) {
    if (mode === 'echo' && tier === undefined) {
      toFree();
      return;
    }
    const playTier = tier === undefined
      ? Math.min(progress.echoTier, ECHO_TIERS.length - 1)
      : clampTier(tier);
    if (mode !== 'echo') {
      leaveMode();
      mode = 'echo';
      screen.dataset.mode = 'echo';
      echoBtn.classList.add('is-on');
      echoBtn.setAttribute('aria-pressed', 'true');
      echoEl.hidden = false;
      updateSuggest();
      say('Listen.', 'mia');
    } else {
      stopDemo();
      endParty();
      cancel('flow');
      cancel('hint');
      clearHighlight();
    }
    echo = { tier: playTier, count: 0, pattern: null, pos: 0, phase: 'wait', wrong: 0 };
    renderTiers();
    renderMoons(0);
    nextEcho();
  }

  function nextEcho() {
    if (mode !== 'echo' || !echo) return;
    cancel('flow');
    echo.pattern = makePattern(echo.tier, echo.count, rng, echo.pattern);
    echo.pos = 0;
    echo.wrong = 0;
    renderTiers();
    renderMoons(echo.count);
    renderDots();
    echoListen();
  }

  function echoListen() {
    if (mode !== 'echo' || !echo?.pattern) return;
    cancel('hint');
    echo.phase = 'listen';
    clearHighlight();
    singerBtn.classList.remove('is-waiting', 'is-happy');
    singerBtn.classList.add('is-singing');
    dotsEl.classList.add('is-listening');
    for (const dot of dotsEl.children) dot.classList.remove('is-lit');
    const tier = ECHO_TIERS[echo.tier];
    const items = echo.pattern.map((note, index) => ({
      step: index,
      note,
      at: 0.2 + index * tier.gap,
      dur: tier.gap * 0.86,
    }));
    playSequence(items, {
      onNote: (item) => lightDot(item.step),
      onEnd: () => {
        singerBtn.classList.remove('is-singing');
        later('flow', 260, echoPlay);
      },
    });
  }

  function echoPlay() {
    if (mode !== 'echo' || !echo) return;
    echo.phase = 'play';
    dotsEl.classList.remove('is-listening');
    for (const dot of dotsEl.children) dot.classList.remove('is-lit');
    touch();
    idleNudges = 0;
    const { hint } = ECHO_TIERS[echo.tier];
    if (hint === 'always' || (hint === 'first' && echo.pos === 0)) highlight(echo.pattern[echo.pos]);
  }

  function echoTap(note, x, y) {
    if (echo.phase !== 'play') {
      show.burst(x, y, NOTES[note].spark, false);
      if (echo.phase === 'wait') later('flow', 350, resumeEcho);
      return;
    }
    const result = echoStep(echo.pattern, echo.pos, note);
    show.burst(x, y, NOTES[note].spark, result.advanced);
    if (!result.advanced) {
      // Never a miss: the star shows the friend and sings it again.
      echo.wrong += 1;
      cancel('hint');
      const pos = echo.pos;
      later('hint', 420, () => {
        if (mode !== 'echo' || echo?.phase !== 'play' || echo.pos !== pos) return;
        highlight(result.hint);
        revealDot(pos);
        voices.note(NOTES[result.hint].freq, { gain: 0.55, dur: 0.5 });
        singerBtn.classList.remove('is-happy');
        void singerBtn.offsetWidth;
        singerBtn.classList.add('is-happy');
      });
      return;
    }
    cancel('hint');
    cancel('nudge');
    echo.wrong = 0;
    idleNudges = 0;
    echo.pos = result.pos;
    const landed = echo.pos - 1;
    dotsEl.children[landed]?.classList.add('is-done');
    echoRoom.hop(landed);
    if (result.done) {
      echoDone(note);
      return;
    }
    const { hint } = ECHO_TIERS[echo.tier];
    if (hint === 'always') highlight(echo.pattern[echo.pos]);
    else clearHighlight();
  }

  function echoDone(note) {
    echo.phase = 'cheer';
    clearHighlight();
    audio.chime();
    playChord(note, null, 0.3);
    const { x, y } = centerOf(bubble);
    show.ring(x, y, '#ffe07a');
    singerBtn.classList.remove('is-happy');
    void singerBtn.offsetWidth;
    singerBtn.classList.add('is-happy');
    renderMoons(echo.count + 1);
    moons[echo.count]?.classList.add('is-pop');
    const played = echo.tier;
    const next = afterEcho({ tier: echo.tier, count: echo.count });
    echo.tier = next.tier;
    echo.count = next.count;
    if (!next.roundDone) {
      later('flow', 1150, nextEcho);
      return;
    }
    const reached = Math.min(ECHO_TIERS.length, played + 1);
    if (reached > progress.echoTier) {
      progress = { ...progress, echoTier: reached };
      save();
    }
    later('flow', 650, () => {
      renderTiers();
      celebrateParty({
        badge: PARTY_STAR,
        ms: 3400,
        music: () => audio.celebrate(),
        onDone: nextEcho,
      });
    });
  }

  function pressSinger() {
    if (mode !== 'echo' || !echo) return;
    if (echo.phase === 'listen' || echo.phase === 'cheer') return;
    if (!echo.pattern || echo.pos >= echo.pattern.length) nextEcho();
    else echoListen();
  }

  // After the app was away, the star picks up by itself.
  function resumeEcho() {
    if (mode === 'echo' && echo?.phase === 'wait' && !partyState) pressSinger();
  }

  function pressTier(tier) {
    if (partyState) return;
    // The glowing star is the round being played: sing it again, keep the moons.
    if (mode === 'echo' && echo && tier === echo.tier) {
      touch();
      pressSinger();
      return;
    }
    startEcho(tier);
  }

  // ---- Every tap on a friend -------------------------------------------------

  function onPlayed(note, x, y) {
    touch();
    if (partyState) {
      show.burst(x, y, NOTES[note].spark, false);
      return;
    }
    if (mode === 'follow' && follow) {
      followTap(note, x, y);
      return;
    }
    if (mode === 'echo' && echo) {
      echoTap(note, x, y);
      return;
    }
    show.burst(x, y, NOTES[note].spark, false);
    show.nudge();
  }

  function checkIdle(now) {
    if (partyState || demo) return;
    let note = -1;
    if (mode === 'follow' && follow) note = follow.flat.notes[follow.step];
    else if (mode === 'echo' && echo?.phase === 'play') note = echo.pattern[echo.pos];
    if (note === undefined || note < 0) return;
    if (!shouldNudge({ idleMs: now - lastActivity })) return;
    lastActivity = now;
    idleNudges += 1;
    if (idleNudges <= 6) nudge(note, idleNudges <= 2);
  }

  // ---- Buttons ---------------------------------------------------------------

  function setVoice(id, preview) {
    voices.setVoice(id);
    for (const button of voiceButtons) {
      const on = button.dataset.voice === id;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (progress.voice !== id) {
      progress = { ...progress, voice: id };
      save();
    }
    if (preview) {
      voices.whenReady((ready) => {
        if (ready && alive) voices.note(NOTES[4].freq, { gain: 0.7, dur: 0.4 });
      });
    }
  }

  function setDuet(on) {
    duet = on;
    duetBtn.classList.toggle('is-on', on);
    duetBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (Boolean(progress.duet) !== on) {
      progress = { ...progress };
      if (on) progress.duet = true;
      else delete progress.duet;
      save();
    }
    if (follow) {
      renderPhraseStars();
      if (!demo) showNext();
    }
  }

  for (const button of voiceButtons) {
    bindPress(button, () => {
      if (!alive) return;
      wake();
      setVoice(button.dataset.voice, true);
    });
  }
  for (const button of tuneButtons) {
    bindPress(button, () => {
      if (!alive) return;
      wake();
      startSong(button.dataset.tune);
    });
  }
  for (const arrow of arrows) {
    bindPress(arrow, () => {
      if (!alive) return;
      wake();
      const dir = Number(arrow.dataset.dir);
      audio.whoosh?.(0.05);
      setShelf(shelf + dir, dir);
    }, { repeat: true });
  }
  for (const button of tierButtons) {
    bindPress(button, () => {
      if (!alive) return;
      wake();
      pressTier(Number(button.dataset.tier));
    });
  }
  bindPress(echoBtn, () => {
    if (!alive) return;
    wake();
    startEcho();
  });
  bindPress(listenBtn, () => {
    if (!alive) return;
    wake();
    touch();
    listen();
  });
  bindPress(singerBtn, () => {
    if (!alive) return;
    wake();
    touch();
    pressSinger();
  });
  bindPress(duetBtn, () => {
    if (!alive || partyState) return;
    wake();
    setDuet(!duet);
  });
  bindPress(homeBtn, () => {
    if (!alive) return;
    wake();
    onHome();
  });

  function onVisibility() {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      clearPointers();
      stopDemo();
      cancel('hint');
      cancel('nudge');
      if (partyState) {
        const done = mode === 'follow' ? partyState.onDone : null;
        endParty();
        done?.();
      }
      if (mode === 'echo' && echo && echo.phase !== 'play') {
        cancel('flow');
        echo.phase = 'wait';
        dotsEl.classList.remove('is-listening');
        for (const dot of dotsEl.children) dot.classList.remove('is-lit');
        singerBtn.classList.remove('is-singing', 'is-happy');
        singerBtn.classList.add('is-waiting');
        renderTiers();
        renderMoons(echo.count);
      }
      if (mode === 'follow' && follow) showNext();
      return;
    }
    touch();
    if (alive && !raf) raf = requestAnimationFrame(loop);
    if (mode === 'echo' && echo?.phase === 'wait') later('flow', 600, resumeEcho);
  }
  document.addEventListener('visibilitychange', onVisibility);

  function loop(now) {
    if (!alive) return;
    if (!last) last = now;
    const dtMs = clampFrame(now - last);
    last = now;
    show.frame(dtMs / 1000, now);
    if (mode === 'echo') {
      echoRoom.step(dtMs);
      echoRoom.paint(dotsEl);
    }
    checkIdle(now);
    raf = requestAnimationFrame(loop);
  }

  setVoice(progress.voice, false);
  setDuet(duet);
  updateDoneMarks();
  setShelf(shelf);
  resize();
  raf = requestAnimationFrame(loop);

  if (import.meta.env.DEV) {
    const params = new URLSearchParams(window.location.search);
    window.__twinkle = {
      get mode() {
        return mode;
      },
      get step() {
        return follow ? follow.step : 0;
      },
      get phrase() {
        return follow ? currentPhrase().index : -1;
      },
      get song() {
        return follow?.id ?? null;
      },
      get voice() {
        return voices.voice;
      },
      get shelf() {
        return shelf;
      },
      get progress() {
        return JSON.parse(JSON.stringify(progress));
      },
      get echoState() {
        return echo ? { ...echo, pattern: echo.pattern && [...echo.pattern], level: echoLevel(echo.tier, echo.count) } : null;
      },
      get demoPlaying() {
        return Boolean(demo);
      },
      get party() {
        return Boolean(partyState);
      },
      get expected() {
        if (follow) return follow.flat.notes[follow.step];
        if (echo?.pattern) return echo.pattern[echo.pos];
        return -1;
      },
      notes: NOTES,
      songs: SONG_IDS,
      startSong,
      startEcho,
      toFree,
      setShelf,
      // Jump near the end of the song so the finale can be checked quickly.
      almost() {
        if (!follow) return;
        stopDemo();
        follow.step = follow.flat.notes.length - 1;
        renderPhraseStars();
        renderPath(true);
        showNext();
      },
    };
    if (params.has('shelf')) setShelf(Number(params.get('shelf')) || 0);
    if (params.get('song')) startSong(params.get('song'));
    if (params.has('echo')) startEcho(clampTier(Number(params.get('echo')) || 0));
  }

  return {
    destroy() {
      alive = false;
      cancel();
      voice.destroy();
      echoRoom.destroy();
      voices.dispose();
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      screen.removeEventListener('pointerdown', onPointerDown);
      screen.removeEventListener('pointermove', onPointerMove);
      screen.removeEventListener('pointerup', onPointerEnd);
      screen.removeEventListener('pointercancel', onPointerEnd);
      screen.removeEventListener('lostpointercapture', onPointerEnd);
      pointers.clear();
      if (import.meta.env.DEV && window.__twinkle) delete window.__twinkle;
      root.replaceChildren();
    },
  };
}
