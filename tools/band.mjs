// Plays our own tunes on real instrument recordings (assets/audio/instruments, all CC0).
// Sample of the Blocky Tower music:  node tools/band.mjs out/sample.wav
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
export const sr = 44100; const DIR = 'assets/audio/instruments/', index = JSON.parse(fs.readFileSync(DIR + 'index.json'));
const raw = {}, load = f => raw[f] ??= (() => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', DIR + f, '-f', 'f32le', '-ac', '1', '-ar', sr, '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); })();
const LEVEL = { marimba: .3, xylo: .24, glock: .12, violin: .3, bass: .4, tuba: .5, trombone: .46, trumpet: .36, kick: .8, snare: .42, tom: .5, clap: .26, shaker: .13, hat: .13, crash: .26 };
const notes = {}, hits = {};
function note(name, midi) { // nearest recording, nudged to the exact note
  if (midi == null) { const a = index[name]; hits[name] = ((hits[name] ?? -1) + 1) % a.length; return load(a[hits[name]].file); }
  return notes[name + midi] ??= (() => { const s = index[name].reduce((a, b) => Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a), x = load(s.file), r = 2 ** ((midi - s.midi) / 12); return Float32Array.from({ length: (x.length - 2) / r | 0 }, (_, i) => { const p = i * r, j = p | 0, u = p - j; return x[j] * (1 - u) + x[j + 1] * u; }); })();
}
export function band(seconds) {
  const n = Math.ceil(seconds * sr), dry = new Float32Array(n);
  const play = (name, t, midi, vel = 1, dur = 9) => { const s = note(name, midi), i0 = Math.round(t * sr), len = Math.min(s.length, dur * sr | 0), rel = Math.min(.04 * sr, len), g = LEVEL[name] * vel; for (let i = 0; i < len && i0 + i < n; i++) if (i0 + i >= 0) dry[i0 + i] += s[i] * g * Math.min(1, (len - i) / rel); };
  const finish = (wet = .16) => { // small wooden room
    const out = new Float32Array(n), taps = [[.0297, .78], [.0371, .76], [.0411, .74], [.0437, .72]];
    for (const [d, fb] of taps) { const k = d * sr | 0, b = new Float32Array(k); let lp = 0; for (let i = 0; i < n; i++) { const y = b[i % k]; lp += .45 * (y - lp); b[i % k] = dry[i] + lp * fb; out[i] += y * wet / 2; } }
    for (let i = 0; i < n; i++) out[i] += dry[i]; return out;
  };
  return { play, finish };
}
// ---- Blocky Tower: a bouncy climb in C, and a boss fight in A minor
const CLIMB = [[36, [60, 64, 67]], [45, [57, 60, 64]], [41, [57, 60, 65]], [43, [59, 62, 67]]], BOSS = [[45, [57, 60, 64]], [41, [57, 60, 65]], [38, [57, 62, 65]], [40, [56, 59, 64]]];
const TUNE = [[76, 0, 79, 0, 84, 0, 79, 76], [81, 0, 76, 0, 72, 76, 81, 0], [77, 0, 81, 0, 84, 0, 81, 77], [79, 83, 86, 0, 83, 79, 74, 0], [76, 0, 79, 0, 84, 0, 88, 84], [81, 0, 84, 0, 81, 79, 76, 0], [77, 77, 0, 81, 0, 84, 86, 0], [83, 0, 79, 83, 84, 0, 0, 0]];
export function towerBar(play, t, beat, bar, part, level = 1) { // part: calm | intro | climb | boss
  const e = beat / 2, s = beat / 4, [root, ch] = (part === 'boss' ? BOSS : CLIMB)[bar % 4], up = [...ch, ch[0] + 12];
  if (part === 'calm') { [0, 1, 2, 3].forEach(i => play('marimba', t + i * beat, up[i], .55)); play('bass', t, root, .5); if (bar % 2) play('glock', t + 2 * beat, ch[2] + 24, .5); return; }
  if (part === 'boss') {
    [0, 1, 3, 4, 6, 7].forEach(i => { const m = root + (i === 6 ? 3 : i === 7 ? 2 : 0); play('tuba', t + i * e, m, 1, e * .95); play('trombone', t + i * e, m + 12, .85, e * .9); });
    [2, 5].forEach(i => ch.forEach(m => play('trumpet', t + i * e, m + 12, .62, e))); for (let i = 0; i < 16; i++) play('violin', t + i * s, up[[0, 1, 2, 1][i % 4]] + 12, i % 4 ? .45 : .7);
    [0, 1.5, 2, 3.5].forEach(b => play('kick', t + b * beat)); [1, 3].forEach(b => play('snare', t + b * beat)); if (bar % 4 === 3) [2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75].forEach((b, i) => play('tom', t + b * beat, null, .5 + i * .07)); if (bar % 4 === 0) play('crash', t); return;
  }
  for (let i = 0; i < 8; i++) play('marimba', t + i * e, up[[0, 2, 1, 2, 3, 2, 1, 2][i]], i % 4 ? .6 : .85);
  for (let i = 0; i < 8; i++) play('shaker', t + i * e, null, i % 2 ? 1 : .6);
  if (part === 'intro') { play('bass', t, root); play('bass', t + 2 * beat, root + 7); if (bar % 2) [3, 3.5].forEach(b => play('clap', t + b * beat)); return; }
  [0, 1.5, 2, 3].forEach((b, i) => play('bass', t + b * beat, root + [0, 0, 7, 12][i], .95)); [0, 2].concat(level > 2 ? [2.5] : []).forEach(b => play('kick', t + b * beat)); [1, 3].forEach(b => { play('snare', t + b * beat, null, .75); play('clap', t + b * beat); });
  for (let i = 1; i < 8; i += 2) play('hat', t + i * e);
  TUNE[bar % 8].forEach((m, i) => { if (!m) return; play('xylo', t + i * e, m, i % 2 ? .8 : 1); if (level > 1) play('glock', t + i * e, m + 12, .5); if (level > 2) play('trumpet', t + i * e, m - 12, .38, e); });
  if (level > 1) [1, 3, 5, 7].forEach(i => ch.forEach(m => play('violin', t + i * e, m + 12, .5))); if (bar % 8 === 0) play('crash', t, null, .7); if (bar % 4 === 3) [3, 3.25, 3.5, 3.75].forEach((b, i) => play('tom', t + b * beat, null, .5 + i * .12));
}
// Whole soundtrack: grows level by level, turns into the boss tune, then stops for three punches
export function towerMusic(tl, shift = 0) { // shift: the same tune in another key
  const beat = tl.beat, B = beat * 4, { play: play0, finish } = band(tl.duration), play = (n, t, m, ...r) => play0(n, t, m == null ? m : m + shift, ...r), stab = (t, ms, v = 1) => { play('tuba', t, ms[0], 1.1 * v, .5); play('trombone', t, ms[0] + 12, 1.1 * v, .5); ms.slice(1).forEach(m => play('trumpet', t, m + 12, .7 * v, .5)); play('kick', t, null, 1.2); play('snare', t); };
  for (const l of tl.levels) {
    for (let t = l.runStart - B, k = 3; t >= l.start - .01; t -= B, k += 3) towerBar(play, t, beat, k % 4, t > l.runStart - 2.5 * B ? 'intro' : 'calm');
    const boss = tl.cues.find(c => c.level === l.index && c.move === 'BOSS'), run = Math.round((l.runEnd - l.runStart) / B);
    for (let k = 0; k < run; k++) {
      const t = l.runStart + k * B;
      if (l.calm) { towerBar(play, t, beat, k, 'calm'); continue; }
      if (boss && t > boss.t - .01 && t < boss.t + B - .01) { [0, 2].forEach(b => stab(t + b * beat, [45, 57, 60, 64])); continue; }
      if (boss && t > boss.t - 6 * B - .01 && t < boss.t) { towerBar(play, t, beat, Math.round((t - boss.t) / B) + 8, 'boss'); continue; }
      if (boss && Math.abs(t - boss.t - B) < .01) { stab(t, [36, 60, 64, 67]); play('crash', t); }
      const rest = (k >> 3) % 4 === 2; towerBar(play, t, beat, k, rest ? 'intro' : 'climb', Math.min(3, 1 + l.index + (k >> 4 & 1)));
    }
    if (!l.calm) { [0, 1, 1.5, 2].forEach((b, i) => stab(l.runEnd + b * beat, [36, 60, 64, 67 + (i > 2 ? 5 : 0)], .7)); play('crash', l.runEnd + 2 * beat); }
    for (let t = l.runEnd + B, k = 0; t < l.end - B + .01; t += B, k++) towerBar(play, t, beat, k, 'calm');
  }
  const x = finish(); let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); console.log('band peak', pk.toFixed(2)); return x;
}
export function wav(file, x) { const pcm = Buffer.alloc(x.length * 2); x.forEach((v, i) => pcm.writeInt16LE(Math.tanh(v) * 32000 | 0, i * 2)); const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); fs.writeFileSync(file, Buffer.concat([h, pcm])); }
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const beat = 60 / 128, B = beat * 4, { play, finish } = band(11 * B + 1.6);
  for (let b = 0; b < 2; b++) towerBar(play, b * B, beat, b + 2, 'intro'); for (let b = 0; b < 4; b++) towerBar(play, (b + 2) * B, beat, b + (b > 1 ? 4 : 0), 'climb', b < 2 ? 1 : 3); for (let b = 0; b < 4; b++) towerBar(play, (b + 6) * B, beat, b, 'boss');
  const t = 10 * B; for (let i = 0; i < 3; i++) { ['tuba', 'trombone'].forEach((n, k) => play(n, t + i * beat, 45 + 12 * k, 1.1, .3)); [57, 60, 64].forEach(m => play('trumpet', t + i * beat, m + 12, .7, .3)); play('kick', t + i * beat, null, 1.2); play('snare', t + i * beat); } // three boss punches
  const end = t + 4 * beat; play('crash', end); play('kick', end); play('tuba', end, 36); play('trombone', end, 48); [60, 64, 67, 72].forEach(m => { play('trumpet', end, m + 12, .7); play('marimba', end, m); }); play('glock', end, 96);
  const x = finish(), pk = x.reduce((a, v) => Math.max(a, Math.abs(v)), 0); console.log('peak', pk.toFixed(2)); wav(process.argv[2], x.map(v => v * 1.1 / pk));
}
