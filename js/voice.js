// Spoken turn-by-turn phrases, themed per map style.

export function formatDistance(m) {
  if (m >= 1000) {
    const km = Math.round(m / 100) / 10;
    if (km === 1) return '1 kilómetro';
    return `${String(km).replace('.', ',')} kilómetros`;
  }
  const step = m > 100 ? 50 : 10;
  return `${Math.max(step, Math.round(m / step) * step)} metros`;
}

const lcFirst = (s) => (s ? s[0].toLowerCase() + s.slice(1) : '');
const ucFirst = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
// After "¡Ahora!" a new sentence starts; after "Forastero," or "Ahora:" it continues.
const join = (prefix, rest) => `${prefix} ${/[!.?]$/.test(prefix) ? ucFirst(rest) : rest}`;

export function phraseFor(voice, announce) {
  const { stage, distanceM, maneuver } = announce;
  if (stage === 'arrive') return voice.arrive;
  const verbal = lcFirst(maneuver.verbal);
  if (stage === 'now') return join(voice.now, verbal);
  return join(voice[stage], `en ${formatDistance(distanceM)}, ${verbal}`);
}

// Browser-only wrapper around speechSynthesis.
export function createSpeaker(synth = globalThis.speechSynthesis) {
  let voice = null;
  const pickVoice = () => {
    if (!synth) return;
    const voices = synth.getVoices();
    voice = voices.find((v) => v.lang === 'es-ES') || voices.find((v) => v.lang.startsWith('es')) || null;
  };
  pickVoice();
  if (synth && 'onvoiceschanged' in synth) synth.onvoiceschanged = pickVoice;

  // Phrases queue up so a new one never cuts the one being spoken;
  // pass { interrupt: true } for urgent ones (turn now, reroute, arrival).
  function say(text, { rate = 1, pitch = 1 } = {}, { interrupt = false } = {}) {
    if (!synth || !text) return;
    if (interrupt) synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES';
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = pitch;
    synth.speak(u);
    console.info('[voz]', text);
  }

  // iOS only allows speech after a user gesture: call this from a tap.
  function unlock() {
    if (!synth) return;
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    synth.speak(u);
  }

  return { say, unlock, cancel: () => synth && synth.cancel() };
}

// How long an on-screen subtitle stays up: about 70 ms per character, 3–9 s.
export function subtitleMs(text) {
  return Math.min(9000, Math.max(3000, (text || '').length * 70));
}
