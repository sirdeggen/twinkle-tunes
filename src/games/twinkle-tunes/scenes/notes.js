// The grown-ups note and the new-game question: small overlays on the title.
import { press } from './base.js';
import { tile, primary } from '../view/hud.js';
import { VOICE_CREDIT } from '../../../sound.js';

const NOTE = [
  ['What this teaches', 'Hearing high and low; the eight notes of a scale and their names (Do Re Mi); steps and skips; long and short notes; the five-line staff; phrases, and the feeling of question and answer; chords (Home, Away and Almost are the I, IV and V chords of C major); and making a tune under rules. Everything is in C major on the white keys, with real public-domain melodies (Ode to Joy, Twinkle Twinkle, Mary Had a Little Lamb, Jingle Bells and others).'],
  ['A question to talk about', '\u201cWhich friend do you want to hear first, and why? What does the quiet one sound like when the loud one stops?\u201d'],
  ['Away from the screen', 'Hum a tune together and take turns finishing each other\u2019s phrases: one asks (stop on a note that wants to go on), one answers (come home on Do).'],
  ['Note names, for a grown-up', 'Do C, Re D, Mi E, Fa F, Sol G, La A, Ti B. On the staff, E G B sit on lines and F A C in spaces. The treble clef\u2019s curl circles the G line (the clef is a decorated old letter G).'],
  ['Credits', `The tunes are public domain. Fonts: Uncial Antiqua and Andika (SIL Open Font Licence, see the licence files). ${VOICE_CREDIT}`],
];

/** Open the grown-ups note. Returns a close function. */
export function openNotes(app, onClose) {
  const el = document.createElement('div'); el.className = 'modal notes';
  const panel = document.createElement('div'); panel.className = 'notes-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Note for grown-ups');
  panel.innerHTML = `<h2>For grown-ups</h2><div class="cols">${NOTE.map(([h, t]) => `<section><h3>${h}</h3><p>${t}</p></section>`).join('')}</div>`;
  const close = tile({ id: 'close', label: 'Close', icon: 'close', size: 84 }); close.classList.add('notes-close');
  press(close, () => done(), { repeat: false });
  el.append(panel, close); app.overlayEl.appendChild(el);
  app.overlay = 'notes';
  const lay = () => {
    const u = app.frame.u; const W = app.W; const H = app.H; const mode = app.frame.mode;
    const pw = mode === 'land' ? Math.min(W - 48, 940 * u) : W * 0.9; const ph = mode === 'land' ? Math.min(H - 70, 640 * u) : Math.min(H - 150, 860 * u);
    Object.assign(panel.style, { width: `${pw}px`, height: `${ph}px`, left: `${(W - pw) / 2}px`, top: `${(H - ph) / 2 - 8}px` });
    panel.classList.toggle('one', mode !== 'land');
    const size = (mode === 'phone' ? 17 : mode === 'land' ? 19 : 18);
    panel.style.fontSize = `${size}px`;
    // shrink the type until it fits (it never scrolls)
    let fs = size;
    while (panel.scrollHeight > panel.clientHeight + 1 && fs > 14) { fs -= 0.5; panel.style.fontSize = `${fs}px`; }
    Object.assign(close.style, { left: `${(W - pw) / 2 + pw - 60 * u}px`, top: `${(H - ph) / 2 - 8 - 42 * u}px`, width: `${84 * u}px`, height: `${84 * u}px` });
  };
  lay();
  const relay = () => lay();
  app.overlayRelayout = relay;
  function done() { el.remove(); app.overlay = null; app.overlayRelayout = null; onClose?.(); }
  return { close: done, el, closeBtn: close };
}

/** The question before a new game: one picture, one line, two equal buttons. */
export function openConfirm(app, { onYes, onKeep }) {
  const el = document.createElement('div'); el.className = 'modal confirm';
  const win = document.createElement('div'); win.className = 'confirm-win'; win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', 'Start the story again?');
  win.innerHTML = `<svg class="confirm-pic" viewBox="0 0 120 120" aria-hidden="true"><path d="M20 112 V50 Q20 14 60 4 Q100 14 100 50 V112 Z" fill="#0E0D22" stroke="#07060C" stroke-width="6"/><g transform="translate(60 66)"><path d="M-9 -22 Q0 -36 9 -22" fill="none" stroke="#07060C" stroke-width="3.4"/><path d="M-16 -18 h32 l-5 40 h-22 Z" fill="url(#g-brass)" stroke="#07060C" stroke-width="3.4"/><path d="M-10 -12 h20 l-4 28 h-12 Z" fill="url(#g-amber)"/><circle cy="2" r="30" fill="url(#hot)"/></g></svg><p class="confirm-line" aria-live="polite"></p>`;
  const line = win.querySelector('.confirm-line');
  const yes = primary({ id: 'yes', label: 'Yes, start again', icon: null }); yes.classList.add('plain', 'confirm-btn');
  const keep = primary({ id: 'keep', label: 'Keep my story', icon: null }); keep.classList.add('confirm-btn');
  press(yes, () => { done(); onYes(); }, { repeat: false }); press(keep, () => { done(); onKeep?.(); }, { repeat: false });
  el.append(win, yes, keep); app.overlayEl.appendChild(el);
  app.overlay = 'confirm';
  app.say('new.ask', line);
  const lay = () => {
    const u = app.frame.u; const W = app.W; const H = app.H;
    const ww = Math.min(W - 32, 640 * u); const wh = 330 * u;
    Object.assign(win.style, { width: `${ww}px`, height: `${wh}px`, left: `${(W - ww) / 2}px`, top: `${H / 2 - wh / 2 - 60 * u}px` });
    const bw = Math.min((ww - 20 * u) / 2, 300 * u);
    for (const [b, x] of [[yes, (W - ww) / 2 + (ww - 2 * bw - 20 * u) / 2], [keep, (W - ww) / 2 + (ww - 2 * bw - 20 * u) / 2 + bw + 20 * u]]) Object.assign(b.style, { left: `${x}px`, top: `${H / 2 - wh / 2 - 60 * u + wh - 96 * u - 18 * u}px`, width: `${bw}px`, height: `${96 * u}px`, minWidth: '0' });
  };
  lay(); app.overlayRelayout = lay;
  function done() { el.remove(); app.overlay = null; app.overlayRelayout = null; app.hush(); }
  return { close: done, yes, keep, el };
}
