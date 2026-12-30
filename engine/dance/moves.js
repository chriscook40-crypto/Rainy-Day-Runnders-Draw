// Every dance move, as body positions that land exactly on the beat. No 3D code here, so the cards can draw them too.
// Hands are measured from the middle of the shoulders, feet from the floor (metres). x: + is screen right. z: + is towards you.
const D = { lh: [-.34, -.4, .1], rh: [.34, -.4, .1], lf: [-.17, 0, 0], rf: [.17, 0, 0], x: 0, y: 0, tilt: 0, fwd: 0, yaw: 0 };
const p = o => ({ ...D, ...o }), nx = ([x, y, z]) => [-x, y, z];
const flip = q => ({ ...q, lh: nx(q.rh), rh: nx(q.lh), lf: nx(q.rf), rf: nx(q.lf), x: -q.x, tilt: -q.tilt, yaw: -q.yaw });
const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : a.map((v, i) => v + (b[i] - v) * k);
export const blend = (a, b, k) => Object.fromEntries(Object.keys(D).map(n => [n, mix(a[n], b[n], k)]));
const ease = k => k * k * (3 - 2 * k), sat = v => Math.min(1, Math.max(0, v));
const keys = list => b => { const n = list.length, i = Math.floor(b + 1e-6), f = b - i; return blend(list[((i % n) + n) % n], list[(((i + 1) % n) + n) % n], ease(sat((f - .35) / .65))); };
const both = l => [...l, ...l.map(flip)];
const hip = [-.3, -.44, .02], TAU = Math.PI * 2;
const groove = keys(both([p({ x: -.12, tilt: -.05, lh: [-.3, -.18, .25], rh: [.34, -.3, .12], rf: [.2, .04, 0] }), p({ y: -.04, lh: [-.26, -.24, .2], rh: [.26, -.24, .2] })]));
const step = keys(both([p({ x: -.28, lf: [-.26, 0, 0], rf: [.24, 0, 0], lh: [-.55, -.1, .15], rh: [.55, -.1, .15] }), p({ x: -.32, y: -.05, rf: [.02, .03, .05], lh: [-.03, -.02, .36], rh: [.03, -.02, .36] })]));
const point = keys([...both([0, 1].flatMap(() => [p({ x: .05, tilt: .07, rh: [.44, .5, .12], lh: hip, lf: [-.3, 0, 0], rf: [.26, 0, 0] }), p({ x: -.05, y: -.07, tilt: -.05, rh: [-.24, -.4, .26], lh: hip, lf: [-.3, 0, 0], rf: [.26, 0, 0] })]))]);
const spin = b => { const q = groove(b), c = b % 8, k = ease(sat((c - 3.6) / 3)); const s = sat((c - 3) / .6) * (1 - sat((c - 6.6) / .5)); return { ...blend(q, p({ rh: [.14, .54, .05], lh: [-.42, -.05, .1], lf: [-.08, 0, 0], rf: [.08, .05, 0] }), s), yaw: k < 1 ? k * TAU : 0 }; };
const roll = b => { const a = b * TAU, c = b % 8, s = -1 + 2 * (ease(sat((c - 3.4) / 1.2)) - ease(sat((c - 7.4) / .6))), q = keys([p({ x: .12 * s, y: -.03 }), p({ x: .12 * s, y: -.12 })])(b); return { ...q, tilt: .06 * s, lh: [-.06 + .16 * s, -.1 + .11 * Math.cos(a), .32 + .11 * Math.sin(a)], rh: [.06 + .16 * s, -.1 - .11 * Math.cos(a), .32 - .11 * Math.sin(a)], lf: [-.24, 0, 0], rf: [.24, 0, 0] }; };
const low = keys([p({ lh: [-.2, .54, .05], rh: [.2, .54, .05] }), p({ y: -.12, lh: [-.36, .2, .2], rh: [.36, .2, .2], lf: [-.26, 0, 0], rf: [.26, 0, 0] }), p({ y: -.26, fwd: .1, lh: [-.36, -.22, .28], rh: [.36, -.22, .28], lf: [-.28, 0, 0], rf: [.28, 0, 0] }), p({ y: -.38, fwd: .16, lh: [-.24, -.36, .3], rh: [.24, -.36, .3], lf: [-.28, 0, 0], rf: [.28, 0, 0] }),
  p({ y: -.38, fwd: .16, tilt: .08, lh: [-.24, -.36, .3], rh: [.24, -.36, .3], lf: [-.28, 0, 0], rf: [.28, 0, 0] }), p({ y: -.24, fwd: .1, lh: [-.4, -.1, .25], rh: [.4, -.1, .25], lf: [-.28, 0, 0], rf: [.28, 0, 0] }), p({ y: -.1, lh: [-.44, .25, .15], rh: [.44, .25, .15], lf: [-.26, 0, 0], rf: [.26, 0, 0] }), p({ lh: [-.2, .54, .05], rh: [.2, .54, .05] })]);
