// A quiet stand-in until audio/voices.js is wired: every call is safe and does nothing.
export function createSound() {
  const none = () => {};
  return { note: none, hold: () => none, tink: none, chord: none, ambient: none, setVoice: none, setRoom: none, setAmbience: none, wipe: none, fanfare: none, ui: none };
}
