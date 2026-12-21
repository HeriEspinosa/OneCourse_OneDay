// Pruebas unitarias de funciones puras del motor promocional (pronunciación y subtítulos).
import assert from 'node:assert/strict';
import test from 'node:test';
import { lineKey, speakable } from '../lib/voice.mjs';
import { buildSubtitles, PROMO_SCENES, splitSubtitleCues } from './promo-script.mjs';

test('speakable aplica reglas SAY y siempre cierra con punto', () => {
  assert.equal(
    speakable('El Método ONE usa API REST y MCP en GitHub'),
    'El Método Uan usa api rest y em ci pi en Guitjap.',
  );
  assert.equal(speakable('¿Listo?'), '¿Listo?');
  assert.equal(speakable('Dominio del 85 %'), 'Dominio del 85 por ciento.');
});

test('lineKey es determinista y sensible a la pronunciación', () => {
  const k1 = lineKey('OneCourse OneDay');
  const k2 = lineKey('OneCourse OneDay.');
  assert.equal(k1.length, 16);
  assert.equal(k1, k2);
});

test('splitSubtitleCues respeta el máximo de caracteres por línea', () => {
  for (const scene of PROMO_SCENES) {
    const cues = splitSubtitleCues(scene.text, 40);
    assert.ok(cues.length >= 1, `escena ${scene.id} sin cues`);
    for (const cue of cues) {
      for (const line of cue.split('\n')) {
        assert.ok(line.length <= 42, `línea demasiado larga (${line.length}): ${line}`);
      }
    }
  }
});

test('buildSubtitles cubre toda la duración del audio en formato SRT', () => {
  const { cues, srt } = buildSubtitles(
    [
      {
        startMs: 350,
        endMs: 5350,
        durationMs: 5000,
        text: PROMO_SCENES[0].text,
      },
    ],
    40,
  );
  assert.ok(cues.length >= 2);
  assert.equal(cues[0].startMs, 350);
  assert.equal(cues[cues.length - 1].endMs, 5350);
  assert.match(srt, /00:00:00,350 -->/);
});
