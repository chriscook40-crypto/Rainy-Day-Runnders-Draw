// Original dance music for dance episodes, in stereo, made in code (free, no copyright claims).
// "Auld Lang Syne" is a traditional tune, out of copyright. The arrangement is ours.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { buildRoutine } from '../engine/dance/routine.js';
import { MOVE } from '../engine/dance/moves.js';
const sr = 44100, TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12);
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, noise = () => rnd() * 2 - 1;
const make = (d, f) => Float32Array.from({ length: d * sr | 0 }, (_, i) => f(i / sr, i));
const memo = {}, once = (k, f) => memo[k] ??= f();
// voices
const kick = make(.34, t => (Math.sin(TAU * (49 * t + 7.5 * (1 - Math.exp(-34 * t)))) * Math.exp(-8.5 * t) + .25 * noise() * Math.exp(-300 * t)) * Math.min(1, (.34 - t) * 40));
const clap = (() => { let l = 0, b = 0; return make(.3, t => { const n = noise(); l += .28 * (n - l); b += .06 * (l - b); const e = Math.exp(-22 * t) + (t < .034 ? .8 * (1 - (t % .011) / .011) : 0); return 1.5 * (l - b) * e; }); })();
const hat = (d, k) => { let l = 0; return make(d, t => { const n = noise(); l += .55 * (n - l); return (n - l) * Math.exp(-k * t); }); }, hatC = hat(.06, 75), hatO = hat(.22, 14), shk = hat(.05, 60);
const crash = (() => { let l = 0; return make(2.6, t => { const n = noise(); l += .5 * (n - l); return (n - l) * Math.exp(-1.7 * t); }); })();
const riser = beats => once('r' + beats, () => { let l = 0; const d = beats * B; return make(d, t => { const u = t / d; l += (.02 + .5 * u * u) * (noise() - l); return l * u * u * 1.2 * Math.min(1, (d - t) * 60); }); });
const saw = (f, t, ph) => { const x = (f * t + ph) % 1, dt = f / sr; let y = 2 * x - 1; if (x < dt) { const q = x / dt; y -= q + q - q * q - 1; } else if (x > 1 - dt) { const q = (x - 1) / dt; y -= q * q + q + q + 1; } return y; };
const synth = (m, d, { det = [0], cut = 2400, env = 0, a = .004, dec = 0, rel = .06 } = {}) => once([m, d.toFixed(3), det, cut, env, a, dec].join(), () => { let x = 0, y = 0; const ph = det.map(() => rnd()), fs = det.map(c => hz(m) * 2 ** (c / 1200)); return make(d + rel, t => { let v = 0; for (let i = 0; i < fs.length; i++) v += saw(fs[i], t, ph[i]); v /= Math.sqrt(fs.length); const k = 1 - Math.exp(-TAU * (cut + env * Math.exp(-9 * t)) / sr); x += k * (v - x); y += k * (x - y); return y * Math.min(1, t / a) * Math.exp(-dec * t) * (t > d ? Math.max(0, 1 - (t - d) / rel) : 1); }); });
const sine = (m, d, dec) => once(['s', m, d, dec].join(), () => make(d, t => (Math.sin(TAU * hz(m) * t) + .3 * Math.sin(TAU * 2 * hz(m) * t)) * Math.exp(-dec * t) * Math.min(1, t * 300, (d - t) * 60)));
const load = f => once(f, () => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', sr, '-'], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); });
let B = .5;
// one style per section: chord roots and shapes, bass rhythm, melody
const m3 = [0, 3, 7], M3 = [0, 4, 7], STYLE = [
  { ch: [[57, m3], [53, M3], [48, M3], [55, M3]], bass: [.5, 1.5, 2.5, 3.5], cut: 1100, lead: 0 },
  { ch: [[50, m3], [55, M3], [48, M3], [57, m3]], bass: [0, .5, 1.5, 2, 2.5, 3.5], oct: 1, cut: 1900, lead: 1 },
  { ch: [[48, M3], [57, m3], [53, M3], [55, M3]], bass: [0, .75, 1.5, 2, 2.75, 3.5], cut: 1700, lead: 2 },
  { ch: [[53, M3], [55, M3], [52, m3], [57, m3]], bass: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], oct: 1, cut: 2100, lead: 1 },
  { ch: [[57, m3], [55, M3], [53, M3], [52, m3]], bass: [.25, .5, .75, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.25, 3.5, 3.75], cut: 2800, lead: 3 },
  { ch: [[53, M3], [55, M3], [57, m3], [55, M3]], bass: [.5, 1.5, 2.5, 3.5], cut: 1500, lead: 2 },
  { ch: [[53, M3], [48, M3], [50, m3], [58 - 12, M3]], bass: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], oct: 1, cut: 3000, lead: 1 }];
