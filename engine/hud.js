// Everything drawn flat over the 3D scene: progress bar, move card, level cards, level map.
import { P, fig, COLOUR, WORD } from './figures.js';
import { levelAt } from './timeline.js';
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tick = '<svg viewBox="0 0 24 24" width="110" height="110"><path d="M4 13l5 5L20 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export function createHud(ep, tl) {
  const total = ep.levelNames ?? tl.levels.map(l => l.name), num = l => l.number ?? l.index + 1;
  if (ep.chaser || ep.marker === 'runner') $('ball').innerHTML = '<circle r="9.5" fill="#0c1236" stroke="#fff"/><g transform="translate(-7.4 -8) scale(.15)">' + fig('RUN').replace(/<\/?svg[^>]*>/g, '') + '</g>';
  return (t, z) => {
    const l = levelAt(tl, t), running = t >= l.runStart && t < l.runEnd, F = $('full');
    document.body.classList.toggle('running', running);
    if (running) {
      const pr = (t - l.runStart) / (l.runEnd - l.runStart) * 100;
      $('fill').style.width = $('ball').style.left = pr + '%'; $('ball').style.transform = ep.chaser || ep.marker === 'runner' ? '' : `rotate(${t * 200}deg)`;
      $('dist').textContent = Math.round(l.z0 - z) + ' m'; $('lvl').textContent = `Level ${num(l)} · ${l.name}`;
      const c = tl.cues.find(c => t > c.t - c.lead && t < c.t + .4 + c.hold && c.level === l.index);
      document.body.classList.toggle('cue', !!c);
      if (c) {
        const k = c.move, hit = t > c.t + c.hold, hold = c.hold && t > c.t && !hit;
        $('card').style.background = hit ? '#fff' : COLOUR[k]; $('card').style.color = hit ? COLOUR[k] : '#fff';
        $('card').innerHTML = fig(c.fig, hit ? COLOUR[k] : '#fff') + `<b${k.length > 6 ? ' style="font-size:.8em"' : ''}>${WORD[k] ?? k}</b>`;
        $('rr').style.strokeDashoffset = 100 - Math.max(0, hold ? (c.t + c.hold - t) / c.hold : (c.t - t) / c.lead) * 100;
        $('guide').innerHTML = fig(c.fig) + `<div>${hit ? 'Yes!' : hold ? k === 'BOSS' ? 'Punch!' : 'Hold it!' : 'Get ready'}</div>`;
        for (const s of ['LEFT', 'RIGHT']) $(s).style.display = c.side === s && !hit ? 'block' : 'none'; // big arrow: not every child knows left from right
      } else for (const s of ['LEFT', 'RIGHT']) $(s).style.display = 'none';
      $('chaser').style.display = ep.chaser && !l.calm ? 'block' : 'none';
      if (ep.chaser) $('chaser').style.left = Math.max(1, pr - 9 - 5 * Math.sin(pr / 100 * Math.PI * 3) - (pr > 88 ? (pr - 88) * 1.5 : 0)) + '%';
      const calm = (l.calm ?? []).findLast(c => t >= l.runStart + c[0] * tl.beat);
      $('calm').style.display = calm ? 'block' : 'none'; if (calm) $('calm').innerHTML = fig(calm[2]) + `<div>${esc(calm[1])}</div>`;
      return;
    }
    document.body.classList.remove('cue');
    if (l.index === 0 && ep.mission && t < l.start + (l.runStart - l.start) * .6) {
      F.innerHTML = `<h1 class="title">${esc(ep.screenTitle)}</h1><h2>${esc(ep.mission)}</h2><p>${ep.introNote ?? 'Clear a space and mind the little ones.<br>Go at your own pace.'}</p>`;
    } else if (t < l.runStart) {
      const left = Math.ceil((l.runStart - t) / tl.beat), moves = l.showMoves ?? [...new Set(l.cues.map(c => c[1]))].slice(0, 5);
      F.innerHTML = `<h1>Level ${num(l)} · ${esc(l.name)}</h1><div class="moves">${moves.map(k => `<div class="${k === l.newMove ? 'new' : ''}" style="background:${COLOUR[k]}">${fig(k)}<b${k.length > 6 ? ' style="font-size:.8em"' : ''}>${WORD[k] ?? k}</b>${k === l.newMove ? '<em>New move</em>' : ''}</div>`).join('')}</div><p>${left > 3 ? esc(l.story ?? 'Jog on the spot') : `<big>${left}</big>`}</p>`;
    } else {
      F.innerHTML = `<h1>${l.index === tl.levels.length - 1 && !ep.levelNames ? 'You did it!' : l.win ? esc(l.win) : `Level ${num(l)} clear!`}</h1><div class="map">${total.map((n, i) => `<div class="${i < num(l) ? 'done' : i === num(l) ? 'next' : ''}">${i < num(l) ? tick : `<i>${i + 1}</i>`}<span>${esc(n)}</span></div>`).join('')}</div><p>${esc(l.after ?? 'Breathe in… and out')}</p>`;
    }
  };
}
