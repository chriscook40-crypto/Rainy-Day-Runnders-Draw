// Turns episode.json into exact times. Shared by the picture (browser) and the sound (Node), so they always match.
export const MOVES = ['JUMP', 'DUCK', 'LEFT', 'RIGHT', 'KICK', 'PUNCH', 'POSE', 'SAVE', 'FREEZE', 'SWIM', 'BALANCE', 'BOSS'];
export const PACE = 1.15; // how fast objects rush at you, for the whole channel. Cool-downs stay gentle. An episode can set its own "pace"
export const HOLDS = { FREEZE: 6, BALANCE: 4, BOSS: 4 }; // beats a move lasts. BOSS is three punches: on beats 0, 2 and 4
const STOPS = ['FREEZE', 'BOSS']; // moves where the runner stands still
// "pattern": "JUMP . LEFT" is a quick way to write cues: one word every "every" beats, a dot is a gap
const cuesOf = l => l.cues ?? (l.pattern ?? '').split(/\s+/).filter(Boolean).map((m, i) => [(i + 1) * (l.every ?? 8), m]).filter(c => c[1] !== '.');
export const distAt = (l, t) => { // metres run in level l by time t, standing still during a FREEZE
  let d = Math.min(Math.max(t, l.runStart), l.runEnd) - l.runStart;
  for (const [h, len] of l.holds) d -= Math.min(Math.max(t - h, 0), len);
  return Math.max(0, d) * l.speed;
};
export function buildTimeline(ep) {
  const beat = 60 / ep.bpm, last = ep.levels.length - 1;
  let t = 0, z = 0, poses = 0, saves = 0; const levels = [], cues = [];
  for (const [i, l] of ep.levels.entries()) {
    const start = t, runStart = start + (l.introBeats ?? (i ? 10 : 12)) * beat, runEnd = runStart + l.beats * beat, end = runEnd + (l.clearBeats ?? (i === last ? 12 : 8)) * beat;
    const list = cuesOf(l), L = { ...l, speed: l.speed * (l.calm ? 1 : ep.pace ?? PACE), cues: list, index: i, beat, start, runStart, runEnd, end, z0: z, holds: list.filter(c => STOPS.includes(c[1])).map(c => [runStart + c[0] * beat, HOLDS[c[1]] * beat]) };
    L.z1 = z - distAt(L, runEnd); levels.push(L);
    for (const [b, move] of list) {
      const ct = runStart + b * beat, c = { move, fig: move, t: ct, level: i, z: z - distAt(L, ct), lead: Math.max(2, l.notice ?? 2.6), hold: (HOLDS[move] ?? 0) * beat };
      if (move === 'POSE') c.fig = ['POSE', 'POSE2', 'POSE3'][poses++ % 3];
      if (move === 'SAVE') { c.side = saves++ % 2 ? 'RIGHT' : 'LEFT'; if (c.side === 'RIGHT') c.fig = 'SAVE_R'; }
      if (move === 'LEFT' || move === 'RIGHT') c.side = move;
      cues.push(c);
    }
    z = L.z1 - 140; t = end;
  }
  return { beat, levels, cues, duration: t };
}
export const levelAt = (tl, t) => tl.levels.find(l => t < l.end) ?? tl.levels.at(-1);
export function checkEpisode(ep) { // safety and fairness checks: see docs/making-an-episode.md
  const tl = buildTimeline(ep), bad = [], n = m => tl.cues.filter(c => c.move === m).length;
  for (const l of tl.levels) {
    const cs = tl.cues.filter(c => c.level === l.index);
    cs.forEach((c, i) => {
      if (!MOVES.includes(c.move)) bad.push(`Level ${l.index + 1}: unknown move ${c.move}`);
      if (c.t - l.runStart < 2) bad.push(`Level ${l.index + 1}: first ${c.move} comes under 2 seconds after the start`);
      if (c.t + c.hold > l.runEnd - 1) bad.push(`Level ${l.index + 1}: ${c.move} is too close to the end`);
      if (i && c.t - cs[i - 1].t - cs[i - 1].hold < 2) bad.push(`Level ${l.index + 1}: ${cs[i - 1].move} and ${c.move} are under 2 seconds apart`);
    });
  }
  if (Math.abs(n('LEFT') - n('RIGHT')) > 1) bad.push(`Uneven sides: ${n('LEFT')} left, ${n('RIGHT')} right`);
  if (tl.levels.length > 3 && !tl.levels.at(-1).calm) bad.push('A full episode should end with a calm level');
  return bad;
}
