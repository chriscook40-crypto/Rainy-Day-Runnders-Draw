// Turns a dance episode into a list of slots measured in beats. Picture and sound both use this.
import { MOVE } from './moves.js';
export function buildRoutine(ep) {
  const beat = 60 / ep.bpm, slots = [], cards = []; let b = ep.intro ?? 32, midnight = null;
  cards.push({ from: 0, to: b, type: 'intro' });
  ep.sections.forEach((s, i) => {
    if (i && !s.midnight) { cards.push({ from: b, to: b + (s.card ?? 24), type: 'break', section: i }); b += s.card ?? 24; }
    if (s.midnight) { cards.push({ from: b, to: b + 32, type: 'countdown', section: i }); b += 32; midnight = b * beat; }
    s.from = b; for (const move of s.moves) { slots.push({ move, from: b, to: b + 16, section: i, slow: !!s.slow }); b += 16; } s.to = b;
  });
  cards.push({ from: b, to: b + 16, type: 'end' }); b += 16;
  return { beat, slots, cards, sections: ep.sections, beats: b, duration: b * beat, midnight };
}
export function checkRoutine(ep) {
  const r = buildRoutine(ep), bad = r.slots.filter(s => !MOVE[s.move]).map(s => `Unknown dance move: ${s.move}`);
  if (ep.midnightAt && Math.abs(r.midnight - ep.midnightAt) > .05) bad.push(`Midnight lands at ${r.midnight.toFixed(2)}s, not ${ep.midnightAt}s`);
  r.slots.forEach((s, i) => { if (i && r.slots[i - 1].move === s.move && r.slots[i - 1].to === s.from) bad.push(`${s.move} is repeated straight away`); });
  return bad;
}
