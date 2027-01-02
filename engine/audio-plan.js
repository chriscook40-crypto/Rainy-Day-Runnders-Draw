// Decides which voice line and effect plays when. Files live in assets/audio.
import { buildTimeline } from './timeline.js';
const FX = { JUMP: 'jump', DUCK: 'duck', LEFT: 'side', RIGHT: 'side', KICK: 'kick', PUNCH: 'punch', POSE: 'pose', SAVE: 'catch', FREEZE: 'whistle', SWIM: 'bubbles', BALANCE: 'pose', BOSS: 'punch' };
export function audioPlan(ep) {
  const tl = buildTimeline(ep), voice = [], fx = [], b = tl.beat, say = (t, name) => voice.push({ t, name }); let praise = 0;
  const active = tl.levels.filter(l => !l.calm), final = active.at(-1), lines = ep.voice ?? {};
  for (const l of tl.levels) {
    if (l.index === 0) { let at = .2; for (const x of lines.opening ?? ['start-space']) { say(at, x); at += x === 'easier' ? 4.2 : 3.4; } }
    else if (!l.calm) { say(l.start + .1, l === final && active.length > 2 ? 'final-level' : `level-${l.number ?? l.index + 1}`); }
    if (!l.calm) ['count-3', 'count-2', 'count-1', 'count-go'].forEach((c, i) => say(l.runStart - (3 - i) * b, c)); // matches the numbers on screen
    for (const [at, , , line] of l.calm ?? []) if (line) say(l.runStart + at * b, line);
    const cs = tl.cues.filter(c => c.level === l.index); let said = 0;
    cs.forEach((c, i) => {
      const done = c.t + c.hold, next = cs[i + 1]?.t ?? l.runEnd + 1;
      fx.push({ t: c.t - c.lead, name: 'ready' }, { t: c.t - .05, name: FX[c.move] }, { t: done + .12, name: 'yes' });
      say(c.t - 1.05, c.move === 'BOSS' ? 'move-punch' : 'move-' + c.move.toLowerCase());          // the word lands about a second before the move
      if (c.move === 'BOSS') { for (const k of [2, 4]) { fx.push({ t: c.t + k * b - .05, name: 'punch' }); say(c.t + (k - 2) * b + .12, 'move-punch'); } fx.push({ t: done + .3, name: 'cheer' }); }
      if (c.move === 'KICK') fx.push({ t: c.t + .75, name: 'cheer' });
      if (next - done > 3.4) { // room to talk without covering the next cue
        const extra = next - done > 4.6 && l.lines?.[said];
        if (extra) { said++; say(done + .55, extra); }
        else if (c.move === 'KICK' && praise % 2) { praise++; say(done + .9, 'goal'); }
        else if (i % 2) say(done + .55, `praise-${praise++ % 8 + 1}`);
      }
    });
    if (l.calm) { say(l.runEnd + .4, 'bye'); continue; }
    fx.push({ t: l.runEnd, name: 'fanfare' });
    say(l.runEnd + .5, l === final ? lines.win ?? 'finish' : 'level-clear');
    if (l === final && lines.win) say(l.runEnd + 3.2, 'finish');
    if (l !== final && l.end - l.runEnd > 8) say(l.runEnd + 3.4, 'breathe');
    if (l === tl.levels.at(-1)) say(l.runEnd + 3, 'bye');
  }
  return { tl, voice, fx };
}
