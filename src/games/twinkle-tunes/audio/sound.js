// The game's whole sound in one small object: notes, chords, the interface's own sounds, pads and beds.
import { createVoices } from './voices.js';
import { createAmbient } from './ambient.js';
import { chordFreqs, degreeFreq } from '../logic/music.js';
import { ROOMS } from '../data/chapters.js';
import { CHORDS } from '../data/puzzles.js';

const TINKS = { place: [2400, 40, 0.05], undo: [1600, 30, 0.04], ui: [1100, 25, 0.03], tick: [1500, 22, 0.035] };

export function createSound(audio, getPrefs = () => ({})) {
  const voices = createVoices(audio);
  const ambient = createAmbient(audio);
  const prefs = () => { try { return getPrefs() || {}; } catch { return {}; } };
  if (prefs().voice) voices.setVoice(prefs().voice);
  ambient.enable(prefs().ambience !== false);
  const api = {
    /** One friend's note. `vel` is a gain (a soft friend sings softly). */
    note(deg, { dur = 0.6, vel = 1, at = 0, soft = false } = {}) { ambient.duck(); voices.note(deg, { dur, gain: vel, at, soft }); },
    hold(id, deg) { ambient.duck(); voices.hold(id, deg); },
    release(id) { voices.release(id); },
    chord(name, { dur = 0.9, at = 0, soft = true } = {}) { ambient.duck(); (CHORDS[name] || CHORDS.I).forEach((d, i, a) => voices.note(d + (i > 0 && d < a[0] ? 7 : 0), { dur, at, gain: 0.6, soft })); },
    tink(kind = 'place') { const [f, ms, p] = TINKS[kind] || TINKS.ui; voices.tink(f, ms, p); },
    setVoice(id) { voices.setVoice(id); },
    setRoom(chapter) { voices.setRoom(ROOMS[chapter] || ROOMS[1]); },
    ambient(name, level) { ambient.set(name, level); },
    setAmbience(on) { ambient.enable(on); },
    wipe() { voices.raw((c, dry, t) => { const len = Math.floor((c.sampleRate || 44100) * 0.3); const b = c.createBuffer(1, len, c.sampleRate || 44100); const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI); const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1400, t + 0.3); const g = c.createGain(); g.gain.value = 0.02; s.connect(f); f.connect(g); g.connect(dry); s.start(t); }); },
    /** A pane relights: its tune is played by the scene; this is the shimmer after it. */
    pane(pid) { void pid; voices.raw((c, dry, t) => { [1, 2, 3].forEach((m, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(degreeFreq(4) * m, t + 0.2); o.frequency.linearRampToValueAtTime(degreeFreq(4) * m * 1.02, t + 1.4); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t + 0.2); g.gain.linearRampToValueAtTime(0.04 / (i + 1), t + 1.0); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); o.connect(g); g.connect(dry); o.start(t + 0.2); o.stop(t + 1.9); }); }); },
    /** A soft open fifth (rest) or all eight friends together (ending). */
    fanfare(kind) {
      voices.raw((c, dry, t) => {
        const degs = kind === 'ending' ? [0, 2, 4, 7, 9, 11, 13, 14] : [0, 4]; const len = kind === 'ending' ? 8 : 4;
        degs.forEach((d, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = degreeFreq(d) * (d >= 14 ? 1 : 1); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05 / (1 + i * 0.1), t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(dry); o.start(t); o.stop(t + len + 0.1); });
      });
    },
    freqs: chordFreqs,
    dispose() { voices.dispose(); ambient.dispose(); },
    voices,
  };
  return api;
}
