import { createStage } from '../stage.js';
import { buildRoutine } from './routine.js';
import { createDancers } from './dancers.js';
import { createDanceHud } from './hud.js';
export async function start(ep) {
  const R = buildRoutine(ep), stage = createStage(); document.body.className = 'dance running cue';
  for (const c of [stage.cam, stage.mir]) { c.fov = window.short?.fov ?? 40; c.updateProjectionMatrix(); }
  const world = (await import(`../worlds/${ep.world}.js`)).create(stage, R), dance = createDancers(stage, R), hud = createDanceHud(ep, R);
  window.duration = R.duration; window.danceTest = { stage, dance, R }; // used by tools/dance-check.mjs
  window.draw = t => {
    const b = t / R.beat, s = R.slots.find(s => b >= s.from && b < s.to), hush = s?.move === 'FREEZE' ? Math.min(1, Math.max(0, (b - s.from - 7.6) * 3)) * Math.min(1, Math.max(0, (s.to - b) * 3)) : 0;
    Object.assign(stage.view, { x: .35 * Math.sin(b * Math.PI / 64), y: 1.5 + .05 * Math.sin(b * Math.PI / 48), z: .25 * Math.sin(b * Math.PI / 80) }); // slow drift only
    dance(b); world.update(t, b, { hush, energy: Math.min(1, .45 + .13 * (s?.section ?? 0)) }); stage.render(t, world.hide); hud(t, b);
  };
}