const RIFF = [null, [[0, 12], [.75, 7], [1.5, 12], [2.5, 15], [3, 14], [3.5, 12]], [[0, 7], [.5, 7], [1, 12], [2, 14], [2.75, 12], [3.5, 7]], [[0, 12], [.25, 12], [.75, 15], [1.25, 12], [1.75, 19], [2.25, 15], [2.75, 12], [3.25, 14], [3.75, 7]]];
const AULD = [[48, 1], [53, 1.5], [53, .5], [53, 1], [57, 1], [55, 1.5], [53, .5], [55, 1], [57, 1], [53, 1.5], [53, .5], [57, 1], [60, 1], [62, 3], [62, 1], [60, 1.5], [57, .5], [57, 1], [53, 1], [55, 1.5], [53, .5], [55, 1], [57, 1], [53, 1.5], [50, .5], [50, 1], [48, 1], [53, 3], [62, 1], [60, 1.5], [57, .5], [57, 1], [53, 1], [55, 1.5], [53, .5], [55, 1], [62, 1], [60, 1.5], [57, .5], [57, 1], [60, 1], [62, 3], [62, 1], [60, 1.5], [57, .5], [57, 1], [53, 1], [55, 1.5], [53, .5], [55, 1], [57, 1], [53, 1.5], [50, .5], [50, 1], [48, 1], [53, 3]];
const AULDCH = [[53, M3], [48, M3], [53, M3], [58, M3], [53, M3], [48, M3], [58, M3], [53, M3]];
export function speech(ep) { // when each voice line plays, in seconds
  const R = buildRoutine(ep), b = R.beat, out = [], say = (t, name) => out.push({ t, name }); let pr = 0;
  say(.6, 'nye-start'); say(20 * b, 'start-space'); if (R.midnight) for (const n of [3, 2, 1]) say(R.midnight - n, 'count-' + n);
  for (const c of R.cards) { if (c.type === 'countdown') say(c.from * b + .4, 'nye-shout'); if (c.type === 'break') { if (R.sections[c.section + 1]?.midnight) say(R.midnight - 60, 'nye-minute'); else say((c.from + 1) * b, `praise-${pr++ % 8 + 1}`); } }
  R.slots.forEach((s, i) => { const m = MOVE[s.move], at = s.from * b; if (m.say && !(R.midnight && Math.abs(at - R.midnight) < 1)) say(m.late ? (s.from + m.late) * b - .75 : at - 1.05, m.say); if (i % 3 === 1 && !m.late && !(R.midnight && at >= R.midnight && at < R.midnight + 5)) say(at + 6 * b, `praise-${pr++ % 8 + 1}`); });
  if (R.midnight) say(R.midnight + .15, 'nye-happy');
  return out.sort((x, y) => x.t - y.t);
}
// run: {R, voice, fx, mutes} lets the running episodes use the same music (see mix.mjs)
export function mixDance(ep, file, run) {
  const R = run?.R ?? buildRoutine(ep), mutes = run?.mutes ?? R.slots.filter(s => s.move === 'FREEZE').map(s => [s.from + 8, s.to]), n = Math.ceil(R.duration * sr), bus = () => [new Float32Array(n), new Float32Array(n)]; B = R.beat;
  const drum = bus(), pump = bus(), wet = bus(), fx = bus(), talk = new Float32Array(n), kicks = [];
  const add = (o, beat, s, g = 1, pan = 0) => { const i = Math.max(0, Math.round(beat * B * sr)), l = g * Math.min(1, 1 - pan), r = g * Math.min(1, 1 + pan), e = Math.min(s.length, n - i); for (let j = 0; j < e; j++) { o[0][i + j] += s[j] * l; o[1][i + j] += s[j] * r; } };
  const pad = (beat, len, [root, sh], g, cut) => sh.forEach(k => { add(pump, beat, synth(root + k, len * B - .03, { det: [-9, 5], cut, a: .05 }), g, -.5); add(pump, beat, synth(root + k, len * B - .03, { det: [-4, 11], cut, a: .05 }), g, .5); });
  const midB = R.midnight ? R.midnight / B : 1e9, frozen = b => mutes.some(([x, y]) => b >= x - 1e-6 && b < y - 1e-6);
  const auld = b => b >= midB + 8 && b < midB + 72;
  for (let b = 0; b < R.beats; b++) {
    const s = R.slots.find(s => b >= s.from && b < s.to), c = R.cards.find(c => b >= c.from && b < c.to), bar = b >> 2, q = b % 4;
    if (frozen(b)) continue;
    const st = STYLE[s?.section ?? c.section ?? 0] ?? STYLE[1], ch = auld(b) ? AULDCH[(b - midB - 8 >> 2) % 8] : st.ch[bar % 4];
    if (!s) { // cards: no kick, warm chords, then a build
      const left = c.to - b; if (q === 0) pad(b, 4, ch, .085, c.type === 'countdown' ? 900 + (32 - left) * 90 : 1100); if (c.type !== 'end') { add(drum, b + .5, hatC, .16); if (left <= 8) { const k = left <= 4 ? 4 : 2; for (let i = 0; i < k; i++) add(drum, b + i / k, clap, .12 + .03 * (8 - left)); } if (left === (c.type === 'countdown' ? 16 : 8)) add(fx, b, riser(left), .5); if (left > 8) { add(drum, b, kick, c.type === 'intro' && b < 16 ? 0 : .45); } }
      ch[1].forEach((k, i) => add(wet, b + i * .25, sine(ch[0] + 12 + k, .5, 7), .05, i * .5 - .5)); continue;
    }
    const u = b - s.from, first = b === R.sections[s.section].from, full = (b - R.sections[s.section].from) >= 32, breakd = !full && s.section < 5, lvl = s.section;
    if (first) add(fx, b, crash, .3);
    add(drum, b, kick, .8); kicks.push(b * B); if (q % 2) add(drum, b, clap, .34); add(drum, b + .5, hatO, .17, .15); for (const x of [0, .25, .75]) add(drum, b + x, x ? shk : hatC, .1, -.25);
    if (u % 16 === 15) for (const x of [.25, .5, .75]) add(drum, b + x, clap, .16 + x * .12);
    for (const x of st.bass) if (x >= q && x < q + 1) add(pump, bar * 4 + x, synth(ch[0] - 24 + (st.oct && (x * 2) % 2 ? 12 : 0), .2, { det: [0, 6], cut: 260, env: 900, dec: 5 }), .42);
    const chop = [[0, 1.5, 3], [.5, 1.5, 2.5, 3.5], [0, .75, 2, 2.75]][lvl % 3]; for (const x of chop) if (x >= q && x < q + 1) ch[1].forEach((k, i) => { const v = synth(ch[0] + k, .24, { det: [-12, 0, 10], cut: st.cut * .5, env: st.cut * (breakd ? .5 : 1.3), dec: 5 }); add(pump, bar * 4 + x, v, .11, [-.6, .1, .6][i]); add(wet, bar * 4 + x, v, .04, [.6, 0, -.6][i]); });
    if (q === 0) pad(b, 4, ch, breakd ? .03 : .045, st.cut * .7);
    if (!auld(b) && RIFF[st.lead] && full && ((b - R.sections[s.section].from) >> 4) % 3 !== 2) for (const [x, k] of RIFF[st.lead]) if (x >= q && x < q + 1) { const scale = [0, 2, 4, 5, 7, 9, 11]; let note = ch[0] + 12 + k; while (!scale.includes(note % 12)) note--; const v = synth(note, .2, { det: [-6, 7], cut: 1500, env: 3500, dec: 6 }); add(wet, bar * 4 + x, v, .15, .15); }
  }
  if (R.midnight) { // the big tune, played by a bright lead over the party
    let at = midB + 7; for (const [m, d] of AULD) { const v = synth(m + 12, d * B - .04, { det: [-10, 0, 9], cut: 3600, env: 1500, a: .01 }); add(wet, at, v, .24); add(wet, at, synth(m + 24, d * B - .04, { det: [-7, 7], cut: 3000, a: .01 }), .07, .3); at += d; }
    for (let i = 10; i > 0; i--) add(fx, (R.midnight - i) / B, sine(i > 3 ? 76 : 81, .35, 9), .3);
    let l = 0; const crowd = make(7, t => { l += .14 * (noise() - l); return l * Math.min(1, t * 4) * Math.exp(-.45 * t) * (1 + .3 * Math.sin(t * 9)); }); add(fx, midB, crowd, .8); add(fx, midB, crash, .5);
    for (let t = R.midnight + .3; t < R.duration - 2; t += 1.1 + rnd()) { let y = 0; add(fx, t / B, once('b' + (t * 3 | 0) % 4, () => make(1.1, t => { y += .05 * (noise() - y); return 3 * y * Math.exp(-5 * t) * Math.min(1, t * 200); })), .22, rnd() * 1.4 - .7); }
  }
  for (const [from, to] of mutes) { let y = 0; add(fx, from, make(.7, t => { y += .3 * (noise() - y); return y * Math.exp(-9 * t) + .6 * Math.sin(TAU * (60 * t + 4 * (1 - Math.exp(-30 * t)))) * Math.exp(-9 * t); }), .6); add(fx, to - 2, riser(2), .5); }
  for (const { t, s } of run?.fx ?? []) add(fx, t / B, s, .8);
  for (const { t, name } of run?.voice ?? speech(ep)) { const s = load(`assets/audio/voice/${name}.mp3`), i = t * sr | 0; for (let j = 0; j < s.length && i + j < n; j++) talk[i + j] += s[j] * 1.05; }
  // music ducks under each kick (the dance "pump"), echoes on the wet parts, everything dips for the voice
  const duck = new Float32Array(n).fill(1), dl = .75 * B * sr | 0; for (const k of kicks) { const i0 = Math.round(k * sr); for (let j = 0; j < B * sr && i0 + j < n; j++) duck[i0 + j] = 1 - .72 * Math.max(0, 1 - j / (B * sr * .62)) ** 1.5; }
  for (const c of [0, 1]) { const w = wet[c], o = wet[1 - c]; for (let i = dl; i < n; i++) w[i] += .3 * o[i - dl]; }
  const mute = new Float32Array(n).fill(1); for (const [from, to] of mutes) { const a = Math.round(from * B * sr), z = Math.round(to * B * sr); for (let i = a; i < z && i < n; i++) mute[i] = Math.max(0, 1 - (i - a) / 1500); }
  const pcm = Buffer.alloc(n * 4); let env = 0; for (let i = 0; i < n; i++) { env = Math.max(Math.abs(talk[i]) > .02 ? 1 : 0, env - 1 / (sr * .3)); const fade = Math.min(1, (n - i) / (sr * 2.5)), g = 1 - .48 * env; for (const c of [0, 1]) { const v = ((drum[c][i] + (pump[c][i] + wet[c][i] * (.4 + .6 * duck[i])) * (duck[i])) * mute[i] * g + fx[c][i] * (1 - .3 * env)) * .95 + talk[i]; pcm.writeInt16LE(Math.tanh(v) * .93 * fade * 32767 | 0, i * 4 + c * 2); } }
  const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, pcm]));
}
