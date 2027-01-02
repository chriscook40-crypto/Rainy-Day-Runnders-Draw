// Builds the soundtrack: beat + effects (made in code, free) + the recorded voice library.
// Usage: node tools/mix.mjs EPISODE out/audio.wav     Drop assets/audio/sfx/NAME.mp3 in to replace any made-in-code effect.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { audioPlan } from '../engine/audio-plan.js';
const sr = 44100, TAU = Math.PI * 2;
let seed = 1; const noise = () => ((seed = seed * 16807 % 2147483647) / 1073741823.5) - 1;
const make = (d, f) => Float32Array.from({ length: d * sr | 0 }, (_, i) => f(i / sr));
const tone = (f, d, a, dec, sq) => make(d, t => { let w = Math.sin(TAU * f * t); if (sq) w = Math.tanh(3 * w); return a * w * Math.exp(-dec * t) * Math.min(1, t * 400); });
const sweep = (f0, f1, d, a) => { let ph = 0; return make(d, t => { const u = t / d; ph += TAU * (f0 * (f1 / f0) ** u) / sr; return a * Math.sin(ph) * Math.sin(Math.PI * u) ** .6; }); };
const whoosh = (d, a, lo, hi) => { let y = 0; return make(d, t => { const u = t / d, k = lo + (hi - lo) * Math.sin(Math.PI * u); y += k * (noise() - y); return a * y * Math.sin(Math.PI * u) ** 2; }); };
const chord = (fs, d, a, dec, gap = 0) => { const o = new Float32Array((d + gap * fs.length) * sr | 0); fs.forEach((f, i) => tone(f, d, a, dec).forEach((v, j) => o[j + (i * gap * sr | 0)] += v)); return o; };
const layer = (...xs) => { const o = new Float32Array(Math.max(...xs.map(x => x.length))); xs.forEach(x => x.forEach((v, i) => o[i] += v)); return o; };
const SFX = {
  ready: () => chord([880, 1320], .16, .13, 14, .1), yes: () => chord([1047, 1319, 1568], .4, .07, 8),
  jump: () => sweep(180, 720, .34, .42), duck: () => whoosh(.5, 1.5, .02, .3), side: () => whoosh(.36, 1.3, .05, .5),
  kick: () => layer(make(.3, t => .95 * Math.sin(TAU * (62 * t + 5 * (1 - Math.exp(-40 * t)))) * Math.exp(-15 * t)), make(.05, t => .5 * noise() * Math.exp(-90 * t))),
  punch: () => { let y = 0; return layer(make(.35, t => .8 * Math.sin(TAU * (75 * t + 7 * (1 - Math.exp(-35 * t)))) * Math.exp(-12 * t)), make(.55, t => { y += .35 * (noise() - y); return .9 * y * Math.exp(-9 * t); })); },
  pose: () => chord([784, 988, 1175, 1568], .6, .12, 6, .06), fanfare: () => chord([523, 659, 784, 1047], .8, .2, 3.5, .13),
  whistle: () => make(.75, t => .28 * Math.sin(TAU * 2350 * t + 5 * Math.sin(TAU * 34 * t)) * Math.min(1, t * 60) * Math.min(1, (.75 - t) * 14)),
  catch: () => layer(make(.2, t => .7 * Math.sin(TAU * (120 * t + 4 * (1 - Math.exp(-40 * t)))) * Math.exp(-20 * t)), make(.08, t => .4 * noise() * Math.exp(-60 * t))),
  bubbles: () => layer(...[0, .09, .17, .28, .37, .5].map((d, i) => { const w = sweep(260 + i * 60, 620 + i * 90, .13, .24), o = new Float32Array((d * sr | 0) + w.length); o.set(w, d * sr | 0); return o; })),
  cheer: () => { let y = 0; return make(2.2, t => { y += .16 * (noise() - y); return .75 * y * Math.min(1, t * 5) * Math.exp(-1.3 * t); }); },
};
const cache = {}, load = f => cache[f] ??= (() => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', sr, '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); })();
export async function mixAudio(id, file) {
  const ep = JSON.parse(fs.readFileSync(`episodes/${id}/episode.json`)); if (ep.mode === 'dance') return (await import('./dance-mix.mjs')).mixDance(ep, file);
  const { tl, voice, fx } = audioPlan(ep), n = Math.ceil(tl.duration * sr);
  if (ep.music === 'house') { // the full dance soundtrack instead of the simple beat
    const b = t => Math.round(t / tl.beat), slots = [], cards = [], sections = [];
    for (const l of tl.levels) { cards.push({ from: b(l.start), to: b(l.runStart), type: 'break', section: l.index }); (l.calm ? cards : slots).push({ move: 'RUN', type: 'end', from: b(l.runStart), to: b(l.runEnd), section: l.index }); sections.push({ ...l, from: b(l.runStart) }); cards.push({ from: b(l.runEnd), to: b(l.end), type: 'end', section: l.index }); }
    return (await import('./dance-mix.mjs')).mixDance(ep, file, { R: { beat: tl.beat, slots, cards, sections, beats: b(tl.duration), duration: tl.duration, midnight: null }, voice, mutes: tl.cues.filter(c => c.move === 'FREEZE').map(c => [c.t / tl.beat, (c.t + c.hold) / tl.beat]), fx: fx.map(({ t, name }) => ({ t, s: cache[name] ??= SFX[name]() })) });
  }
  const music = new Float32Array(n), main = new Float32Array(n), talk = new Float32Array(n), B = tl.beat;
  const add = (b, t, s, g = 1) => { const i = Math.max(0, t * sr | 0); for (let j = 0; j < s.length && i + j < n; j++) b[i + j] += s[j] * g; };
  if (ep.music === 'band') add(music, 0, (await import('./band.mjs')).towerMusic(tl, ep.musicShift), ep.musicVolume ?? .8); // real instruments
  else if (ep.music) add(music, 0, load(`assets/audio/music/${ep.music}`), ep.musicVolume ?? .5);
  else { // simple built-in beat
    const kick = make(.25, t => .5 * Math.sin(TAU * (48 * t + 9 * (1 - Math.exp(-28 * t)))) * Math.exp(-11 * t)), hat = make(.05, t => .08 * noise() * Math.exp(-90 * t)), clap = make(.14, t => .12 * noise() * Math.exp(-28 * t));
    const roots = ep.roots ?? [110, 110, 87.3, 98], minor = ep.minor ? 1.2 : 1.25, tones = {}, T = (f, d, a, dec, sq) => tones[[f, d, a, dec, sq]] ??= tone(f, d, a, dec, sq);
    for (let k = 0; k * B < tl.duration; k++) { // more parts join in as the levels go up
      const t = k * B, l = tl.levels.find(l => t >= l.runStart && t < l.runEnd), f = roots[(k >> 2) % 4], n = l?.index ?? 0;
      if (l?.calm) { if (k % 4 === 0) [2, 2 * minor, 3, 4].forEach(m => add(music, t, T(f * m, 2.6, .07, 1.2))); continue; }
      add(music, t, kick, l ? 1 : .5); if (!l) { if (k % 4 === 0) [2, 2 * minor, 3].forEach(m => add(music, t, T(f * m, 1.8, .06, 1.6))); continue; }
      add(music, t, T(f, .2, .13, 9, 1)); add(music, t + B / 2, T(f * 2, .2, .11, 9, 1)); add(music, t + B / 2, hat); if (k % 2) add(music, t, clap);
      [4, 4 * minor, 6, 8].forEach((m, j) => add(music, t + j * B / 4, T(f * m, .12, .035, 16)));
      if (n > 0 && (k >> 4) % 2) { const m = [8, 6, 4 * minor, 6, 8, 4 * minor * 2, 8, 6][k % 8]; add(music, t, T(f * m, .32, .05, 5)); add(music, t + B * .75, T(f * m, .2, .03, 8)); }
      if (n > 2) [.25, .75].forEach(x => add(music, t + x * B, hat, .7));
    }
  }
  for (const { t, name } of fx) { const f = `assets/audio/sfx/${name}.mp3`; add(main, t, fs.existsSync(f) ? load(f) : (cache[name] ??= SFX[name]())); }
  for (const { t, name } of voice) add(talk, t, load(`assets/audio/voice/${name}.mp3`), 1.25);
  const still = Float32Array.from({ length: n / 4410 + 2 }, (_, i) => tl.cues.some(c => c.move === 'FREEZE' && i * .1 >= c.t && i * .1 < c.t + c.hold) ? .12 : 1); // music stops for FREEZE
  let env = 0; const pcm = Buffer.alloc(n * 2); // music dips whenever someone speaks
  for (let i = 0; i < n; i++) { env = Math.max(Math.abs(talk[i]) > .02 ? 1 : 0, env - 1 / (sr * .35)); const v = Math.tanh(music[i] * still[i / 4410 | 0] * (1 - .6 * env) + main[i] * (1 - .3 * env) + talk[i]) * .92; pcm.writeInt16LE(v * 32767 | 0, i * 2); }
  const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, pcm]));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await mixAudio(process.argv[2], process.argv[3]);
