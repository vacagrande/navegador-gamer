import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDistance, phraseFor, createSpeaker } from '../js/voice.js';

const voice = {
  far: 'Forastero,', near: 'Atento, vaquero,', now: '¡Ahora!',
  arrive: 'Llegaste, forastero. Fin del camino.', reroute: 'Buscando otro camino.', rate: 1, pitch: 1,
};
const maneuver = { verbal: 'Gire a la derecha en Calle Mayor.' };

test('formatDistance rounds to 50 m above 100', () => assert.equal(formatDistance(487), '500 metros'));
test('formatDistance rounds to 10 m below 100', () => assert.equal(formatDistance(73), '70 metros'));
test('formatDistance uses kilometres with comma from 1000', () => assert.equal(formatDistance(1234), '1,2 kilómetros'));
test('formatDistance says 1 kilómetro for exactly 1 km', () => assert.equal(formatDistance(1000), '1 kilómetro'));

test('phraseFor far stage', () => {
  assert.equal(
    phraseFor(voice, { stage: 'far', distanceM: 487, maneuver }),
    'Forastero, en 500 metros, gire a la derecha en Calle Mayor.',
  );
});

test('phraseFor now stage', () => {
  assert.equal(phraseFor({ ...voice, now: 'Ahora,' }, { stage: 'now', distanceM: 20, maneuver }), 'Ahora, gire a la derecha en Calle Mayor.');
});

test('phraseFor arrive stage returns theme arrival line', () => {
  assert.equal(phraseFor(voice, { stage: 'arrive', distanceM: 0, maneuver }), voice.arrive);
});

test('capitalizes after a prefix that ends a sentence', () => {
  const v = { ...voice, far: '¡Atención, aventurero!', now: '¡Ahora!' };
  assert.equal(phraseFor(v, { stage: 'far', distanceM: 200, maneuver }), '¡Atención, aventurero! En 200 metros, gire a la derecha en Calle Mayor.');
  assert.equal(phraseFor(v, { stage: 'now', distanceM: 10, maneuver }), '¡Ahora! Gire a la derecha en Calle Mayor.');
});

test('keeps lowercase after a colon prefix', () => {
  const v = { ...voice, now: 'Ejecuta ahora:' };
  assert.equal(phraseFor(v, { stage: 'now', distanceM: 10, maneuver }), 'Ejecuta ahora: gire a la derecha en Calle Mayor.');
});

function fakeSynth() {
  const calls = [];
  return { calls, getVoices: () => [], cancel: () => calls.push('cancel'), speak: (u) => calls.push(`speak:${u.text}`) };
}
globalThis.SpeechSynthesisUtterance ??= class { constructor(text) { this.text = text; } };

test('speaker queues phrases instead of cutting the one being spoken', () => {
  const synth = fakeSynth();
  const speaker = createSpeaker(synth);
  speaker.say('uno');
  speaker.say('dos');
  assert.deepEqual(synth.calls, ['speak:uno', 'speak:dos']);
});

test('speaker interrupts only when asked', () => {
  const synth = fakeSynth();
  createSpeaker(synth).say('urgente', {}, { interrupt: true });
  assert.deepEqual(synth.calls, ['cancel', 'speak:urgente']);
});

test('subtitles stay up longer for longer lines, within limits', async () => {
  const { subtitleMs } = await import('../js/voice.js');
  assert.equal(subtitleMs(''), 3000);
  assert.ok(subtitleMs('En 200 metros, gira a la derecha en Calle Mayor.') > 3000);
  assert.equal(subtitleMs('x'.repeat(1000)), 9000);
});