const five = keys([p({ y: -.05, lh: hip, rh: [.3, -.1, .15] }), p({ fwd: .04, lh: hip, rh: [.1, .26, .46], rf: [.17, 0, .12] })]);
const conga = b => { const w = Math.floor(b % 8 / 4 * 2) / 2, s = keys([p({ lf: [-.12, .02, .16], rf: [.12, 0, -.12] }), p({ lf: [-.12, 0, -.12], rf: [.12, .02, .16] }), p({ lf: [-.12, .02, .16], rf: [.12, 0, -.12] }), p({ y: .02, rf: [.42, .2, .02], tilt: -.05 })])(b); return { ...s, lh: [-.17, -.04, .46], rh: [.17, -.04, .46] }; };
const FREEZES = [p({ rh: [.44, .5, .12], lh: hip, tilt: .07, lf: [-.3, 0, 0], rf: [.26, 0, 0] }), p({ lh: [-.5, .16, .1], rh: [.5, .16, .1], y: -.12, lf: [-.32, 0, 0], rf: [.32, 0, 0] }), p({ lh: [-.2, .54, .05], rh: [.2, .54, .05], rf: [.3, .3, .1] }), p({ rh: [.1, .2, .4], lh: [-.5, .1, -.1], y: -.1, fwd: .08, lf: [-.2, 0, .2], rf: [.24, 0, -.2] }), p({ lh: hip, rh: nx(hip), lf: [-.28, 0, 0], rf: [.28, 0, 0], tilt: -.06 })];
export const MOVE = {
  GROOVE: { word: 'Groove', f: groove, at: 0 },
  STEP: { word: 'Step and clap', f: step, at: 1, say: 'dance-step' },
  CLAP: { word: 'Clap up high', f: keys([p({ y: -.05, lh: [-.5, .2, .1], rh: [.5, .2, .1], lf: [-.22, 0, 0], rf: [.22, 0, 0] }), p({ lh: [-.04, .54, .1], rh: [.04, .54, .1], lf: [-.22, 0, 0], rf: [.22, 0, 0] })]), at: 1, say: 'move-clap' },
  POINT: { word: 'Disco point', f: point, at: 0, say: 'dance-point' },
  HANDS: { word: 'Hands up', f: b => { const s = Math.cos(b * Math.PI / 2); return p({ y: -.03 - .03 * Math.cos(b * TAU), tilt: .1 * s, x: .08 * s, lh: [-.24 + .24 * s, .5, .06], rh: [.24 + .24 * s, .5, .06], lf: [-.24, 0, 0], rf: [.24, 0, 0] }); }, at: 0, say: 'dance-hands' },
  LOW: { word: 'Get down low', f: low, at: 3, say: 'dance-low' },
  JUMP: { word: 'Jump', f: keys([p({ y: -.2, fwd: .08, lh: [-.36, -.36, -.1], rh: [.36, -.36, -.1] }), p({ y: .24, lh: [-.24, .5, .06], rh: [.24, .5, .06], lf: [-.2, .26, -.06], rf: [.2, .26, -.06] })]), at: 1, say: 'move-jump' },
  TWIST: { word: 'Twist', f: keys(both([p({ y: -.14, yaw: .5, tilt: .05, lh: [-.4, -.12, .2], rh: [.2, -.2, .3], lf: [-.16, 0, .05], rf: [.16, .03, -.05] })])), at: 0, say: 'dance-twist' },
  SPIN: { word: 'Spin', f: spin, at: 4, say: 'dance-spin' },
  KICK: { word: 'Kick', f: keys(both([p({ y: .01, x: -.05, rf: [.24, .4, .46], lh: [-.2, -.05, .4], rh: [.5, -.15, -.05] }), p({ y: -.06, lh: [-.3, -.15, .2], rh: [.3, -.15, .2] })])), at: 0, say: 'move-kick' },
  PUMP: { word: 'Pump your fist', f: keys([...both([0, 1].flatMap(() => [p({ y: .01, tilt: .03, rh: [.18, .56, .1], lh: hip, lf: [-.26, 0, 0], rf: [.26, 0, 0] }), p({ y: -.08, rh: [.3, .02, .22], lh: hip, lf: [-.26, 0, 0], rf: [.26, 0, 0] })]))]), at: 0 },
  ROLL: { word: 'Roll your arms', f: roll, at: .25, say: 'dance-roll' },
  SWAP: { word: 'Swap places', f: step, at: 1, say: 'dance-swap', friends: 1 },
  FIVE: { word: 'High five', f: five, at: 1, say: 'dance-five', friends: 1 },
  CONGA: { word: 'Conga line', f: conga, at: 0, say: 'dance-conga', friends: 1, side: 1 },
  FREEZE: { word: 'Dance, then freeze', f: (b, i = 0) => b < 7 ? point(b) : blend(point(b), FREEZES[i % 5], ease(sat(b - 7))), at: 9, say: 'move-freeze', late: 8 },
  CHEER: { word: 'Hug everyone', f: (b, i = 0) => keys([p({ y: -.12, lh: [-.4, .2, .1], rh: [.4, .2, .1] }), p({ y: .16, lh: [-.26, .5, .05], rh: [.26, .5, .05], lf: [-.2, .17, 0], rf: [.2, .17, 0] })])(b + i * .4), at: 1, friends: 1 },
};
// Where each of the five dancers stands: [x, z, turn]
const HOME = [[0, -5], [-1.45, -6.3], [1.45, -6.3], [-2.9, -7.7], [2.9, -7.7]];
export function place(move, i, b) {
  let [x, z] = HOME[i], yaw = 0;
  if (move === 'SWAP') { const c = b % 16, k = ease(sat((c - 4) / 4)) - ease(sat((c - 12) / 3.4)); if (i) { const o = HOME[[0, 3, 4, 1, 2][i]]; x += (o[0] - x) * k; z += (o[1] - z) * k + Math.sin(k * Math.PI) * (i < 3 ? .55 : -.55); } }
  if (move === 'FIVE' && i) { const s = i % 2 ? 1 : -1; const near = i < 3 ? .46 : .46, zz = i < 3 ? -6.2 : -8; x = i < 3 ? -s * (near + 1.35) : -s * near; if (i < 3) x = -s * 1.75; else x = -s * 2.75; z = -6.4; yaw = i < 3 ? -s * Math.PI / 2 : s * Math.PI / 2; }
  if (move === 'CONGA') { const c = b % 16, s = 1 - 2 * ease(sat((c - 7) / 2)), go = c < 7 ? c / 7 : c < 9 ? 1 : (16 - c) / 7; x = (2 - [2, 1, 3, 0, 4][i]) * .78 * -1 + (go - .5) * 1.7; z = -5.8; yaw = s * Math.PI / 2; }
  return [x, z, yaw];
}
// Two-part limb: finds the elbow or knee
const L = v => Math.hypot(...v), sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
function bend(a, e, l1, l2, pole) { let d = sub(e, a), n = L(d) || 1e-6; const m = (l1 + l2) * .995; if (n > m) { d = d.map(v => v * m / n); n = m; } const u = d.map(v => v / n), k = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), dot = pole.reduce((s, v, i) => s + v * u[i], 0), q = add(pole, u, -dot), ql = L(q) || 1; return [add(add(a, u, k), q, h / ql), add(a, d)]; }
export const SIZE = { up: .29, fore: .27, thigh: .44, shin: .44 };
export function joints(q) { // body points in the dancer's own space
  const hip = [q.x, .93 + q.y, 0], up = [q.tilt, .5, q.fwd], n = L(up) / .5, sh = add(hip, up, 1 / n), r = { hip, sh, head: add(sh, [q.tilt * .3, .25, q.fwd * .4]) };
  for (const [s, k] of [[-1, 'l'], [1, 'r']]) {
    const S = add(sh, [s * .19, 0, 0]), H = add(hip, [s * .1, -.05, 0]);
    const [e, hand] = bend(S, add(sh, q[k + 'h']), SIZE.up, SIZE.fore, q[k + 'h'][1] > .3 ? [s * 1, -.1, .1] : [s * .7, -.7, -.45]);
    const [kn, foot] = bend(H, [q.x + q[k + 'f'][0], .09 + q[k + 'f'][1], q[k + 'f'][2]], SIZE.thigh, SIZE.shin, [s * .16, .1, 1]);
    r[k] = { S, e, hand, H, kn, foot };
  } return r;
}
export function icon(move, c = '#fff') { // little figure for the cards
  const m = MOVE[move], j = joints(m.f(m.at, 2)), a = m.side ? 1.1 : 0, P = v => { const x = v[0] * Math.cos(a) + v[2] * Math.sin(a); return `${(50 + x * 48).toFixed(1)},${(97 - v[1] * 44).toFixed(1)}`; }, line = (...v) => `<polyline points="${v.map(P).join(' ')}" fill="none" stroke="${c}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const [hx, hy] = P(j.head).split(',');
  return `<svg viewBox="14 -4 72 104"><circle cx="${hx}" cy="${hy}" r="7.5" fill="${c}"/>${line(j.sh, j.hip)}${['l', 'r'].map(k => line(j.sh, j[k].S, j[k].e, j[k].hand) + line(j.hip, j[k].H, j[k].kn, j[k].foot)).join('')}</svg>`;
}
