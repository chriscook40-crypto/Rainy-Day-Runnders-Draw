// Checks an episode is fair and safe to follow. Usage: npm run check -- 000-night-match-pilot   (no name = all)
import fs from 'node:fs';
import { buildRoutine, checkRoutine } from '../engine/dance/routine.js';
import { checkEpisode, buildTimeline } from '../engine/timeline.js';
const ids = process.argv[2] ? [process.argv[2]] : fs.readdirSync('episodes').filter(d => fs.existsSync(`episodes/${d}/episode.json`));
let fail = 0;
for (const id of ids) {
  const ep = JSON.parse(fs.readFileSync(`episodes/${id}/episode.json`));
  if (ep.mode === 'dance') { const bad = checkRoutine(ep), r = buildRoutine(ep); console.log(`${bad.length ? 'PROBLEM' : 'OK'}  ${id}  ${r.duration.toFixed(1)}s  ${r.slots.length} dance moves, midnight at ${r.midnight?.toFixed(2)}s`); bad.forEach(b => console.log('   - ' + b)); fail += bad.length; continue; }
  const bad = checkEpisode(ep), tl = buildTimeline(ep);
  if (!fs.existsSync(`engine/worlds/${ep.world}.js`)) bad.push(`World not found: ${ep.world}`);
  console.log(`${bad.length ? 'PROBLEM' : 'OK'}  ${id}  ${tl.duration.toFixed(1)}s  ${tl.cues.length} moves`); bad.forEach(b => console.log('   - ' + b)); fail += bad.length;
}
process.exit(fail ? 1 : 0);
