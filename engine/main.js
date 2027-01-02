// Page used by tools/render.mjs. window.draw(t) paints the exact picture for time t, so slow computers still give smooth video.
import { buildTimeline, levelAt, distAt } from './timeline.js';
import { createStage } from './stage.js';
import { createObstacles } from './obstacles.js';
import { createHud } from './hud.js';
const id = new URLSearchParams(location.search).get('episode');
const ep = await (await fetch(`/episodes/${id}/episode.json`)).json();
await document.fonts.load('900 40px Inter');
const short = new URLSearchParams(location.search).get('short'); // an upright 1080 x 1920 clip: see episodes/ID/shorts.json
if (short) { window.short = (await (await fetch(`/episodes/${id}/shorts.json`)).json()).find(s => s.name === short); if (!window.short) throw Error('No short called ' + short); }
if (ep.mode === 'dance') { await (await import('./dance/main.js')).start(ep); draw(0); if (!window.short) window.ready = true; } else {
const tl = buildTimeline(ep), stage = createStage();
const world = (await import(`./worlds/${ep.world}.js`)).create(stage, ep);
const move = createObstacles(stage, tl, world.build), hud = createHud(ep, tl);
const bump = (t, c, w) => { const d = (t - c) / w; return Math.abs(d) < 1 ? Math.cos(d * Math.PI / 2) ** 2 : 0; };
window.duration = tl.duration;
window.draw = t => {
  const l = levelAt(tl, t), moving = t >= l.runStart && t <= l.runEnd && !l.holds.some(([h, len]) => t > h && t < h + len), z = l.z0 - distAt(l, t);
  let x = 0, y = 1.75 + (moving ? Math.abs(Math.sin(t / tl.beat * Math.PI)) * .05 : 0); // small bounce only: avoids motion sickness
  for (const c of tl.cues) {
    if (c.move === 'JUMP') y += 1.15 * bump(t, c.t, .5);
    if (c.move === 'DUCK') y -= bump(t, c.t, .55);
    if (c.move === 'LEFT') x -= 2.9 * bump(t, c.t + .05, .85);
    if (c.move === 'RIGHT') x += 2.9 * bump(t, c.t + .05, .85);
  }
  Object.assign(stage.view, { x, y, z });
  world.update(t, z, tl.beat, l); move(t); stage.render(t, world.hide, world.dry); hud(t, z);
};
draw(0); if (!window.short) window.ready = true;
}
if (window.short) (await import('./short.js')).start(window.short);
